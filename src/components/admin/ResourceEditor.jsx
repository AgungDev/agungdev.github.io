import { useEffect, useState } from 'react'
import Icon from '../Icon'
import { fetchAdminResource } from '../../services/portfolioApi'
import { field } from '../../utils/data'

const resourceConfig = {
  profile: {
    title: 'Profil',
    singular: 'profil',
    endpoint: '/profile',
    singleton: true,
    fields: [
      { name: 'Name', label: 'Nama lengkap', required: true },
      { name: 'Role', label: 'Jabatan / peran', required: true },
      { name: 'Headline', label: 'Headline', type: 'textarea', required: true },
      { name: 'Bio', label: 'Tentang saya', type: 'textarea', required: true },
      { name: 'Location', label: 'Lokasi' },
      { name: 'Address', label: 'Alamat lengkap' },
      { name: 'Phone', label: 'Nomor telepon', type: 'tel' },
      { name: 'Avatar', label: 'Foto profil (URL)', placeholder: 'URL gambar langsung atau link Google Drive (publik)' },
      { name: 'Email', label: 'Email', type: 'email' },
      { name: 'GitHub', label: 'GitHub URL', type: 'url' },
      { name: 'Availability', label: 'Terbuka untuk peluang', type: 'checkbox' },
    ],
  },
  projects: {
    title: 'Proyek',
    singular: 'proyek',
    endpoint: '/projects',
    fields: [
      { name: 'Title', label: 'Nama proyek', required: true },
      { name: 'Slug', label: 'Slug URL', required: true },
      { name: 'Description', label: 'Deskripsi (Markdown)', type: 'textarea', placeholder: '## Ringkasan proyek\nJelaskan proyek dengan **teks tebal**, daftar, tautan, atau kode.', required: true },
      { name: 'Thumbnail', label: 'Thumbnail (URL)', placeholder: 'URL gambar langsung atau link Google Drive (publik)' },
      { name: 'SkillIDs', label: 'Keahlian', type: 'skill-autocomplete' },
      { name: 'Repository', label: 'Repository URL', type: 'url' },
      { name: 'Demo', label: 'Demo URL', type: 'url' },
      {
        name: 'Status',
        label: 'Status',
        type: 'select',
        defaultValue: 'completed',
        options: [
          { value: 'planned', label: 'Planned' },
          { value: 'in-progress', label: 'In Progress' },
          { value: 'completed', label: 'Completed' },
        ],
      },
      { name: 'Featured', label: 'Proyek unggulan', type: 'checkbox' },
      { name: 'PrivacyEnabled', label: 'Gunakan kebijakan privasi', type: 'checkbox' },
      { name: 'PrivacyPolicy', label: 'Isi kebijakan privasi', type: 'privacy-policy-editor' },
      { name: 'Published', label: 'Publikasikan', type: 'checkbox', defaultValue: true },
    ],
  },
  experiences: {
    title: 'Pengalaman',
    singular: 'pengalaman',
    endpoint: '/experiences',
    fields: [
      { name: 'Company', label: 'Perusahaan / organisasi', required: true },
      { name: 'Role', label: 'Jabatan', required: true },
      { name: 'Location', label: 'Lokasi' },
      { name: 'Period', label: 'Periode', placeholder: '2022 — sekarang' },
      { name: 'Description', label: 'Deskripsi', type: 'textarea' },
      { name: 'SkillIDs', label: 'Keahlian', type: 'skill-autocomplete' },
      { name: 'Logo', label: 'Logo (URL)', placeholder: 'URL gambar langsung atau link Google Drive (publik)' },
      { name: 'Published', label: 'Publikasikan', type: 'checkbox', defaultValue: true },
    ],
  },
  education: {
    title: 'Pendidikan',
    singular: 'pendidikan',
    endpoint: '/education',
    fields: [
      { name: 'Institution', label: 'Institusi', required: true },
      { name: 'Degree', label: 'Gelar' },
      { name: 'Field', label: 'Bidang studi' },
      { name: 'Period', label: 'Periode' },
      { name: 'Description', label: 'Deskripsi', type: 'textarea' },
      { name: 'SkillIDs', label: 'Keahlian', type: 'skill-autocomplete' },
      { name: 'Location', label: 'Lokasi' },
      { name: 'Published', label: 'Publikasikan', type: 'checkbox', defaultValue: true },
    ],
  },
  certificates: {
    title: 'Sertifikat',
    singular: 'sertifikat',
    endpoint: '/certificates',
    fields: [
      { name: 'Name', label: 'Nama sertifikat', required: true },
      { name: 'Issuer', label: 'Penerbit' },
      { name: 'IssueDate', label: 'Tanggal terbit', placeholder: '2024' },
      { name: 'CredentialID', label: 'ID kredensial' },
      { name: 'CredentialURL', label: 'URL kredensial', type: 'url' },
      { name: 'SkillIDs', label: 'Keahlian', type: 'skill-autocomplete' },
      { name: 'Image', label: 'Gambar (URL)', placeholder: 'URL gambar langsung atau link Google Drive (publik)' },
      { name: 'Published', label: 'Publikasikan', type: 'checkbox', defaultValue: true },
    ],
  },
  achievements: {
    title: 'Pencapaian',
    singular: 'pencapaian',
    endpoint: '/achievements',
    fields: [
      { name: 'Title', label: 'Judul pencapaian', required: true },
      { name: 'Description', label: 'Deskripsi', type: 'textarea' },
      { name: 'Date', label: 'Tanggal' },
      { name: 'SkillIDs', label: 'Keahlian', type: 'skill-autocomplete' },
      { name: 'Image', label: 'Gambar (URL)', placeholder: 'URL gambar langsung atau link Google Drive (publik)' },
      { name: 'Link', label: 'Tautan', type: 'url' },
      { name: 'Published', label: 'Publikasikan', type: 'checkbox', defaultValue: true },
    ],
  },
  socials: {
    title: 'Tautan sosial',
    singular: 'tautan',
    endpoint: '/socials',
    fields: [
      { name: 'Name', label: 'Nama platform', required: true },
      { name: 'URL', label: 'URL profil', type: 'url', required: true },
      { name: 'Icon', label: 'Nama ikon (github, linkedin, instagram, youtube, x, facebook, website)' },
      { name: 'Published', label: 'Tampilkan di portofolio', type: 'checkbox', defaultValue: true },
    ],
  },
}

