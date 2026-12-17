import { useEffect, useState } from 'react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { fetchPublicResource, resolveMediaUrl } from '../../services/portfolioApi'
import { field } from '../../utils/data'
import { buildPolicyViewModel, readPrerenderedPolicy } from '../../utils/privacyPolicy'
import NotFoundPage from './NotFoundPage'
import { withBasePath } from '../../utils/routes'

export default function ProjectPrivacyPage({ slug, version }) {
  const [policy, setPolicy] = useState(() => readPrerenderedPolicy(slug, version))
  const [error, setError] = useState('')
  const {
    sections,
    documentHeading,
    title: documentTitle,
    updatedText,
    displayVersion,
  } = buildPolicyViewModel(policy, version)

  useEffect(() => {
    const prerendered = readPrerenderedPolicy(slug, version)
    const controller = new AbortController()
    fetchPublicResource(
      `/project-privacy/${encodeURIComponent(slug)}/${encodeURIComponent(version)}`,
      controller.signal,
    )
      .then((freshPolicy) => {
        setPolicy(freshPolicy)
        setError('')
      })
      .catch((requestError) => {
        if (requestError.name === 'AbortError') return
        if (prerendered && requestError.status !== 404) return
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
          <h1>{documentTitle}</h1>
          {updatedText && (
            <p className="project-policy-updated">{updatedText}</p>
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
