import { useState } from 'react'
import Icon from '../Icon'
import { withBasePath } from '../../utils/routes'

const sections = [
  ['work', 'Karya'],
  ['about', 'Tentang'],
  ['experience', 'Pengalaman'],
]

export default function SiteHeader() {
  const [menuOpen, setMenuOpen] = useState(false)
  const closeMenu = () => setMenuOpen(false)

  return (
    <header className="site-header container">
      <a className="wordmark" href="#home" aria-label="Kembali ke beranda" onClick={closeMenu}>
        <span className="wordmark-mark">A<span>.</span></span>
        <span className="wordmark-label">PORTOFOLIO<span>_</span></span>
      </a>
      <button
        className="menu-toggle"
        type="button"
        aria-label={menuOpen ? 'Tutup navigasi' : 'Buka navigasi'}
        aria-expanded={menuOpen}
        onClick={() => setMenuOpen(!menuOpen)}
      >
        <Icon name={menuOpen ? 'close' : 'menu'} />
      </button>
      <nav className={menuOpen ? 'main-nav is-open' : 'main-nav'} aria-label="Navigasi utama">
        {sections.map(([id, label], index) => (
          <a key={id} href={`#${id}`} onClick={closeMenu}>
            <span className="nav-index">0{index + 1}</span> {label}
          </a>
        ))}
        <div className="nav-actions">
          <a className="nav-contact" href={withBasePath('/curriculum-vitae')} onClick={closeMenu}>
            Curriculum Vitae <Icon name="arrow" size={15} />
          </a>
          <a className="nav-login" href={withBasePath('/admin')} onClick={closeMenu}>
            <Icon name="login" size={14} /> Login
          </a>
        </div>
      </nav>
    </header>
  )
}
