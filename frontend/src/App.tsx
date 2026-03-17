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
    </Routes>
  )
}

export default App
