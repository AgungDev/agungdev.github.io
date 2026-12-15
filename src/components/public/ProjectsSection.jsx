import { useEffect, useState } from 'react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import Icon from '../Icon'
import { withBasePath } from '../../utils/routes'
import SectionHeading from './SectionHeading'
import { resolveMediaUrl } from '../../services/portfolioApi'
import { field } from '../../utils/data'
import { projectStatusLabel } from '../../utils/projectStatus'

function plainDescription(markdown) {
  return String(markdown)
    .replace(/!\[([^\]]*)\]\([^)]+\)/g, '$1')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/```[^\n]*\n?/g, '')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/^\s{0,3}(?:#{1,6}\s+|>\s?|[-*+]\s+|\d+\.\s+)/gm, '')
    .replace(/[*_~]{1,3}/g, '')
    .replace(/\s+/g, ' ')
    .trim()
}

function projectTags(project) {
  const technologies = field(project, 'technologies', [])
  const skillNames = field(project, 'skillNames', [])
  const tags = Array.isArray(skillNames) && skillNames.length > 0
    ? skillNames
    : Array.isArray(technologies) ? technologies : []
  return [...new Set(tags)]
}

function ProjectCard({ project, index, onDetails }) {
  const title = field(project, 'title', 'Proyek tanpa judul')
  const thumbnail = resolveMediaUrl(field(project, 'thumbnail'))
  const tags = projectTags(project)
  const status = projectStatusLabel(project)

  return (
    <article className={`project-card project-card-${index % 2}`}>
      <div className="project-visual">
        {thumbnail ? <img src={thumbnail} alt="" loading="lazy" referrerPolicy="no-referrer" /> : (
          <div className={`project-art project-art-${index % 3}`}>
            <span className="project-art-grid" />
            <span className="project-art-mark">{String(index + 1).padStart(2, '0')}</span>
            <Icon name="terminal" size={30} />
            <span className="project-art-caption">DIGITAL / PROJECT</span>
          </div>
        )}
        {field(project, 'featured') && <span className="featured-label">FEATURED</span>}
      </div>
      <div className="project-details">
        <div className="project-title-row">
          <div>
            <span className="project-number">PROJECT — {String(index + 1).padStart(2, '0')}</span>
            <h3>{title}</h3>
            {status && <span className={`project-status project-status-${status.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`}>{status}</span>}
          </div>
          {field(project, 'demo') && (
            <a className="project-link" href={field(project, 'demo')} target="_blank" rel="noreferrer" aria-label={`Buka ${title}`}>
              <Icon name="arrow" />
            </a>
          )}
        </div>
        <p className="project-summary">{plainDescription(field(project, 'description', 'Sebuah eksplorasi produk digital yang dirancang dengan fokus pada pengalaman pengguna.'))}</p>
        <div className="tag-list">
          {tags.slice(0, 4).map((technology) => <span key={technology}>{technology}</span>)}
        </div>
        <button className="project-detail-button" type="button" onClick={() => onDetails(project)}>
          Lihat detail proyek <Icon name="arrow" size={13} />
        </button>
      </div>
    </article>
  )
}

export default function ProjectsSection({ projects }) {
  const [selectedProject, setSelectedProject] = useState(null)
  const visibleProjects = projects.filter((project) => field(project, 'published', true))

  function showProject(project) {
    setSelectedProject(project)
  }

  useEffect(() => {
    if (!selectedProject) return undefined

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    function closeOnEscape(event) {
      if (event.key === 'Escape') setSelectedProject(null)
    }

    document.addEventListener('keydown', closeOnEscape)
    return () => {
      document.body.style.overflow = previousOverflow
      document.removeEventListener('keydown', closeOnEscape)
    }
  }, [selectedProject])

  return (
    <section className="work-section section-wrap container" id="work">
      <SectionHeading
        index="01"
        label="SELECTED WORK"
        title={<>Yang telah<br /><span>diciptakan.</span></>}
        description="Eksplorasi ide menjadi produk digital yang bermanfaat. Setiap proyek dimulai dengan pertanyaan yang tepat."
      />
      <div className="project-grid row g-4">
        {visibleProjects.map((project, index) => (
          <div className="project-column col-12 col-md-6" key={field(project, 'id', field(project, 'slug', field(project, 'title', index)))}>
            <ProjectCard project={project} index={index} onDetails={showProject} />
          </div>
        ))}
        {visibleProjects.length === 0 && (
          <div className="col-12">
            <div className="empty-projects">
              <span className="empty-icon"><Icon name="terminal" size={22} /></span>
              <div><strong>Ruang untuk karya berikutnya.</strong><p>Proyek yang dipublikasikan akan tampil di sini setelah tersedia dari backend.</p></div>
              <span className="empty-code">WAITING_FOR_DATA</span>
            </div>
          </div>
        )}
      </div>
      <div className="section-end"><span>END OF SELECTED WORK</span><span>↘</span></div>
      {selectedProject && (() => {
        const modalTitle = field(selectedProject, 'title', 'Proyek tanpa judul')
        const modalThumbnail = resolveMediaUrl(field(selectedProject, 'thumbnail'))
        const modalStatus = projectStatusLabel(selectedProject)
        const modalTags = projectTags(selectedProject)

        return (
          <div className="project-modal-backdrop" role="presentation" onMouseDown={(event) => {
            if (event.target === event.currentTarget) setSelectedProject(null)
          }}>
            <section className="project-modal" role="dialog" aria-modal="true" aria-labelledby="project-modal-title">
              <header className="project-modal-heading">
                <div className="project-modal-inner project-modal-heading-inner">
                  <div>
                    <div className="project-modal-meta">
                      <span className="project-number">{`PROJECT DETAILS / ${String(visibleProjects.indexOf(selectedProject) + 1).padStart(2, '0')}`}</span>
                      {modalStatus && (
                        <span className={`project-status project-status-${modalStatus.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`}>
                          {modalStatus}
                        </span>
                      )}
                    </div>
                    <h2 id="project-modal-title">{modalTitle}</h2>
                  </div>
                  <button type="button" className="project-modal-close" onClick={() => setSelectedProject(null)} aria-label="Tutup detail proyek">×</button>
                </div>
              </header>
              <div className="project-modal-body">
                <div className="project-modal-inner">
                  {modalThumbnail && (
                    <div className="project-modal-media">
                      <img src={modalThumbnail} alt={modalTitle} referrerPolicy="no-referrer" />
                    </div>
                  )}
                  <div className="project-modal-description project-markdown">
                    <ReactMarkdown
                      remarkPlugins={[remarkGfm]}
                      components={{
                        a: ({ href, children, title }) => <a href={href} title={title} target="_blank" rel="noreferrer">{children}</a>,
                        img: ({ src, alt, title }) => <img src={resolveMediaUrl(src)} alt={alt || ''} title={title} loading="lazy" referrerPolicy="no-referrer" />,
                      }}
                    >
                      {field(selectedProject, 'description', 'Belum ada deskripsi untuk proyek ini.')}
                    </ReactMarkdown>
                  </div>
                  {modalTags.length > 0 && (
                    <div className="tag-list project-modal-tags">
                      {modalTags.map((technology) => <span key={technology}>{technology}</span>)}
                    </div>
                  )}
                  {(field(selectedProject, 'repository') || field(selectedProject, 'demo') || field(selectedProject, 'privacyPolicyID')) && (
                    <div className="project-modal-links">
                      {field(selectedProject, 'repository') && <a className="project-modal-link" href={field(selectedProject, 'repository')} target="_blank" rel="noreferrer"><Icon name="github" size={15} /> Repository <Icon name="arrow" size={13} /></a>}
                      {field(selectedProject, 'demo') && <a className="project-modal-link" href={field(selectedProject, 'demo')} target="_blank" rel="noreferrer"><Icon name="link" size={15} /> Buka demo <Icon name="arrow" size={13} /></a>}
                      {field(selectedProject, 'privacyPolicyID') && (
                        <a
                          className="project-modal-link"
                          href={withBasePath(`/${encodeURIComponent(field(selectedProject, 'slug'))}/${Number(field(selectedProject, 'privacyPolicyVersion')) || 1}/privacy-policy`)}
                          target="_blank"
                          rel="noreferrer"
                        >
                          <Icon name="shield" size={15} /> Privacy Policy <Icon name="arrow" size={13} />
                        </a>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </section>
          </div>
        )
      })()}
    </section>
  )
}
