import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import Icon from '../Icon'
import { field } from '../../utils/data'

export function CVSection({ title, children, className = '' }) {
  return (
    <section className={`cv-section ${className}`}>
      <h2>{title}</h2>
      {children}
    </section>
  )
}

export function CVEntrySkills({ item }) {
  return item.cvSkillNames.length > 0
    ? <p className="cv-entry-skills"><strong>Skills:</strong> {item.cvSkillNames.join(', ')}</p>
    : null
}

export function CVProfilePhoto({ model, profileImage }) {
  return field(model.settings, 'includeProfileImage', true) && profileImage
    ? <img className="cv-avatar" src={profileImage} alt={model.name} referrerPolicy="no-referrer" />
    : null
}

export function CVProfileIdentity({ model, profileImage }) {
  const categoryHeadline = field(model.selectedCategory, 'name', model.roleHeadline)
  return (
    <header className="cv-template-modern-profile">
      <h1>{model.name}</h1>
      {categoryHeadline && <p>{categoryHeadline}</p>}
      <CVProfilePhoto model={model} profileImage={profileImage} />
    </header>
  )
}

export function CVContactDetails({ model, websiteUrl, websiteLabel }) {
  const { profile } = model
  return (
    <div className="cv-contact">
      {field(profile, 'location') && <span><b>⌖</b>{field(profile, 'location')}</span>}
      {field(profile, 'address') && <span><b><Icon name="pin" size={12} /></b>{field(profile, 'address')}</span>}
      {field(profile, 'email') && <a href={`mailto:${field(profile, 'email')}`}><b>✉</b>{field(profile, 'email')}</a>}
      {field(profile, 'phone') && <a href={`tel:${field(profile, 'phone')}`}><b><Icon name="phone" size={12} /></b>{field(profile, 'phone')}</a>}
      {field(profile, 'github') && <a href={field(profile, 'github')} target="_blank" rel="noreferrer"><b>↗</b>GitHub</a>}
      <a href={websiteUrl} target="_blank" rel="noreferrer"><b>⌂</b>{websiteLabel}</a>
    </div>
  )
}

export function CVEducationSection({ model }) {
  const { showEducation, education } = model
  if (!showEducation || education.length === 0) return null

  return (
    <CVSection title="Education" className="cv-sidebar-section">
      <div className="cv-sidebar-entries">
        {education.map((item) => (
          <article className="cv-sidebar-entry" key={field(item, 'id')}>
            <time>{field(item, 'period')}</time>
            <h3>{[field(item, 'degree'), field(item, 'field')].filter(Boolean).join(' ') || field(item, 'institution')}</h3>
            {(field(item, 'degree') || field(item, 'field')) && <p>{field(item, 'institution')}</p>}
            {field(item, 'description') && <p>{field(item, 'description')}</p>}
          </article>
        ))}
      </div>
    </CVSection>
  )
}

export function CVSkillsSection({ model, viewsOnCV }) {
  const { settings, selectedSkills, showSkills } = model
  if (!viewsOnCV.skills || !showSkills || selectedSkills.length === 0) return null

  return (
    <CVSection title="Skills & Expertise" className="cv-sidebar-section">
      <ul className="cv-sidebar-skill-list">
        {selectedSkills.map((skill) => (
          <li key={field(skill, 'id')}>
            {field(skill, 'name')}
            {field(settings, 'showSkillLevels', false) && <small>{field(skill, 'level', 0)}%</small>}
          </li>
        ))}
      </ul>
    </CVSection>
  )
}

export function CVHobbiesSection({ viewsOnCV }) {
  if (!viewsOnCV.hobbies) return null

  return (
    <CVSection title="Hobbies" className="cv-sidebar-section">
      <ul className="cv-sidebar-skill-list">
        <li>Reading books</li>
        <li>Photography</li>
        <li>Listening to music</li>
        <li>Drinking coffee</li>
      </ul>
    </CVSection>
  )
}

export function CVCertificationsSection({ model }) {
  const { showCertificates, certificates } = model
  if (!showCertificates || certificates.length === 0) return null

  return (
    <CVSection title="Certifications" className="cv-sidebar-section">
      <div className="cv-sidebar-entries">
        {certificates.map((item) => (
          <article className="cv-sidebar-entry" key={field(item, 'id')}>
            <time>{field(item, 'issueDate')}</time>
            <h3>{field(item, 'name')}</h3>
            {field(item, 'issuer') && <p>{field(item, 'issuer')}</p>}
            {item.cvSkillNames.length > 0 && <p className="cv-entry-skills">{item.cvSkillNames.join(', ')}</p>}
          </article>
        ))}
      </div>
    </CVSection>
  )
}

