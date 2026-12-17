import { field } from './data.js'

const GOOGLE_DRIVE_HOSTS = new Set([
  'drive.google.com',
  'www.drive.google.com',
  'drive.usercontent.google.com',
])

const GOOGLE_DRIVE_FILE_ID_PATTERN = /^[a-zA-Z0-9_-]{10,}$/

export const PRERENDERED_POLICY_SCRIPT_ID = '__PRERENDERED_PRIVACY_POLICY__'

export function extractDocumentHeading(content) {
  const markdown = String(content || '')
  const match = markdown.match(/^\s*#(?!#)\s+([^\r\n]+)\r?\n?/)
  const heading = match?.[1].trim() || ''
  const afterHeading = match ? markdown.slice(match[0].length) : markdown
  const updateMatch = afterHeading.match(/^\s*(?:\*\*)?Terakhir diperbarui:\s*([^*\r\n]+)(?:\*\*)?\s*/)

  return {
    heading,
    updatedLabel: updateMatch ? `Terakhir diperbarui: ${updateMatch[1].trim()}` : '',
    content: updateMatch
      ? afterHeading.slice(updateMatch[0].length)
      : afterHeading,
  }
}

export function formatIndonesianDate(value) {
  if (!value || Number.isNaN(Date.parse(value))) return ''
  return new Date(value).toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}

export function buildPolicyViewModel(policy, fallbackVersion) {
  const sections = field(policy, 'sections', [])
  const safeSections = Array.isArray(sections) ? sections : []
  const firstSection = safeSections[0]
  const documentHeading = firstSection
    ? extractDocumentHeading(field(firstSection, 'content'))
    : { heading: '', updatedLabel: '', content: '' }

  const formattedSectionUpdatedAt = formatIndonesianDate(field(firstSection, 'updatedAt'))
  const updatedLabel = formattedSectionUpdatedAt
    ? `Terakhir diperbarui: ${formattedSectionUpdatedAt}`
    : field(policy, 'updatedLabel') || documentHeading.updatedLabel

  const formattedUpdatedAt = formatIndonesianDate(field(policy, 'updatedAt'))
  const displayVersion = safeSections
    .map((section) => field(section, 'title'))
    .find((title) => /^\d+\.\d+\.\d+$/.test(title)) || fallbackVersion

  return {
    sections: safeSections,
    documentHeading,
    title: documentHeading.heading || field(policy, 'title', 'Kebijakan privasi'),
    updatedText: updatedLabel || (formattedUpdatedAt ? `Terakhir diperbarui: ${formattedUpdatedAt}` : ''),
    displayVersion,
  }
}

export function resolvePolicyMediaUrl(path, apiBaseUrl = '') {
  if (typeof path !== 'string') return ''
  const trimmed = path.trim()
  if (!trimmed) return ''

  if (/^(?:data:image\/|blob:)/i.test(trimmed)) return trimmed

  try {
    const parsed = new URL(trimmed)
    if (GOOGLE_DRIVE_HOSTS.has(parsed.hostname.toLowerCase())) {
      const pathMatch = parsed.pathname.match(/\/(?:file\/(?:u\/\d+\/)?)?d\/([a-zA-Z0-9_-]+)/)
      const fileId = pathMatch?.[1] && GOOGLE_DRIVE_FILE_ID_PATTERN.test(pathMatch[1])
        ? pathMatch[1]
        : (parsed.searchParams.get('id')?.trim() || '')
      if (fileId && GOOGLE_DRIVE_FILE_ID_PATTERN.test(fileId)) {
        return `https://lh3.googleusercontent.com/d/${encodeURIComponent(fileId)}`
      }
    }
  } catch {
    // Non-absolute path, handled below.
  }

  if (/^https?:\/\//i.test(trimmed)) return trimmed
  const cleanBase = String(apiBaseUrl || '').replace(/\/+$/, '')
  const mediaPath = trimmed.startsWith('/media/') || trimmed.startsWith('/')
    ? trimmed
    : `/media/${trimmed}`
  return `${cleanBase}${mediaPath}`
}

export function readPrerenderedPolicy(slug, version) {
  if (typeof document === 'undefined') return null
  const script = document.getElementById(PRERENDERED_POLICY_SCRIPT_ID)
  if (!script?.textContent) return null

  try {
    const payload = JSON.parse(script.textContent)
    if (
      String(payload?.slug || '') === String(slug || '')
      && String(payload?.version || '') === String(version || '')
      && payload?.policy
    ) {
      return payload.policy
    }
  } catch {
    return null
  }
  return null
}
