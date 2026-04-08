import { useState } from 'react'
import { Link } from 'react-router-dom'
import './Navbar.css'


export default function Navbar() {
  const [open, setOpen] = useState(false)

  return (
    <nav className="navbar" role="navigation" aria-label="Main navigation">
      <div className="container">
        <a href="#" className="navbar__logo">
          <img src="/logo.png" alt="rooteem logo" className="navbar__logo-img" />
          rooteem
        </a>
        <button
          className="navbar__toggle"
          aria-expanded={open}
          aria-label="Toggle navigation menu"
          onClick={() => setOpen(prev => !prev)}
        >
          <span /><span /><span />
        </button>
        <div className={`navbar__links${open ? ' navbar__links--open' : ''}`}>
          <a href="#how-it-works" onClick={() => setOpen(false)}>How It Works</a>
          <a href="#principles" onClick={() => setOpen(false)}>Principles</a>
          <a href="#teamwork" onClick={() => setOpen(false)}>Teemwork</a>
          <a href="#kindnessmodel" onClick={() => setOpen(false)}>KLM</a>
          <a href="#hardware" onClick={() => setOpen(false)}>Hardware</a>
          <a href="#beta" onClick={() => setOpen(false)}>Join Beta</a>
          <a href="#about" onClick={() => setOpen(false)}>About Us</a>
          <Link to="/login" className="navbar__login" onClick={() => setOpen(false)}>Log In</Link>
        </div>
      </div>
    </nav>
  )
}
