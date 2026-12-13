import Icon from '../Icon'
import { withBasePath } from '../../utils/routes'

const navigation = [
  { id: 'overview', label: 'Ringkasan', icon: 'pulse' },
  { id: 'profile', label: 'Profil', icon: 'link' },
  { id: 'projects', label: 'Proyek', icon: 'terminal' },
  { id: 'skills', label: 'Keahlian', icon: 'github' },
  { id: 'experiences', label: 'Pengalaman', icon: 'pulse' },
  { id: 'education', label: 'Pendidikan', icon: 'link' },
  { id: 'certificates', label: 'Sertifikat', icon: 'download' },
  { id: 'achievements', label: 'Pencapaian', icon: 'arrow' },
  { id: 'socials', label: 'Sosial', icon: 'link' },
  { id: 'linkedin-import', label: 'Impor LinkedIn', icon: 'download' },
  { id: 'database', label: 'Database', icon: 'database' },
]

export default function AdminShell({ activePage, onNavigate, onLogout, children }) {
  return (
    <div className="admin-layout">
      <aside className="admin-sidebar">
        <a className="admin-brand" href={withBasePath('/')} aria-label="Portofolio publik">
          <span className="admin-brand-mark">A<span>.</span></span>
          <span>PORTOFOLIO<span className="admin-brand-sub">CONTROL ROOM</span></span>
        </a>
        <div className="admin-side-label">WORKSPACE</div>
        <nav className="admin-side-nav" aria-label="Navigasi admin">
          {navigation.map((item, index) => (
            <button
              className={activePage === item.id ? 'admin-nav-item active' : 'admin-nav-item'}
              type="button"
              key={item.id}
              onClick={() => onNavigate(item.id)}
            >
              <Icon name={item.icon} size={16} />
              <span>{item.label}</span>
              <small>{String(index + 1).padStart(2, '0')}</small>
            </button>
          ))}
        </nav>
        <div className="admin-sidebar-bottom">
          <a href={withBasePath('/')} className="admin-public-link"><Icon name="arrow" size={15} /> Lihat portofolio</a>
          <button className="admin-logout" type="button" onClick={onLogout}>Keluar <span>↗</span></button>
          <span className="admin-version">ADMIN CONSOLE / 1.0</span>
        </div>
      </aside>
      <div className="admin-main">
        <header className="admin-topbar">
          <div className="admin-breadcrumb"><span>WORKSPACE</span><b>/</b>{navigation.find((item) => item.id === activePage)?.label || 'Ringkasan'}</div>
          <div className="admin-topbar-actions">
            <div className="admin-session"><i /> SESSION AKTIF <span className="admin-avatar">A</span></div>
            <button className="admin-top-logout" type="button" onClick={onLogout}>Keluar</button>
          </div>
        </header>
        <main className="admin-content">{children}</main>
      </div>
    </div>
  )
}
