import fs from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { field } from '../src/utils/data.js'
import {
  PRERENDERED_POLICY_SCRIPT_ID,
  buildPolicyViewModel,
  resolvePolicyMediaUrl,
} from '../src/utils/privacyPolicy.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const projectRoot = path.resolve(__dirname, '..')
const distDir = path.join(projectRoot, 'dist')

const isStrict = process.argv.includes('--strict') || process.env.PRERENDER_STRICT === 'true'
const REQUEST_TIMEOUT_MS = 20_000
const MAX_ATTEMPTS = 3
const RETRY_DELAY_MS = 3_000

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

async function readEnvValue(key) {
  if (process.env[key]) return process.env[key]
  const envPath = path.join(projectRoot, '.env')
  try {
    const raw = await fs.readFile(envPath, 'utf8')
    for (const line of raw.split(/\r?\n/)) {
      const trimmed = line.trim()
      if (!trimmed || trimmed.startsWith('#')) continue
      const eqIndex = trimmed.indexOf('=')
      if (eqIndex === -1) continue
      const name = trimmed.slice(0, eqIndex).trim()
      if (name !== key) continue
      let value = trimmed.slice(eqIndex + 1).trim()
      if (
        (value.startsWith('"') && value.endsWith('"'))
        || (value.startsWith('\'') && value.endsWith('\''))
      ) {
        value = value.slice(1, -1)
      }
      return value
    }
  } catch {
    return ''
  }
  return ''
}

async function fetchJsonWithRetry(url, { allowNotFound = false } = {}) {
  let lastError
  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt += 1) {
    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS)
    try {
      const response = await fetch(url, {
        signal: controller.signal,
        headers: { Accept: 'application/json' },
      })
      clearTimeout(timeoutId)

      if (allowNotFound && response.status === 404) {
        return { status: 404, data: null }
      }
      if (response.status >= 500 && attempt < MAX_ATTEMPTS) {
        lastError = new Error(`HTTP ${response.status} dari ${url}`)
        console.warn(`[prerender-privacy] Percobaan ${attempt}/${MAX_ATTEMPTS} gagal (${lastError.message}), mencoba ulang...`)
        await sleep(RETRY_DELAY_MS)
        continue
      }
      if (!response.ok) {
        throw new Error(`HTTP ${response.status} dari ${url}`)
      }
      const payload = await response.json()
      return { status: response.status, data: payload?.data ?? payload }
    } catch (error) {
      clearTimeout(timeoutId)
      lastError = error
      if (attempt < MAX_ATTEMPTS) {
        console.warn(`[prerender-privacy] Percobaan ${attempt}/${MAX_ATTEMPTS} gagal (${error.message}), mencoba ulang...`)
        await sleep(RETRY_DELAY_MS)
      }
    }
  }
  throw lastError
}

function escapeHtml(value) {
  return String(value || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

function serializeJsonForHtml(value) {
  return JSON.stringify(value)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029')
}

function isSafePathSegment(segment) {
  const value = String(segment || '').trim()
  return Boolean(value)
    && value !== '.'
    && value !== '..'
    && !/[\\/\0]/.test(value)
}

function renderPolicyMarkup(policy, version, apiBaseUrl) {
  const {
    sections,
    documentHeading,
    title,
    updatedText,
    displayVersion,
  } = buildPolicyViewModel(policy, String(version))

  const markdownComponents = {
    a: ({ href, children, title: linkTitle }) => React.createElement(
      'a',
      { href, title: linkTitle, target: '_blank', rel: 'noreferrer' },
      children,
    ),
    img: ({ src, alt, title: imageTitle }) => React.createElement(
      'img',
      {
        src: resolvePolicyMediaUrl(src, apiBaseUrl),
        alt: alt || '',
        title: imageTitle,
        loading: 'lazy',
        referrerPolicy: 'no-referrer',
      },
    ),
  }

  const element = React.createElement(
    'main',
    { className: 'project-policy-page' },
    React.createElement(
      'header',
      { className: 'project-policy-toolbar' },
      React.createElement('a', { className: 'project-policy-back', href: '/' }, '← Portofolio'),
      React.createElement('span', null, `KEBIJAKAN PRIVASI / ${displayVersion}`),
    ),
    React.createElement(
      'article',
      { className: 'project-policy-document' },
      React.createElement('h1', null, title),
      updatedText
        ? React.createElement('p', { className: 'project-policy-updated' }, updatedText)
        : null,
      sections.map((section, index) => {
        const sectionTitle = field(section, 'title')
        const sectionContent = index === 0 ? documentHeading.content : field(section, 'content')
        return React.createElement(
          'section',
          { className: 'project-policy-section', key: field(section, 'id', index) },
          !/^\d+\.\d+\.\d+$/.test(sectionTitle)
            ? React.createElement('h2', null, sectionTitle)
            : null,
          React.createElement(
            'div',
            { className: 'project-policy-markdown' },
            React.createElement(
              ReactMarkdown,
              { remarkPlugins: [remarkGfm], components: markdownComponents },
              sectionContent,
            ),
          ),
        )
      }),
    ),
  )

  return {
    title,
    updatedText,
    markup: renderToStaticMarkup(element),
  }
}

function buildStaticHtml(templateHtml, { slug, version, policy, projectTitle, apiBaseUrl }) {
  const { title, updatedText, markup } = renderPolicyMarkup(policy, version, apiBaseUrl)
  const pageTitle = projectTitle && !title.toLowerCase().includes(projectTitle.toLowerCase())
    ? `${title} — ${projectTitle}`
    : title
  const description = updatedText
    ? `${pageTitle}. ${updatedText}.`
    : `Halaman resmi ${pageTitle}.`

  const safeTitle = escapeHtml(pageTitle)
  const safeDescription = escapeHtml(description)

  let html = templateHtml
    .replace(/<title>[^<]*<\/title>/i, `<title>${safeTitle}</title>`)
    .replace(
      /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/i,
      `<meta name="description" content="${safeDescription}" />`,
    )
    .replace(
      /<meta\s+property="og:type"\s+content="[^"]*"\s*\/?>/i,
      '<meta property="og:type" content="article" />',
    )
    .replace(
      /<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/i,
      `<meta property="og:title" content="${safeTitle}" />`,
    )
    .replace(
      /<meta\s+property="og:description"\s+content="[^"]*"\s*\/?>/i,
      `<meta property="og:description" content="${safeDescription}" />`,
    )
    .replace(
      /<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/?>/i,
      `<meta name="twitter:title" content="${safeTitle}" />`,
    )
    .replace(
      /<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/?>/i,
      `<meta name="twitter:description" content="${safeDescription}" />`,
    )

  if (!html.includes('<div id="root"></div>')) {
    throw new Error('Template dist/index.html tidak memiliki <div id="root"></div>.')
  }

  const embeddedPayload = serializeJsonForHtml({
    slug: String(slug),
    version: String(version),
    policy,
  })
  const stateScript = `<script id="${PRERENDERED_POLICY_SCRIPT_ID}" type="application/json">${embeddedPayload}</script>`

  html = html.replace('<div id="root"></div>', `<div id="root">${markup}</div>`)
  html = html.replace('</body>', `    ${stateScript}\n  </body>`)
  return html
}

