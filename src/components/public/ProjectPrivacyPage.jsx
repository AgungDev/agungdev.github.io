import { useEffect, useState } from 'react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { fetchPublicResource, resolveMediaUrl } from '../../services/portfolioApi'
import { field } from '../../utils/data'
import NotFoundPage from './NotFoundPage'
import { withBasePath } from '../../utils/routes'

function extractDocumentHeading(content) {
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

export default function ProjectPrivacyPage({ slug, version }) {
  const [policy, setPolicy] = useState(null)
  const [error, setError] = useState('')
  const sections = field(policy, 'sections', [])
  const firstSection = sections[0]
  const documentHeading = firstSection
    ? extractDocumentHeading(field(firstSection, 'content'))
    : { heading: '', updatedLabel: '', content: '' }
  const sectionUpdatedAt = field(firstSection, 'updatedAt')
  const formattedSectionUpdatedAt = sectionUpdatedAt && !Number.isNaN(Date.parse(sectionUpdatedAt))
    ? new Date(sectionUpdatedAt).toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    })
    : ''
  const updatedLabel = formattedSectionUpdatedAt
    ? `Terakhir diperbarui: ${formattedSectionUpdatedAt}`
    : field(policy, 'updatedLabel') || documentHeading.updatedLabel
  const updatedAt = field(policy, 'updatedAt')
  const formattedUpdatedAt = updatedAt && !Number.isNaN(Date.parse(updatedAt))
    ? new Date(updatedAt).toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    })
    : ''
  const displayVersion = sections
    .map((section) => field(section, 'title'))
    .find((title) => /^\d+\.\d+\.\d+$/.test(title)) || version

  useEffect(() => {
    const controller = new AbortController()
    fetchPublicResource(
      `/project-privacy/${encodeURIComponent(slug)}/${encodeURIComponent(version)}`,
      controller.signal,
    )
      .then(setPolicy)
      .catch((requestError) => {
        if (requestError.name === 'AbortError') return
        setError({
          status: requestError.status,
          message: requestError.status === 404
            ? 'Kebijakan tidak ditemukan atau versi ini bukan versi yang sedang dipublikasikan.'
            : requestError.message || 'Kebijakan privasi tidak dapat dimuat.',
        })
      })

    return () => controller.abort()
  }, [slug, version])

  if (error?.status === 404) {
    return <NotFoundPage message="Kebijakan privasi atau bagian yang kamu minta tidak ditemukan." />
  }

  return (
    <main className="project-policy-page">
      <header className="project-policy-toolbar">
        <a className="project-policy-back" href={withBasePath('/')}>← Portofolio</a>
        <span>KEBIJAKAN PRIVASI / {displayVersion}</span>
      </header>
      {error ? (
        <section className="project-policy-document project-policy-message" role="alert">
          <h1>Kebijakan tidak tersedia</h1>
          <p>{error.message}</p>
        </section>
      ) : !policy ? (
        <section className="project-policy-document project-policy-message" role="status">
          <p>Memuat kebijakan privasi...</p>
        </section>
      ) : (
        <article className="project-policy-document">
          <h1>{documentHeading.heading || field(policy, 'title', 'Kebijakan privasi')}</h1>
          {(updatedLabel || formattedUpdatedAt) && (
            <p className="project-policy-updated">
              {updatedLabel || `Terakhir diperbarui: ${formattedUpdatedAt}`}
            </p>
          )}
          {sections.map((section, index) => (
            <section className="project-policy-section" key={field(section, 'id', index)}>
              {!/^\d+\.\d+\.\d+$/.test(field(section, 'title')) && (
                <h2>{field(section, 'title')}</h2>
              )}
              <div className="project-policy-markdown">
                <ReactMarkdown
                  remarkPlugins={[remarkGfm]}
                  components={{
                    a: ({ href, children, title }) => (
                      <a href={href} title={title} target="_blank" rel="noreferrer">{children}</a>
                    ),
                    img: ({ src, alt, title }) => (
                      <img src={resolveMediaUrl(src)} alt={alt || ''} title={title} loading="lazy" referrerPolicy="no-referrer" />
                    ),
                  }}
                >
                  {index === 0 ? documentHeading.content : field(section, 'content')}
                </ReactMarkdown>
              </div>
            </section>
          ))}
        </article>
      )}
    </main>
  )
}