export function CVSidebar({ model, viewsOnCV, profileImage }) {
  return (
    <aside className="cv-sidebar">
      <div className="cv-sidebar-content">
        <CVProfilePhoto model={model} profileImage={profileImage} />
        <CVEducationSection model={model} />
        <CVSkillsSection model={model} viewsOnCV={viewsOnCV} />
        <CVHobbiesSection viewsOnCV={viewsOnCV} />
        <CVCertificationsSection model={model} />
      </div>
    </aside>
  )
}

export function CVHeader({ model, websiteUrl, websiteLabel }) {
  const { selectedCategory, name, roleHeadline } = model
  const categoryHeadline = field(selectedCategory, 'name', roleHeadline)

  return (
    <header className="cv-header">
      <span className="cv-overline">CURRICULUM VITAE{field(selectedCategory, 'name') ? ` / ${field(selectedCategory, 'name')}` : ''}</span>
      <h1>{name}</h1>
      {categoryHeadline && <p className="cv-headline">{categoryHeadline}</p>}
      <CVContactDetails model={model} websiteUrl={websiteUrl} websiteLabel={websiteLabel} />
    </header>
  )
}

export function CVSummary({ model, title = 'Professional Summary' }) {
  return model.showSummary && model.summary
    ? <CVSection title={title}><p className="cv-summary">{model.summary}</p></CVSection>
    : null
}

export function CVExperienceSection({ model }) {
  const { showExperience, experiences } = model
  if (!showExperience || experiences.length === 0) return null

  return (
    <CVSection title="Work Experiences">
      <div className="cv-entry-list">
        {experiences.map((item) => (
          <article className="cv-entry" key={field(item, 'id')}>
            <div className="cv-entry-heading">
              <div><h3>{field(item, 'role')}</h3><span>{field(item, 'company')}{field(item, 'location') ? ` / ${field(item, 'location')}` : ''}</span></div>
              <time>{field(item, 'period')}</time>
            </div>
            {field(item, 'description') && <p className="cv-entry-description cv-work-description">{field(item, 'description')}</p>}
          </article>
        ))}
      </div>
    </CVSection>
  )
}

function firstProjectParagraph() {
  return (tree) => {
    const paragraph = tree.children.find((node) => node.type === 'paragraph')
    tree.children = paragraph ? [paragraph] : []
  }
}

function FirstProjectParagraph({ source }) {
  return (
    <ReactMarkdown
      remarkPlugins={[remarkGfm, firstProjectParagraph]}
      components={{
        a: ({ href, children, title }) => <a href={href} title={title} target="_blank" rel="noreferrer">{children}</a>,
      }}
    >
      {source}
    </ReactMarkdown>
  )
}

export function CVProjectsSection({ model, viewsOnCV }) {
  const { showProjects, projects } = model
  if (!viewsOnCV.projects || !showProjects || projects.length === 0) return null

  return (
    <CVSection title="Selected Projects">
      <div className="cv-entry-list">
        {projects.map((item) => {
          return (
            <article className="cv-entry cv-project-entry" key={field(item, 'id')}>
              <div className="cv-entry-heading">
                <div className="cv-project-title">
                  <h3>{field(item, 'title')}</h3>
                </div>
                {field(item, 'demo') && <a href={field(item, 'demo')} target="_blank" rel="noreferrer">Project link</a>}
              </div>
              {field(item, 'description') && (
                <div className="cv-entry-description cv-project-markdown">
                  <FirstProjectParagraph source={field(item, 'description')} />
                </div>
              )}
            </article>
          )
        })}
      </div>
    </CVSection>
  )
}

export function CVAchievementsSection({ model, viewsOnCV }) {
  const { showAchievements, achievements } = model
  if (!viewsOnCV.achievements || !showAchievements || achievements.length === 0) return null

  return (
    <CVSection title="Achievements">
      <div className="cv-entry-list cv-compact-list">
        {achievements.map((item) => (
          <article className="cv-entry" key={field(item, 'id')}>
            <div className="cv-entry-heading">
              <div><h3>{field(item, 'title')}</h3></div>
              <time>{field(item, 'date')}</time>
            </div>
            {field(item, 'description') && <p className="cv-entry-description">{field(item, 'description')}</p>}
            <CVEntrySkills item={item} />
          </article>
        ))}
      </div>
    </CVSection>
  )
}

export function CVPreferencesSection({ model, viewsOnCV }) {
  const { profile, selectedCategory } = model
  if (!viewsOnCV.preferences) return null

  return (
    <section className="cv-preferences">
      <h2>Preferences</h2>
      <span>Target category</span>
      <strong>{field(selectedCategory, 'name', field(profile, 'role'))}</strong>
      {field(profile, 'location') && <><span>Preferred location</span><strong>{field(profile, 'location')}</strong></>}
      {field(profile, 'availability', false) && <strong>Open to opportunities</strong>}
    </section>
  )
}

export function CVFooter({ name }) {
  return (
    <footer className="cv-document-footer">
      <span>{name}</span>
      <span>Curriculum Vitae</span>
    </footer>
  )
}
