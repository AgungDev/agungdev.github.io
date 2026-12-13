import Icon from '../Icon'

const dateLabel = new Date().toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' }).toUpperCase()

const countLabels = [
  ['projects', 'Proyek'],
  ['experiences', 'Pengalaman'],
  ['skills', 'Keahlian'],
  ['socials', 'Tautan sosial'],
]

function findCount(counts, name) {
  if (!counts || typeof counts !== 'object') return 0
  const key = Object.keys(counts).find((candidate) => candidate.toLowerCase() === name.toLowerCase())
  return key ? counts[key] : 0
}

export default function AdminOverview({ dashboard, profile, loading, onNavigate }) {
  const counts = dashboard?.counts || {}
  const displayName = profile?.Name || profile?.name || 'Admin'

  return (
    <section className="admin-overview">
      <div className="admin-page-heading">
        <div><span className="admin-eyebrow">CONTROL ROOM / OVERVIEW</span><h1>Selamat datang, <span>{displayName.split(' ')[0]}.</span></h1><p>Kelola konten dan identitas digital Anda dari satu tempat.</p></div>
        <span className="admin-date"><i /> LIVE / {dateLabel}</span>
      </div>
      <div className="admin-stat-grid row g-3">
        {countLabels.map(([key, label], index) => (
          <div className="col-6 col-xl-3" key={key}>
            <article className="admin-stat-card">
              <span className="admin-stat-index">0{index + 1} / DATA</span>
              <span className="admin-stat-count">{loading ? '—' : findCount(counts, key)}</span>
              <span className="admin-stat-label">{label}<Icon name="arrow" size={14} /></span>
            </article>
          </div>
        ))}
      </div>
      <div className="admin-overview-grid">
        <section className="admin-panel">
          <div className="admin-panel-heading"><div><span className="admin-eyebrow">QUICK ACTIONS</span><h2>Akses cepat</h2></div><Icon name="terminal" size={18} /></div>
          <div className="admin-quick-actions">
            <button type="button" onClick={() => onNavigate('profile')}><span>01</span><b>Perbarui profil</b><Icon name="arrow" size={16} /></button>
            <button type="button" onClick={() => onNavigate('projects')}><span>02</span><b>Kelola proyek</b><Icon name="arrow" size={16} /></button>
            <button type="button" onClick={() => onNavigate('skills')}><span>03</span><b>Atur keahlian</b><Icon name="arrow" size={16} /></button>
            <button type="button" onClick={() => onNavigate('database')}><span>04</span><b>Ekspor / impor database</b><Icon name="arrow" size={16} /></button>
          </div>
        </section>
        <section className="admin-panel admin-profile-preview">
          <div className="admin-panel-heading"><div><span className="admin-eyebrow">PUBLIC PROFILE</span><h2>Identitas publik</h2></div><button type="button" onClick={() => onNavigate('profile')}>EDIT <Icon name="arrow" size={13} /></button></div>
          <div className="admin-preview-name">{profile?.Name || profile?.name || 'Profil belum diatur'}<span>.</span></div>
          <p>{profile?.Role || profile?.role || 'Tambahkan peran profesional Anda'}</p>
          <div className="admin-preview-foot"><span>{profile?.Location || profile?.location || 'LOKASI BELUM DIATUR'}</span><span><i /> VISIBLE</span></div>
        </section>
      </div>
      <div className="admin-note"><Icon name="pulse" size={17} /><span><b>Semua perubahan tersimpan langsung.</b> Konten yang dipublikasikan akan tampil di halaman portofolio publik.</span></div>
    </section>
  )
}
