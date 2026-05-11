import { useLayoutEffect, useEffect } from 'react'
import { Link } from 'react-router-dom'
import Teamwork from '../components/Teamwork'
import './Teemwork.css'

export default function Teemwork() {
  useLayoutEffect(() => { window.scrollTo(0, 0) }, [])
  useEffect(() => {
    document.querySelectorAll('[data-reveal]').forEach(el => el.classList.add('revealed'))
  }, [])
  return (
    <div className="teemwork-page">
      <div className="teemwork-page__corners">
        <button className="teemwork-page__back" onClick={() => window.history.back()}>← Back</button>
        <Link to="/" className="teemwork-page__logo">
          <img src="/Rooteem.png" alt="Rooteem" />
        </Link>
      </div>
      <Teamwork />
      <div className="teemwork-page__container">
        <p className="teemwork-page__lead">
          Teemwork is how Sam and Stu tackle the tough stuff — side by side, never alone.
        </p>
        <p className="teemwork-page__body">
          Inside Rooteem, Sam tags specific steps as a "Teem effort" — a gentle signal that
          says <em>I'll be here for this part.</em> It's not about doing it for them. It's about showing up
          together until they're ready to fly solo.
        </p>
      </div>
      <div className="teemwork-page__actions">
        <Link to="/login" className="teemwork-page__login">Log In</Link>
      </div>
    </div>
  )
}
