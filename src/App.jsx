import { useState } from 'react'
import './App.css'
import './admin.css'
import usePortfolio from './hooks/usePortfolio'
import { field, text } from './utils/data'
import AdminApp from './components/admin/AdminApp'
import AboutSection from './components/public/AboutSection'
import ContactSection from './components/public/ContactSection'
import CVPage from './components/public/CVPage'
import ExperienceSection from './components/public/ExperienceSection'
import HeroSection from './components/public/HeroSection'
import ProjectsSection from './components/public/ProjectsSection'
import ProjectPrivacyPage from './components/public/ProjectPrivacyPage'
import NotFoundPage from './components/public/NotFoundPage'
import SiteFooter from './components/public/SiteFooter'
import SiteHeader from './components/public/SiteHeader'
import { getAppPathname } from './utils/routes'

const currentYear = new Date().getFullYear()

function ApiStatus({ state, errors, onRetry }) {
  if (state === 'connected' || state === 'loading') return null

  const isPartial = state === 'partial'
  const message = isPartial
    ? 'Sebagian data berhasil dimuat, tetapi ada endpoint yang bermasalah:'
    : 'Backend belum dapat dihubungi. Periksa alamat API dan pastikan server Go berjalan.'

  return (
    <div className={`api-notice alert ${isPartial ? 'alert-warning' : 'alert-danger'}`} role="status">
      <div>
        <strong>{message}</strong>
        {errors.length > 0 && <span className="api-errors"> {errors.join(', ')}</span>}
      </div>
      <button className="btn btn-sm" type="button" onClick={onRetry}>Coba lagi</button>
    </div>
  )
}

function PublicPortfolio() {
  const [retryKey, setRetryKey] = useState(0)
  const { portfolio, apiState, apiErrors } = usePortfolio(retryKey)
  const profile = portfolio.profile || {}
  const name = text(field(profile, 'name'), 'Nama Anda')

  return (
    <main className="container-fluid px-0">
      <SiteHeader />
      <ApiStatus
        state={apiState}
        errors={apiErrors}
        onRetry={() => setRetryKey((key) => key + 1)}
      />
      <HeroSection
        name={name}
        role={text(field(profile, 'role'), 'Independent developer')}
        headline={text(field(profile, 'headline'), 'Membangun pengalaman digital yang terasa sederhana, cepat, dan bermakna.')}
        profile={profile}
        apiState={apiState}
      />
      <ProjectsSection projects={portfolio.projects} />
      <AboutSection
        name={name}
        bio={text(field(profile, 'bio'), 'Saya senang mengubah ide yang kompleks menjadi produk digital yang intuitif, berguna, dan siap berkembang.')}
        profile={profile}
        categories={portfolio.categories}
        skills={portfolio.skills}
      />
      <ExperienceSection experiences={portfolio.experience} />
      <ContactSection
        email={field(profile, 'email')}
        phone={field(profile, 'phone')}
        address={field(profile, 'address')}
        socials={portfolio.socials}
      />
      <SiteFooter name={name} year={currentYear} />
    </main>
  )
}

export default function App() {
  const pathname = getAppPathname(window.location.pathname)
  if (pathname === '/admin' || pathname.startsWith('/admin/')) {
    return <AdminApp />
  }
  if (pathname === '/curriculum-vitae') return <CVPage />
  const routeSegments = pathname.split('/').filter(Boolean)
  if (routeSegments.length === 3 && routeSegments[0] === 'privacy-policy') {
    return (
      <ProjectPrivacyPage
        key={`${routeSegments[1]}:${routeSegments[2]}`}
        slug={routeSegments[1]}
        version={routeSegments[2]}
      />
    )
  }
  if (routeSegments.length === 3 && routeSegments[2] === 'privacy-policy') {
    return (
      <ProjectPrivacyPage
        key={`${routeSegments[0]}:${routeSegments[1]}`}
        slug={routeSegments[0]}
        version={routeSegments[1]}
      />
    )
  }
  if (routeSegments.length === 0) return <PublicPortfolio />
  return <NotFoundPage />
}
