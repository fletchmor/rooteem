import { Routes, Route, useLocation, Navigate } from 'react-router-dom'
import { useEffect, useLayoutEffect } from 'react'
import './App.css'
import Navbar from './components/Navbar'
import Hero from './components/Hero'
import HowItWorks from './components/HowItWorks'
import Principles from './components/Principles'
import Teamwork from './components/Teamwork'
import KindnessModel from './components/KindnessModel'
import Hardware from './components/Hardware'
import BetaSignup from './components/BetaSignup'
import AboutUs from './components/AboutUs'
import Footer from './components/Footer'
import Login from './pages/Login'
import Features from './pages/Features'
import Teemwork from './pages/Teemwork'
import KLM from './pages/KLM'
import Privacy from './pages/Privacy'
import About from './pages/About'
import WelcomeScreen from './sam/welcome'
import GuidedWizard from './sam/guided_wizard'
import Dashboard from './sam/dashboard'
import WeeklyView from './sam/weekly_view'
import RewardsConfig from './sam/rewards_config'
import StuSelector from './sam/StuSelector'
import PreviewPage from './sam/preview_page'
import { RoutinesProvider } from './sam/RoutinesContext'
import { Outlet } from 'react-router-dom'

function SamLayout() {
  return <RoutinesProvider><Outlet /></RoutinesProvider>
}

function ScrollToTop() {
  const { pathname } = useLocation()
  useLayoutEffect(() => {
    if (pathname === '/') return
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [pathname])
  return null
}

function useScrollRestore() {
  useLayoutEffect(() => {
    const scrollY = window.history.state?.homeScroll
    if (scrollY != null) {
      document.documentElement.style.scrollBehavior = 'auto'
      window.scrollTo(0, scrollY)
      document.documentElement.style.scrollBehavior = ''
    }
  }, [])

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>
    const onScroll = () => {
      clearTimeout(timer)
      timer = setTimeout(() => {
        window.history.replaceState(
          { ...window.history.state, homeScroll: window.scrollY },
          ''
        )
      }, 100)
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', onScroll)
      clearTimeout(timer)
    }
  }, [])
}

function useScrollReveal() {
  useEffect(() => {
    const els = document.querySelectorAll('[data-reveal]')
    const observer = new IntersectionObserver(
      (entries) => entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('revealed'); observer.unobserve(e.target) } }),
      { threshold: 0, rootMargin: '0px 0px -60px 0px' }
    )
    els.forEach(el => observer.observe(el))
    return () => observer.disconnect()
  }, [])
}

function Home() {
  useScrollRestore()
  useScrollReveal()
  return (
    <>
      <Navbar />
      <main>
        <Hero />
        <HowItWorks />
        <Principles />
        <Teamwork />
        <KindnessModel />
        <Hardware />
        <BetaSignup />
        <AboutUs />
      </main>
      <Footer />
    </>
  )
}

function App() {
  return (
    <>
      <ScrollToTop />
      <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route path="/features" element={<Features />} />
      <Route path="/teemwork" element={<Teemwork />} />
      <Route path="/klm" element={<KLM />} />
      <Route path="/privacy" element={<Privacy />} />
      <Route path="/about" element={<About />} />
      <Route element={<SamLayout />}>
        <Route path="/sam" element={<StuSelector />} />
        <Route path="/sam/welcome" element={<WelcomeScreen />} />
        <Route path="/sam/wizard" element={<GuidedWizard />} />
        <Route path="/sam/dashboard" element={<Dashboard />} />
        <Route path="/sam/weekly" element={<WeeklyView />} />
        <Route path="/sam/rewards" element={<RewardsConfig />} />
        <Route path="/sam/preview" element={<PreviewPage />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
    </>
  )
}

export default App
