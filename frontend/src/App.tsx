import { Routes, Route } from 'react-router-dom'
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

function Home() {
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
    </Routes>
  )
}

export default App
