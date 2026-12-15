import Icon from '../Icon'
import { resolveMediaUrl } from '../../services/portfolioApi'
import { field } from '../../utils/data'

export default function HeroSection({ name, role, headline, profile, apiState }) {
  const avatar = resolveMediaUrl(field(profile, 'avatar'))

  return (
    <section className="hero page-wrap container" id="home">
      <div className="hero-copy">
        <div className="eyebrow"><span className={`status-dot ${apiState}`} /> PORTOFOLIO / {role}</div>
        <h1>{name}<span className="hero-period">.</span></h1>
        <p className="hero-headline">{headline}</p>
        <div className="hero-actions">
          <a className="button button-primary btn" href="#work">Jelajahi karya <Icon name="arrow" /></a>
          <a className="button button-quiet" href="#contact">Hubungi saya <span className="button-line" /></a>
        </div>
        <div className="hero-meta">
          <span><Icon name="pulse" size={16} /> {field(profile, 'location', 'Tersedia untuk kolaborasi')}</span>
          <span className="meta-divider" />
          <span className="availability"><i /> {field(profile, 'availability', true) ? 'Terbuka untuk peluang' : 'Sedang fokus berkarya'}</span>
        </div>
      </div>
      <div className="hero-art" aria-label={`Foto profil ${name}`}>
        <div className="art-grid" />
        <div className="art-index">FIG. 01 — PROFIL</div>
        <div className="portrait-frame">
          {avatar ? <img src={avatar} alt={name} referrerPolicy="no-referrer" /> : <div className="portrait-placeholder"><span>{name.slice(0, 1).toUpperCase()}</span></div>}
          <span className="frame-corner top-left" />
          <span className="frame-corner top-right" />
          <span className="frame-corner bottom-left" />
          <span className="frame-corner bottom-right" />
        </div>
        <div className="art-coordinate">LAT 06°12′ S<br />LONG 106°49′ E</div>
        <span className="art-cross">+</span>
      </div>
      <a className="scroll-cue" href="#work"><span /> GULIR UNTUK MENJELAJAH</a>
      <div className="hero-code"><span>01</span> &nbsp; / &nbsp; 04</div>
    </section>
  )
}