const resourcesWithSkills = new Set(['projects', 'experiences', 'education', 'certificates', 'achievements'])

function formatPrivacyUpdatedAt(value) {
  const date = new Date(value)
  return Number.isNaN(date.getTime())
    ? ''
    : date.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })
}

function readFormValue(item, fieldConfig) {
  const value = field(item, fieldConfig.name, fieldConfig.defaultValue ?? (fieldConfig.type === 'checkbox' ? false : ''))
  if (fieldConfig.type === 'tags') return Array.isArray(value) ? value.join(', ') : value || ''
  if (fieldConfig.type === 'skill-autocomplete') {
    return Array.isArray(value) ? value.map(String) : []
  }
  return value ?? ''
}

function toPayload(form, config, editingItem) {
  const payload = editingItem ? { ...editingItem } : {}
  if (editingItem?.ID || editingItem?.id) payload.ID = editingItem.ID || editingItem.id

  config.fields.forEach((item) => {
    if (item.type === 'privacy-policy-editor') return
    let value = form[item.name]
    if (item.type === 'tags') {
      value = value.split(',').map((tag) => tag.trim()).filter(Boolean)
    }
    if (item.type === 'checkbox') value = Boolean(value)
    payload[item.name] = value
  })
  if (config === resourceConfig.projects && !Array.isArray(payload.Technologies)) {
    payload.Technologies = []
  }
  return payload
}

