import { useRef, useState } from 'react'
import Icon from '../Icon'
import { exportAdminDatabase, importAdminDatabase } from '../../services/portfolioApi'

const MAX_IMPORT_BYTES = 50 * 1024 * 1024 // 50 MB

function formatSize(bytes) {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
}

function formatDateTime(value) {
  if (!value) return '—'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return String(value)
  return date.toLocaleString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

function detectFormat(filename) {
  const lower = String(filename || '').toLowerCase()
  if (lower.endsWith('.json')) return 'json'
  if (lower.endsWith('.sql')) return 'sql'
  return ''
}

function triggerDownload(blob, filename) {
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = filename
  document.body.appendChild(anchor)
  anchor.click()
  anchor.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export default function DatabaseManager({ apiKey, onUnauthorized, onDatabaseImported }) {
  const inputRef = useRef(null)

  const [exportingFormat, setExportingFormat] = useState('')
  const [exportNotice, setExportNotice] = useState(null)

  const [selectedFile, setSelectedFile] = useState(null)
  const [fileFormat, setFileFormat] = useState('')
  const [fileInspection, setFileInspection] = useState(null)
  const [fileError, setFileError] = useState('')
  const [dragging, setDragging] = useState(false)

  const [importing, setImporting] = useState(false)
  const [importResult, setImportResult] = useState(null)
  const [error, setError] = useState('')

  async function handleExport(format) {
    setExportingFormat(format)
    setError('')
    setExportNotice(null)
    try {
      const result = await exportAdminDatabase(format, { apiKey })
      triggerDownload(result.blob, result.filename)
      setExportNotice({
        filename: result.filename,
        size: result.size,
        format: result.format.toUpperCase(),
        exportedAt: new Date().toISOString(),
      })
    } catch (requestError) {
      if (requestError.status === 401) {
        onUnauthorized()
        return
      }
      setError(requestError.message || 'Gagal mengekspor database.')
    } finally {
      setExportingFormat('')
    }
  }

  function clearSelectedFile() {
    setSelectedFile(null)
    setFileFormat('')
    setFileInspection(null)
    setFileError('')
    setImportResult(null)
    if (inputRef.current) inputRef.current.value = ''
  }

  async function handleSelectFile(fileList) {
    const file = fileList?.[0]
    if (!file) return

    setError('')
    setImportResult(null)
    setFileError('')
    setFileInspection(null)
    setSelectedFile(file)

    const format = detectFormat(file.name)
    setFileFormat(format)

    if (!format) {
      setFileError('Format file tidak didukung. Pilih file cadangan berekstensi .json atau .sql.')
      return
    }
    if (file.size === 0) {
      setFileError('File yang dipilih kosong.')
      return
    }
    if (file.size > MAX_IMPORT_BYTES) {
      setFileError('Ukuran file melebihi batas maksimum 50 MB.')
      return
    }

    try {
      const text = await file.text()
      if (!text.trim()) {
        setFileError('Isi file kosong.')
        return
      }
      if (format === 'json') {
        const parsed = JSON.parse(text)
        if (!parsed || typeof parsed !== 'object' || !parsed.tables || typeof parsed.tables !== 'object' || Array.isArray(parsed.tables)) {
          setFileError('Struktur JSON tidak valid: properti "tables" tidak ditemukan.')
          return
        }
        const tableNames = Object.keys(parsed.tables)
        const totalRows = tableNames.reduce((sum, name) => (
          sum + (Array.isArray(parsed.tables[name]) ? parsed.tables[name].length : 0)
        ), 0)
        setFileInspection({
          format: 'json',
          schema: parsed.schema || 'public',
          exportedAt: parsed.exportedAt || null,
          tableCount: tableNames.length,
          totalRows,
        })
      } else {
        const lines = text.split(/\r?\n/).filter((line) => line.trim() !== '')
        setFileInspection({
          format: 'sql',
          lineCount: lines.length,
        })
      }
    } catch {
      setFileError(format === 'json' ? 'File JSON tidak dapat dibaca. Pastikan format JSON valid.' : 'File SQL tidak dapat dibaca.')
    }
  }

  async function handleImport() {
    if (!selectedFile || !fileFormat || fileError || importing) return

    const confirmed = window.confirm(
      `Pulihkan seluruh database dari "${selectedFile.name}" (${fileFormat.toUpperCase()})?\n\nSeluruh data yang ada saat ini akan digantikan secara atomik. Pastikan Anda sudah membuat cadangan terlebih dahulu.`,
    )
    if (!confirmed) return

    setImporting(true)
    setError('')
    setImportResult(null)
    try {
      const result = await importAdminDatabase(selectedFile, { apiKey, format: fileFormat })
      setImportResult(result)
      onDatabaseImported?.()
    } catch (requestError) {
      if (requestError.status === 401) {
        onUnauthorized()
        return
      }
      setError(requestError.message || 'Impor database gagal.')
    } finally {
      setImporting(false)
    }
  }

  const canImport = Boolean(selectedFile && fileFormat && !fileError && !importing)
  const importedRowEntries = importResult?.rowCounts && typeof importResult.rowCounts === 'object'
    ? Object.entries(importResult.rowCounts).sort(([a], [b]) => a.localeCompare(b))
    : []

  return (
    <section className="admin-database">
      <div className="admin-page-heading">
        <div>
          <span className="admin-eyebrow">DATA TOOLS / DATABASE</span>
          <h1>Ekspor &amp; Impor <span>Database.</span></h1>
          <p>Unduh cadangan penuh seluruh tabel PostgreSQL atau pulihkan data dari file JSON maupun SQL.</p>
        </div>
        <span className="admin-import-mark"><Icon name="database" size={20} /> BACKUP / RESTORE</span>
      </div>

      {error && <div className="alert alert-danger admin-alert" role="alert">{error}</div>}

      <div className="admin-import-layout">
        <div className="admin-import-main">
          <section className="admin-panel admin-upload-panel">
            <div className="admin-panel-heading">
              <div>
                <span className="admin-eyebrow">01 / EXPORT DATABASE</span>
                <h2>Unduh cadangan penuh</h2>
              </div>
              <Icon name="download" size={18} />
            </div>

            <div className="admin-db-export-grid">
              <article className="admin-db-export-card">
                <div className="admin-db-export-head">
                  <span className="admin-file-icon">JSON</span>
                  <div>
                    <b>Ekspor JSON</b>
                    <small>Terstruktur &amp; mudah ditinjau</small>
                  </div>
                </div>
                <p>Berisi seluruh tabel, urutan dependensi foreign key, jumlah baris, dan seluruh data dalam format JSON.</p>
                <button
                  className="btn admin-primary-button"
                  type="button"
                  disabled={Boolean(exportingFormat) || importing}
                  onClick={() => handleExport('json')}
                >
                  {exportingFormat === 'json'
                    ? <><span className="spinner-border spinner-border-sm" /> Mengekspor JSON...</>
                    : <><Icon name="download" size={15} /> Unduh .json</>}
                </button>
              </article>

              <article className="admin-db-export-card">
                <div className="admin-db-export-head">
                  <span className="admin-file-icon">SQL</span>
                  <div>
                    <b>Ekspor SQL</b>
                    <small>Script PostgreSQL siap restore</small>
                  </div>
                </div>
                <p>Script transaksi <code>BEGIN / TRUNCATE / INSERT / COMMIT</code> siap dijalankan lewat <code>psql</code> atau fitur impor.</p>
                <button
                  className="btn admin-secondary-button"
                  type="button"
                  disabled={Boolean(exportingFormat) || importing}
                  onClick={() => handleExport('sql')}
                >
                  {exportingFormat === 'sql'
                    ? <><span className="spinner-border spinner-border-sm" /> Mengekspor SQL...</>
                    : <><Icon name="download" size={15} /> Unduh .sql</>}
                </button>
              </article>
            </div>

            {exportNotice && (
              <div className="admin-import-result admin-db-export-notice" role="status">
                <span className="admin-import-result-icon"><Icon name="download" size={18} /></span>
                <div>
                  <b>Cadangan {exportNotice.format} berhasil diunduh.</b>
                  <p>{exportNotice.filename} ({formatSize(exportNotice.size)})</p>
                  <small>WAKTU: {formatDateTime(exportNotice.exportedAt)}</small>
                </div>
              </div>
            )}
          </section>

          <section className="admin-panel admin-upload-panel">
            <div className="admin-panel-heading">
              <div>
                <span className="admin-eyebrow">02 / IMPORT DATABASE</span>
                <h2>Pulihkan dari file cadangan</h2>
              </div>
              <Icon name="upload" size={18} />
            </div>

            <input
              ref={inputRef}
              className="visually-hidden"
              type="file"
              accept=".json,.sql,application/json,application/sql,text/plain"
              onChange={(event) => handleSelectFile(event.target.files)}
            />

            <div
              className={dragging ? 'admin-dropzone is-dragging' : 'admin-dropzone'}
              role="button"
              tabIndex={0}
              onClick={() => inputRef.current?.click()}
              onKeyDown={(event) => {
                if (event.key === 'Enter' || event.key === ' ') {
                  event.preventDefault()
                  inputRef.current?.click()
                }
              }}
              onDragOver={(event) => { event.preventDefault(); setDragging(true) }}
              onDragLeave={() => setDragging(false)}
              onDrop={(event) => {
                event.preventDefault()
                setDragging(false)
                handleSelectFile(event.dataTransfer.files)
              }}
            >
              <span className="admin-drop-icon"><Icon name="upload" size={22} /></span>
              <b>Tarik file .json atau .sql ke sini</b>
              <span>atau <em>pilih file cadangan dari komputer</em></span>
              <small>Format .json / .sql · Maksimum 50 MB</small>
            </div>

            {selectedFile && (
              <div className="admin-file-list">
                <div className="admin-file-row">
                  <span className="admin-file-icon">{(fileFormat || 'FILE').toUpperCase()}</span>
                  <span className="admin-file-meta">
                    <b>{selectedFile.name}</b>
                    <small>
                      {formatSize(selectedFile.size)}
                      {fileInspection?.format === 'json' && ` · ${fileInspection.tableCount} tabel · ${fileInspection.totalRows} baris`}
                      {fileInspection?.format === 'sql' && ` · ${fileInspection.lineCount} baris SQL`}
                    </small>
                  </span>
                  <span className={fileError ? 'admin-file-check' : 'admin-file-check supported'}>
                    {fileError ? 'INVALID' : 'READY'}
                  </span>
                  <button type="button" onClick={clearSelectedFile} disabled={importing} aria-label={`Hapus ${selectedFile.name}`}>×</button>
                </div>
              </div>
            )}

            {fileError && <div className="admin-import-hint">{fileError}</div>}

            {fileInspection?.format === 'json' && !fileError && (
              <div className="admin-db-summary-grid">
                <div><span>SCHEMA</span><b>{fileInspection.schema}</b></div>
                <div><span>TABEL</span><b>{fileInspection.tableCount}</b></div>
                <div><span>TOTAL BARIS</span><b>{fileInspection.totalRows}</b></div>
                <div><span>WAKTU EKSPOR</span><b>{formatDateTime(fileInspection.exportedAt)}</b></div>
              </div>
            )}

            <div className="admin-import-warning">
              <Icon name="shield" size={17} />
              <span>
                <b>Impor menggantikan seluruh data saat ini.</b> Operasi dijalankan dalam satu transaksi atomik sehingga jika terjadi kesalahan, seluruh data otomatis dikembalikan seperti semula.
              </span>
            </div>

            <div className="admin-import-actions">
              <button
                className="btn admin-primary-button"
                type="button"
                onClick={handleImport}
                disabled={!canImport}
              >
                {importing
                  ? <><span className="spinner-border spinner-border-sm" /> Memulihkan database...</>
                  : <>Pulihkan database <Icon name="arrow" size={15} /></>}
              </button>
            </div>
          </section>

          {importResult && (
            <section className="admin-panel admin-db-result-panel" role="status">
              <div className="admin-import-result">
                <span className="admin-import-result-icon"><Icon name="database" size={20} /></span>
                <div>
                  <b>Database berhasil dipulihkan.</b>
                  <p>
                    {importResult.tablesImported ?? 0} tabel dan {importResult.totalRows ?? 0} baris data berhasil diimpor
                    ({String(importResult.format || '').toUpperCase()}).
                  </p>
                  <small>SELESAI: {formatDateTime(importResult.importedAt)}</small>
                </div>
                <button type="button" onClick={clearSelectedFile}>Impor file lain</button>
              </div>

              {importedRowEntries.length > 0 && (
                <details className="admin-preview-file admin-db-row-details">
                  <summary>
                    <span className="admin-file-icon">DB</span>
                    <b>Rincian jumlah baris per tabel</b>
                    <small>{importedRowEntries.length} tabel</small>
                    <span className="admin-chevron">⌄</span>
                  </summary>
                  <div className="admin-db-row-counts">
                    {importedRowEntries.map(([table, count]) => (
                      <div className="admin-db-row-count-item" key={table}>
                        <span>{table}</span>
                        <b>{count}</b>
                      </div>
                    ))}
                  </div>
                </details>
              )}
            </section>
          )}
        </div>

        <aside className="admin-import-aside">
          <section className="admin-panel">
            <div className="admin-panel-heading">
              <div>
                <span className="admin-eyebrow">SUPPORTED FORMATS</span>
                <h2>Format yang didukung</h2>
              </div>
              <Icon name="terminal" size={17} />
            </div>
            <ul className="admin-supported-files">
              <li><span>*.json (Snapshot JSON)</span><i /></li>
              <li><span>*.sql (PostgreSQL Dump)</span><i /></li>
              <li><span>Batas ukuran 50 MB</span><i /></li>
            </ul>
          </section>

          <section className="admin-import-guide">
            <span className="admin-eyebrow">BEST PRACTICE</span>
            <ol>
              <li><b>01</b><span>Unduh cadangan JSON atau SQL terlebih dahulu sebelum melakukan impor atau migrasi besar.</span></li>
              <li><b>02</b><span>Pilih file cadangan dan periksa ringkasan jumlah tabel serta baris sebelum konfirmasi.</span></li>
              <li><b>03</b><span>Semua perubahan diproses dalam transaksi tunggal; gagal di tengah jalan tidak merusak data lama.</span></li>
            </ol>
          </section>
        </aside>
      </div>
    </section>
  )
}
