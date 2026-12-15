const configuredApiBaseUrl = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/+$/, '')
const apiBaseUrl = import.meta.env.DEV ? '' : configuredApiBaseUrl
const publicApiUrl = `${apiBaseUrl}/api/v1/public`
const adminApiUrl = `${apiBaseUrl}/api/v1/admin`

export class ApiError extends Error {
  constructor(message, status) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

export async function fetchPublicResource(path, signal) {
  const response = await fetch(`${publicApiUrl}${path}`, { signal })
  if (!response.ok) {
    throw new ApiError(`HTTP ${response.status}`, response.status)
  }

  const payload = await response.json()
  return payload?.data ?? payload
}

export async function fetchAdminResource(path, { apiKey, method = 'GET', body, signal } = {}) {
  const response = await fetch(`${adminApiUrl}${path}`, {
    method,
    signal,
    headers: {
      'X-API-Key': apiKey,
      ...(body === undefined ? {} : { 'Content-Type': 'application/json' }),
    },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  })

  const payload = await response.json().catch(() => null)
  if (!response.ok) {
    const message = payload?.error?.message || `Request gagal (HTTP ${response.status})`
    throw new ApiError(message, response.status)
  }

  return payload?.data ?? payload
}

export async function uploadAdminFiles(path, files, { apiKey, signal } = {}) {
  const formData = new FormData()
  files.forEach((file) => formData.append('files', file))

  const response = await fetch(`${adminApiUrl}${path}`, {
    method: 'POST',
    signal,
    headers: { 'X-API-Key': apiKey },
    body: formData,
  })

  const payload = await response.json().catch(() => null)
  if (!response.ok) {
    const message = payload?.error?.message || `Request gagal (HTTP ${response.status})`
    throw new ApiError(message, response.status)
  }

  return payload?.data ?? payload
}

function parseFilenameFromDisposition(disposition, fallback) {
  if (!disposition) return fallback
  const utf8Match = disposition.match(/filename\*=UTF-8''([^;\n]+)/i)
  if (utf8Match?.[1]) {
    try {
      return decodeURIComponent(utf8Match[1].trim())
    } catch {
      return utf8Match[1].trim()
    }
  }
  const basicMatch = disposition.match(/filename="?([^";\n]+)"?/i)
  return basicMatch?.[1]?.trim() || fallback
}

export async function exportAdminDatabase(format = 'json', { apiKey, signal } = {}) {
  const normalizedFormat = format === 'sql' ? 'sql' : 'json'
  const response = await fetch(`${adminApiUrl}/database/export?format=${normalizedFormat}`, {
    method: 'GET',
    signal,
    headers: { 'X-API-Key': apiKey },
  })

  if (!response.ok) {
    const payload = await response.json().catch(() => null)
    const message = payload?.error?.message || `Ekspor database gagal (HTTP ${response.status})`
    throw new ApiError(message, response.status)
  }

  const blob = await response.blob()
  const timestamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+Z$/, 'Z')
  const fallbackName = `portfolio-db-export-${timestamp}.${normalizedFormat}`
  const filename = parseFilenameFromDisposition(response.headers.get('Content-Disposition'), fallbackName)

  return {
    blob,
    filename,
    size: blob.size,
    format: normalizedFormat,
  }
}

export async function importAdminDatabase(file, { apiKey, format, signal } = {}) {
  const formData = new FormData()
  formData.append('file', file)

  const query = format ? `?format=${encodeURIComponent(format)}` : ''
  const response = await fetch(`${adminApiUrl}/database/import${query}`, {
    method: 'POST',
    signal,
    headers: { 'X-API-Key': apiKey },
    body: formData,
  })

  const payload = await response.json().catch(() => null)
  if (!response.ok) {
    const message = payload?.error?.message || `Impor database gagal (HTTP ${response.status})`
    throw new ApiError(message, response.status)
  }

  return payload?.data ?? payload
}

const GOOGLE_DRIVE_HOSTS = new Set([
  'drive.google.com',
  'www.drive.google.com',
  'drive.usercontent.google.com',
])

const GOOGLE_DRIVE_FILE_ID_PATTERN = /^[a-zA-Z0-9_-]{10,}$/

export function extractGoogleDriveFileId(rawUrl) {
  if (typeof rawUrl !== 'string') return ''
  const trimmed = rawUrl.trim()
  if (!trimmed) return ''

  let parsed
  try {
    parsed = new URL(trimmed)
  } catch {
    return ''
  }

  if (!GOOGLE_DRIVE_HOSTS.has(parsed.hostname.toLowerCase())) return ''

  const pathMatch = parsed.pathname.match(/\/(?:file\/(?:u\/\d+\/)?)?d\/([a-zA-Z0-9_-]+)/)
  if (pathMatch?.[1] && GOOGLE_DRIVE_FILE_ID_PATTERN.test(pathMatch[1])) {
    return pathMatch[1]
  }

  const queryId = parsed.searchParams.get('id')?.trim() || ''
  if (queryId && GOOGLE_DRIVE_FILE_ID_PATTERN.test(queryId)) {
    return queryId
  }

  return ''
}

export function resolveMediaUrl(path) {
  if (typeof path !== 'string') return ''
  const trimmed = path.trim()
  if (!trimmed) return ''

  if (/^(?:data:image\/|blob:)/i.test(trimmed)) return trimmed

  const driveFileId = extractGoogleDriveFileId(trimmed)
  if (driveFileId) {
    return `https://lh3.googleusercontent.com/d/${encodeURIComponent(driveFileId)}`
  }

  if (/^https?:\/\//i.test(trimmed)) return trimmed
  const mediaPath = trimmed.startsWith('/media/') || trimmed.startsWith('/')
    ? trimmed
    : `/media/${trimmed}`
  return `${apiBaseUrl}${mediaPath}`
}

export function getApiBaseUrl() {
  return configuredApiBaseUrl
}