function SkillAutocomplete({ skills, selectedIDs, onChange, disabled }) {
  const [query, setQuery] = useState('')
  const [activeIndex, setActiveIndex] = useState(0)
  const selectedSkills = selectedIDs
    .map((id) => skills.find((skill) => String(field(skill, 'id')) === id))
    .filter(Boolean)
  const selectedSet = new Set(selectedIDs)
  const normalizedQuery = query.trim().toLowerCase()
  const suggestions = normalizedQuery
    ? skills.filter((skill) => {
      const id = String(field(skill, 'id'))
      return !selectedSet.has(id) && String(field(skill, 'name')).toLowerCase().includes(normalizedQuery)
    })
    : []

  function selectSkill(skill) {
    const id = String(field(skill, 'id'))
    onChange([...selectedIDs, id])
    setQuery('')
    setActiveIndex(0)
  }

  function handleKeyDown(event) {
    if (event.key === 'ArrowDown' && suggestions.length > 0) {
      event.preventDefault()
      setActiveIndex((index) => (index + 1) % suggestions.length)
    } else if (event.key === 'ArrowUp' && suggestions.length > 0) {
      event.preventDefault()
      setActiveIndex((index) => (index - 1 + suggestions.length) % suggestions.length)
    } else if (event.key === 'Enter') {
      event.preventDefault()
      if (suggestions.length > 0) selectSkill(suggestions[activeIndex] || suggestions[0])
    } else if (event.key === 'Backspace' && !query && selectedIDs.length > 0) {
      onChange(selectedIDs.slice(0, -1))
    } else if (event.key === 'Escape') {
      setQuery('')
    }
  }

  return (
    <div className="admin-skill-autocomplete">
      <div className="admin-skill-autocomplete-input">
        {selectedSkills.map((skill, index) => (
          <span className="admin-skill-token" key={field(skill, 'id')}>
            {field(skill, 'name')}{index < selectedSkills.length - 1 ? ',' : ''}
            <button type="button" disabled={disabled} onClick={() => onChange(selectedIDs.filter((id) => id !== String(field(skill, 'id'))))} aria-label={`Hapus ${field(skill, 'name')}`}>×</button>
          </span>
        ))}
        <input
          type="text"
          value={query}
          disabled={disabled}
          placeholder={selectedSkills.length ? '' : 'Cari keahlian, misalnya Go atau PHP'}
          onChange={(event) => { setQuery(event.target.value); setActiveIndex(0) }}
          onKeyDown={handleKeyDown}
          aria-label="Cari keahlian"
          aria-autocomplete="list"
          aria-expanded={suggestions.length > 0}
        />
      </div>
      {suggestions.length > 0 && (
        <div className="admin-skill-suggestions" role="listbox">
          {suggestions.map((skill, index) => (
            <button
              type="button"
              role="option"
              aria-selected={index === activeIndex}
              className={index === activeIndex ? 'active' : ''}
              key={field(skill, 'id')}
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => selectSkill(skill)}
            >
              {field(skill, 'name')}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

export default function ResourceEditor({ resource, apiKey, onUnauthorized }) {
  const config = resourceConfig[resource]
  const [items, setItems] = useState([])
  const [skills, setSkills] = useState([])
  const [skillsLoading, setSkillsLoading] = useState(false)
  const [skillsError, setSkillsError] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [editorOpen, setEditorOpen] = useState(false)
  const [editingItem, setEditingItem] = useState(null)
  const [form, setForm] = useState({})
  const [privacyPolicyForm, setPrivacyPolicyForm] = useState({ Title: '', Status: 'published', UpdatedLabel: '', Sections: [] })
  const [privacyPolicyLoading, setPrivacyPolicyLoading] = useState(false)
  const [privacyPolicyLoadError, setPrivacyPolicyLoadError] = useState('')
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    let active = true
    fetchAdminResource(config.endpoint, { apiKey, signal: controller.signal })
      .then((data) => {
        if (!active) return
        if (resource === 'profile') {
          setItems(data ? [data] : [])
        } else {
          setItems(Array.isArray(data) ? data : [])
        }
      })
      .catch((requestError) => {
        if (!active || requestError.name === 'AbortError') return
        if (requestError.status === 401) {
          onUnauthorized()
          return
        }
        setError(requestError.message || `Gagal memuat ${config.title.toLowerCase()}.`)
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
      controller.abort()
    }
  }, [apiKey, config.endpoint, config.title, onUnauthorized, reloadKey, resource])

  useEffect(() => {
    if (!resourcesWithSkills.has(resource)) {
      setSkillsLoading(false)
      setSkillsError('')
      return undefined
    }

    const controller = new AbortController()
    let active = true
    setSkillsLoading(true)
    setSkillsError('')
    fetchAdminResource('/skills', { apiKey, signal: controller.signal })
      .then((data) => {
        if (active) setSkills(Array.isArray(data?.items) ? data.items : [])
      })
      .catch((requestError) => {
        if (!active || requestError.name === 'AbortError') return
        if (requestError.status === 401) {
          onUnauthorized()
          return
        }
        setSkillsError(requestError.message || 'Gagal memuat keahlian.')
      })
      .finally(() => {
        if (active) setSkillsLoading(false)
      })

    return () => {
      active = false
      controller.abort()
    }
  }, [apiKey, onUnauthorized, resource])

  useEffect(() => {
    if (resource !== 'projects' || !editorOpen || !editingItem) return undefined

    const controller = new AbortController()
    let active = true
    fetchAdminResource(`/projects/${encodeURIComponent(field(editingItem, 'id'))}/privacy-policy`, { apiKey, signal: controller.signal })
      .then((data) => {
        if (!active) return
        setPrivacyPolicyForm({
          Title: field(data, 'title'),
          Status: field(data, 'status', 'published'),
          UpdatedLabel: field(data, 'updatedLabel'),
          Sections: field(data, 'sections', []).map((section) => ({
            ID: field(section, 'id'),
            Title: field(section, 'title'),
            Content: field(section, 'content'),
            UpdatedAt: field(section, 'updatedAt') || null,
          })),
        })
        setPrivacyPolicyLoading(false)
      })
      .catch((requestError) => {
        if (!active || requestError.name === 'AbortError') return
        if (requestError.status === 404) {
          setPrivacyPolicyLoading(false)
          return
        }
        if (requestError.status === 401) {
          onUnauthorized()
          return
        }
        const message = requestError.message || 'Gagal memuat kebijakan privasi proyek.'
        setPrivacyPolicyLoadError(message)
        setPrivacyPolicyLoading(false)
      })

    return () => {
      active = false
      controller.abort()
    }
  }, [apiKey, editorOpen, editingItem, onUnauthorized, resource])

  function openEditor(item = null) {
    setEditingItem(item)
    setForm(Object.fromEntries(config.fields.map((itemConfig) => [itemConfig.name, item ? readFormValue(item, itemConfig) : (itemConfig.defaultValue ?? (itemConfig.type === 'checkbox' ? false : itemConfig.type === 'skill-autocomplete' ? [] : ''))])))
    setPrivacyPolicyForm({ Title: '', Status: 'published', UpdatedLabel: '', Sections: [] })
    setPrivacyPolicyLoading(resource === 'projects' && Boolean(item))
    setPrivacyPolicyLoadError('')
    setError('')
    setEditorOpen(true)
  }

  function reload() {
    setError('')
    setLoading(true)
    setReloadKey((key) => key + 1)
  }

  async function saveItem(event) {
    event.preventDefault()
    setSaving(true)
    setError('')

    const id = editingItem ? field(editingItem, 'id') : ''
    const url = config.singleton
      ? config.endpoint
      : editingItem
        ? `${config.endpoint}/${encodeURIComponent(id)}`
        : config.endpoint
    const method = config.singleton || editingItem ? 'PUT' : 'POST'

    try {
      if (resource === 'projects' && form.PrivacyEnabled && privacyPolicyLoadError) {
        throw new Error(`Kebijakan privasi proyek belum berhasil dimuat: ${privacyPolicyLoadError}`)
      }
      const savedItem = await fetchAdminResource(url, {
        apiKey,
        method,
        body: toPayload(form, config, editingItem),
      })
      if (resource === 'projects') {
        const projectID = field(savedItem, 'id', id)
        if (!projectID) throw new Error('Proyek tersimpan, tetapi ID proyek tidak tersedia untuk menyimpan kebijakan privasi.')
        if (!editingItem) setEditingItem(savedItem)

        if (form.PrivacyEnabled) {
          if (!privacyPolicyForm.Title.trim()) throw new Error('Proyek tersimpan, tetapi judul kebijakan privasi wajib diisi.')
          try {
            await fetchAdminResource(`/projects/${encodeURIComponent(projectID)}/privacy-policy`, {
              apiKey,
              method: 'PUT',
              body: {
                ...privacyPolicyForm,
                Title: privacyPolicyForm.Title.trim(),
                Published: true,
              },
            })
          } catch (policyError) {
            if (policyError.status === 401) throw policyError
            if (!editingItem) setEditingItem(savedItem)
            throw new Error(`Proyek tersimpan, tetapi kebijakan privasi gagal disimpan: ${policyError.message}`)
          }
        } else {
          try {
            await fetchAdminResource(`/projects/${encodeURIComponent(projectID)}/privacy-policy`, { apiKey, method: 'DELETE' })
          } catch (policyError) {
            if (policyError.status === 401) throw policyError
            if (!editingItem) setEditingItem(savedItem)
            throw new Error(`Proyek tersimpan, tetapi kebijakan privasi gagal dihapus: ${policyError.message}`)
          }
        }
      }
      setEditorOpen(false)
      reload()
    } catch (requestError) {
      if (requestError.status === 401) {
        onUnauthorized()
        return
      }
      setError(requestError.message || `Gagal menyimpan ${config.singular}.`)
    } finally {
      setSaving(false)
    }
  }

  async function deleteItem(item) {
    if (!window.confirm(`Hapus ${config.singular} ini? Tindakan ini tidak dapat dibatalkan.`)) return
    setError('')
    try {
      await fetchAdminResource(`${config.endpoint}/${encodeURIComponent(field(item, 'id'))}`, { apiKey, method: 'DELETE' })
      reload()
    } catch (requestError) {
      if (requestError.status === 401) {
        onUnauthorized()
        return
      }
      setError(requestError.message || `Gagal menghapus ${config.singular}.`)
    }
  }

  function updatePrivacySection(index, key, value) {
    setPrivacyPolicyForm((current) => ({
      ...current,
      Sections: current.Sections.map((section, sectionIndex) => (
        sectionIndex === index ? { ...section, [key]: value } : section
      )),
    }))
  }

  if (!config) return null

  return (
    <section className="admin-resource">
      <div className="admin-page-heading">
        <div><span className="admin-eyebrow">CONTENT / {resource.toUpperCase()}</span><h1>Kelola <span>{config.title.toLowerCase()}.</span></h1><p>Perubahan tersimpan langsung ke layanan portofolio.</p></div>
        {(!config.singleton || items.length === 0) && (
          <button className="btn admin-primary-button" type="button" onClick={() => openEditor()}>
            <span>+</span> Tambah {config.singular}
          </button>
        )}
      </div>

      {error && <div className="alert alert-danger admin-alert" role="alert">{error}</div>}

      <div className="admin-panel admin-table-panel">
        <div className="admin-panel-heading">
          <div><span className="admin-eyebrow">CONTENT INVENTORY</span><h2>{items.length} {config.title.toLowerCase()}</h2></div>
          <button className="admin-refresh" type="button" onClick={reload} aria-label="Muat ulang"><Icon name="pulse" size={16} /></button>
        </div>
        {loading ? <div className="admin-loading"><span className="spinner-border spinner-border-sm" /> Memuat data...</div> : error ? (
          <div className="admin-empty">
            <Icon name="pulse" size={22} />
            <b>Data belum dapat dimuat.</b>
            <span>Periksa koneksi backend, lalu muat ulang.</span>
            <button className="admin-row-action" type="button" onClick={reload}>Coba lagi</button>
          </div>
        ) : items.length === 0 ? (
          <div className="admin-empty"><Icon name="terminal" size={22} /><b>Belum ada {config.title.toLowerCase()}.</b><span>Tambahkan konten pertama Anda untuk mulai mengisi portofolio.</span></div>
        ) : (
          <div className="table-responsive">
            <table className="table admin-table align-middle mb-0">
              <thead><tr><th>JUDUL / NAMA</th><th>STATUS</th><th className="text-end">AKSI</th></tr></thead>
              <tbody>
                {items.map((item, index) => {
                  const titleField = config.fields.find((itemConfig) => ['Name', 'Title', 'Company', 'Institution'].includes(itemConfig.name)) || config.fields[0]
                  const title = field(item, titleField.name, config.singular)
                  const subtitle = field(item, 'Role', field(item, 'Slug', field(item, 'URL', '')))
                  const published = field(item, 'Published', true)
                  return (
                    <tr key={field(item, 'ID', field(item, 'id', `${resource}-${index}`))}>
                      <td><strong>{title}</strong>{subtitle && <small>{subtitle}</small>}</td>
                      <td><span className={published ? 'admin-status published' : 'admin-status draft'}><i />{published ? 'Published' : 'Draft'}</span></td>
                      <td className="text-end">
                        <button className="admin-row-action" type="button" onClick={() => openEditor(item)}>Edit</button>
                        {!config.singleton && <button className="admin-row-delete" type="button" onClick={() => deleteItem(item)}>Hapus</button>}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {editorOpen && (
        <div className="admin-modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setEditorOpen(false) }}>
          <section className="admin-modal" role="dialog" aria-modal="true" aria-labelledby="admin-editor-title">
            <div className="admin-modal-heading">
              <div><span className="admin-eyebrow">{editingItem ? 'EDIT CONTENT' : 'NEW CONTENT'}</span><h2 id="admin-editor-title">{editingItem ? 'Perbarui' : 'Tambah'} {config.singular}</h2></div>
              <button type="button" className="admin-modal-close" onClick={() => setEditorOpen(false)} aria-label="Tutup">×</button>
            </div>
            <form onSubmit={saveItem}>
              <div className="admin-form-grid">
                {config.fields.map((itemConfig) => itemConfig.type === 'privacy-policy-editor' ? (
                  <div className="admin-form-field full admin-project-policy-field" key={itemConfig.name}>
                    <span>{itemConfig.label}</span>
                    {privacyPolicyLoading && <p className="admin-field-hint">Memuat kebijakan privasi proyek...</p>}
                    {privacyPolicyLoadError && <p className="admin-field-error" role="alert">Kebijakan tidak dapat dimuat. Simpan dinonaktifkan agar data sebelumnya tidak tertimpa.</p>}
                    {form.PrivacyEnabled ? (
                      <>
                        <div className="admin-form-grid">
                          <label className="admin-form-field">
                            <span>Judul kebijakan <b>*</b></span>
                            <input className="form-control" required value={privacyPolicyForm.Title} onChange={(event) => setPrivacyPolicyForm((current) => ({ ...current, Title: event.target.value }))} />
                          </label>
                          <label className="admin-form-field">
                            <span>Status kebijakan</span>
                            <select className="form-select" value={privacyPolicyForm.Status} onChange={(event) => setPrivacyPolicyForm((current) => ({ ...current, Status: event.target.value }))}>
                              <option value="draft">Draft</option>
                              <option value="published">Published</option>
                            </select>
                          </label>
                          <label className="admin-form-field full">
                            <span>Label pembaruan (opsional)</span>
                            <input className="form-control" placeholder="Diperbarui Desember 2026" value={privacyPolicyForm.UpdatedLabel} onChange={(event) => setPrivacyPolicyForm((current) => ({ ...current, UpdatedLabel: event.target.value }))} />
                          </label>
                        </div>
                        <div className="admin-privacy-sections">
                          <div className="admin-panel-heading">
                            <div><span className="admin-eyebrow">POLICY CONTENT</span><h2>{privacyPolicyForm.Sections.length} bagian</h2></div>
                            <button className="admin-row-action" type="button" onClick={() => setPrivacyPolicyForm((current) => ({ ...current, Sections: [...current.Sections, { ID: '', Title: '', Content: '', UpdatedAt: null }] }))}>+ Tambah bagian</button>
                          </div>
                          {privacyPolicyForm.Sections.map((section, index) => (
                            <div className="admin-privacy-section" key={`${section.ID || 'section'}-${index}`}>
                              <label className="admin-form-field">
                                <span>Judul bagian {index + 1}</span>
                                <input className="form-control" value={section.Title} onChange={(event) => updatePrivacySection(index, 'Title', event.target.value)} />
                              </label>
                              <label className="admin-form-field">
                                <span>Isi kebijakan (Markdown)</span>
                                <textarea className="form-control" rows={5} value={section.Content} onChange={(event) => updatePrivacySection(index, 'Content', event.target.value)} />
                              </label>
                              {section.UpdatedAt && <p className="admin-field-hint">Terakhir diperbarui: {formatPrivacyUpdatedAt(section.UpdatedAt)}</p>}
                              <button className="admin-row-delete" type="button" onClick={() => setPrivacyPolicyForm((current) => ({ ...current, Sections: current.Sections.filter((_, sectionIndex) => sectionIndex !== index) }))}>Hapus bagian</button>
                            </div>
                          ))}
                          {privacyPolicyForm.Sections.length === 0 && <p className="admin-field-hint">Tambahkan bagian kebijakan. Markdown didukung untuk isi bagian.</p>}
                        </div>
                      </>
                    ) : <p className="admin-field-hint">Aktifkan opsi “Gunakan kebijakan privasi” untuk menambahkan kebijakan khusus bagi proyek ini.</p>}
                  </div>
                ) : itemConfig.type === 'skill-autocomplete' ? (
                  <fieldset className="admin-form-field full admin-project-skills-field" key={itemConfig.name}>
                    <legend>{itemConfig.label}</legend>
                    {skillsLoading ? <p className="admin-field-hint">Memuat daftar keahlian...</p> : skillsError ? (
                      <p className="admin-field-error" role="alert">{skillsError}</p>
                    ) : skills.length === 0 ? (
                      <p className="admin-field-hint">Belum ada keahlian. Tambahkan keahlian terlebih dahulu untuk menghubungkannya.</p>
                    ) : (
                      <SkillAutocomplete
                        skills={skills}
                        selectedIDs={Array.isArray(form.SkillIDs) ? form.SkillIDs : []}
                        onChange={(SkillIDs) => setForm((current) => ({ ...current, SkillIDs }))}
                      />
                    )}
                  </fieldset>
                ) : (
                  <label className={`admin-form-field ${itemConfig.type === 'textarea' ? 'full' : ''} ${itemConfig.type === 'checkbox' ? 'checkbox-field' : ''}`} key={itemConfig.name}>
                    {itemConfig.type === 'checkbox' ? (
                      <span className="admin-checkbox-label"><input type="checkbox" checked={Boolean(form[itemConfig.name])} onChange={(event) => setForm((current) => ({ ...current, [itemConfig.name]: event.target.checked }))} /> {itemConfig.label}</span>
                    ) : (
                      <>
                        <span>{itemConfig.label}{itemConfig.required && <b> *</b>}</span>
                        {itemConfig.type === 'textarea' ? (
                          <textarea className="form-control" rows={4} required={itemConfig.required} value={form[itemConfig.name] ?? ''} onChange={(event) => setForm((current) => ({ ...current, [itemConfig.name]: event.target.value }))} />
                        ) : itemConfig.type === 'select' ? (
                          <select className="form-select" required={itemConfig.required} value={form[itemConfig.name] ?? itemConfig.defaultValue ?? ''} onChange={(event) => setForm((current) => ({ ...current, [itemConfig.name]: event.target.value }))}>
                            {itemConfig.options.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
                          </select>
                        ) : (
                          <input className="form-control" type={['email', 'tel', 'url'].includes(itemConfig.type) ? itemConfig.type : 'text'} required={itemConfig.required} placeholder={itemConfig.placeholder || ''} value={form[itemConfig.name] ?? ''} onChange={(event) => setForm((current) => ({ ...current, [itemConfig.name]: event.target.value }))} />
                        )}
                      </>
                    )}
                  </label>
                ))}
              </div>
              {error && <div className="alert alert-danger admin-alert" role="alert">{error}</div>}
              <div className="admin-modal-actions">
                <button className="admin-cancel-button" type="button" onClick={() => setEditorOpen(false)}>Batal</button>
                <button className="btn admin-primary-button" type="submit" disabled={saving || (resourcesWithSkills.has(resource) && (skillsLoading || Boolean(skillsError))) || (resource === 'projects' && privacyPolicyLoading)}>{saving ? 'Menyimpan...' : 'Simpan perubahan'} <Icon name="arrow" size={15} /></button>
              </div>
            </form>
          </section>
        </div>
      )}
    </section>
  )
}
