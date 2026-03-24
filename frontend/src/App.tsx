import { Routes, Route } from 'react-router-dom'
import { useEffect } from 'react'
import './App.css'
import Navbar from './components/Navbar'
import Hero from './components/Hero'
import HowItWorks from './components/HowItWorks'
import Principles from './components/Principles'
import Teamwork from './components/Teamwork'
import KindnessModel from './components/KindnessModel'
import Hardware from './components/Hardware'
import BetaSignup from './components/BetaSignup'
import Footer from './components/Footer'
import Login from './pages/Login'
import Features from './pages/Features'
import WelcomeScreen from './sam/welcome'
import GuidedWizard from './sam/guided_wizard'
import Dashboard from './sam/dashboard'
import TaskEditor from './sam/task_editor'
import WeeklyView from './sam/weekly_view'
import RewardsConfig from './sam/rewards_config'
import StuSelector from './sam/StuSelector'
import { RoutinesProvider } from './sam/RoutinesContext'
import { Outlet } from 'react-router-dom'

function SamLayout() {
  return <RoutinesProvider><Outlet /></RoutinesProvider>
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
      </main>
      <Footer />
    </>
  )
}

function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route path="/features" element={<Features />} />
      <Route element={<SamLayout />}>
        <Route path="/sam" element={<StuSelector />} />
        <Route path="/sam/welcome" element={<WelcomeScreen />} />
        <Route path="/sam/wizard" element={<GuidedWizard />} />
        <Route path="/sam/dashboard" element={<Dashboard />} />
        <Route path="/sam/tasks" element={<TaskEditor />} />
        <Route path="/sam/weekly" element={<WeeklyView />} />
        <Route path="/sam/rewards" element={<RewardsConfig />} />
      </Route>
    </Routes>
  )
}

export default App