async function writeRouteHtml(segments, html) {
  const targetDir = path.resolve(distDir, ...segments)
  if (!targetDir.startsWith(`${distDir}${path.sep}`)) {
    throw new Error(`Path output tidak valid: ${targetDir}`)
  }
  await fs.mkdir(targetDir, { recursive: true })
  const outputPath = path.join(targetDir, 'index.html')
  await fs.writeFile(outputPath, html, 'utf8')
  return path.relative(distDir, outputPath).replace(/\\/g, '/')
}

async function main() {
  const apiBaseUrl = (await readEnvValue('VITE_API_BASE_URL')).replace(/\/+$/, '')
  if (!apiBaseUrl) {
    const message = '[prerender-privacy] VITE_API_BASE_URL belum diatur.'
    if (isStrict) {
      throw new Error(message)
    }
    console.warn(`${message} Melewati pre-render privacy policy untuk build lokal.`)
    return
  }

  const templatePath = path.join(distDir, 'index.html')
  const templateHtml = await fs.readFile(templatePath, 'utf8')

  let projects
  try {
    const response = await fetchJsonWithRetry(`${apiBaseUrl}/api/v1/public/projects`)
    projects = Array.isArray(response.data) ? response.data : []
  } catch (error) {
    const message = `[prerender-privacy] Gagal mengambil daftar proyek dari ${apiBaseUrl}: ${error.message}`
    if (isStrict) {
      throw new Error(message)
    }
    console.warn(`${message}\n[prerender-privacy] Melewati pre-render privacy policy (mode lokal).`)
    return
  }

  const generatedFiles = []

  for (const project of projects) {
    const slug = String(field(project, 'slug', '')).trim()
    const projectTitle = String(field(project, 'title', '')).trim()
    const privacyPolicyID = field(project, 'privacyPolicyID', '')
    const privacyEnabled = Boolean(field(project, 'privacyEnabled', false))
    const maxVersion = Number(field(project, 'privacyPolicyVersion', 0)) || 0

    if (!isSafePathSegment(slug)) continue
    if (!privacyPolicyID && !privacyEnabled && maxVersion < 1) continue

    const totalVersions = Math.max(maxVersion, 1)
    for (let version = 1; version <= totalVersions; version += 1) {
      const versionSegment = String(version)
      const endpoint = `${apiBaseUrl}/api/v1/public/project-privacy/${encodeURIComponent(slug)}/${encodeURIComponent(versionSegment)}`
      const result = await fetchJsonWithRetry(endpoint, { allowNotFound: true })
      if (result.status === 404 || !result.data) {
        console.log(`[prerender-privacy] Lewati /privacy-policy/${slug}/${versionSegment} (belum dipublikasikan / 404).`)
        continue
      }

      const html = buildStaticHtml(templateHtml, {
        slug,
        version: versionSegment,
        policy: result.data,
        projectTitle,
        apiBaseUrl,
      })

      const canonicalFile = await writeRouteHtml(['privacy-policy', slug, versionSegment], html)
      const legacyFile = await writeRouteHtml([slug, versionSegment, 'privacy-policy'], html)
      generatedFiles.push(canonicalFile, legacyFile)
      console.log(`[prerender-privacy] Generated: /${canonicalFile} dan /${legacyFile}`)
    }
  }

  console.log(`[prerender-privacy] Selesai. Total file statis dibuat: ${generatedFiles.length}`)
}

main().catch((error) => {
  console.error(error.message || error)
  process.exit(1)
})
