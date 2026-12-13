import { useCallback, useEffect, useState } from 'react'
import AdminLogin from './AdminLogin'
import AdminOverview from './AdminOverview'
import AdminShell from './AdminShell'
import ResourceEditor from './ResourceEditor'
import SkillsEditor from './SkillsEditor'
import LinkedInImport from './LinkedInImport'
import DatabaseManager from './DatabaseManager'
import { fetchAdminResource } from '../../services/portfolioApi'

const SESSION_KEY = 'portfolio-admin-session'

export default function AdminApp() {
  const [apiKey, setApiKey] = useState(() => sessionStorage.getItem(SESSION_KEY) || '')
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [loginBusy, setLoginBusy] = useState(false)
  const [loginError, setLoginError] = useState('')
  const [activePage, setActivePage] = useState('overview')
  const [dashboard, setDashboard] = useState(null)
  const [profile, setProfile] = useState(null)
  const [dashboardLoading, setDashboardLoading] = useState(false)

  useEffect(() => {
    const previousTitle = document.title
    document.title = 'Admin — Portofolio'
    return () => { document.title = previousTitle }
  }, [])

  const logout = useCallback(() => {
    sessionStorage.removeItem(SESSION_KEY)
    setApiKey('')
    setIsAuthenticated(false)
    setDashboard(null)
    setProfile(null)
    setActivePage('overview')
    setLoginError('')
  }, [])

  const handleUnauthorized = useCallback(() => {
    sessionStorage.removeItem(SESSION_KEY)
    setApiKey('')
    setIsAuthenticated(false)
    setDashboard(null)
    setProfile(null)
    setLoginError('Sesi berakhir. Silakan masuk kembali.')
  }, [])

  const loadOverview = useCallback(async (key) => {
    setDashboardLoading(true)
    const results = await Promise.allSettled([
      fetchAdminResource('/dashboard', { apiKey: key }),
      fetchAdminResource('/profile', { apiKey: key }),
    ])
    const unauthorized = results.find((result) => result.status === 'rejected' && result.reason?.status === 401)
    if (unauthorized) {
      handleUnauthorized()
      setDashboardLoading(false)
      return
    }
    const dashboardResult = results[0]
    const profileResult = results[1]
    if (dashboardResult.status === 'fulfilled') setDashboard(dashboardResult.value)
    if (profileResult.status === 'fulfilled') setProfile(profileResult.value)
    setDashboardLoading(false)
  }, [handleUnauthorized])

  useEffect(() => {
    if (!apiKey) return
    let active = true
    fetchAdminResource('/dashboard', { apiKey })
      .then((data) => {
        if (!active) return
        setDashboard(data)
        setIsAuthenticated(true)
        loadOverview(apiKey)
      })
      .catch((error) => {
        if (!active) return
        if (error.status === 401) {
          handleUnauthorized()
          return
        }
        sessionStorage.removeItem(SESSION_KEY)
        setApiKey('')
        setLoginError(`Tidak dapat memverifikasi akses: ${error.message}`)
      })
    return () => { active = false }
  }, [apiKey, handleUnauthorized, loadOverview])

  async function login(password) {
    setLoginBusy(true)
    setLoginError('')
    try {
      const data = await fetchAdminResource('/dashboard', { apiKey: password })
      sessionStorage.setItem(SESSION_KEY, password)
      setDashboard(data)
      setApiKey(password)
      setIsAuthenticated(true)
      loadOverview(password)
    } catch (error) {
      setLoginError(error.status === 401 ? 'Password tidak sesuai. Periksa kembali lalu coba lagi.' : `Tidak dapat terhubung ke server: ${error.message}`)
    } finally {
      setLoginBusy(false)
    }
  }

  if (!isAuthenticated || !apiKey) {
    return <AdminLogin onLogin={login} busy={loginBusy} error={loginError} />
  }

  return (
    <AdminShell activePage={activePage} onNavigate={setActivePage} onLogout={logout}>
      {activePage === 'overview'
        ? <AdminOverview dashboard={dashboard} profile={profile} loading={dashboardLoading} onNavigate={setActivePage} />
        : activePage === 'skills'
          ? <SkillsEditor apiKey={apiKey} onUnauthorized={handleUnauthorized} />
          : activePage === 'linkedin-import'
            ? <LinkedInImport apiKey={apiKey} onUnauthorized={handleUnauthorized} />
            : activePage === 'database'
              ? <DatabaseManager apiKey={apiKey} onUnauthorized={handleUnauthorized} onDatabaseImported={() => loadOverview(apiKey)} />
          : <ResourceEditor resource={activePage} apiKey={apiKey} onUnauthorized={handleUnauthorized} />}
    </AdminShell>
  )
}
