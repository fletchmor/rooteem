import { useState } from 'react'
import './BetaSignup.css'

export default function BetaSignup() {
  const [submitted, setSubmitted] = useState(false)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (name.trim() && email.trim()) {
      setSubmitted(true)
    }
  }

  return (
    <section id="beta" className="beta-signup">
      <div className="container">
        <h2>Join the Beta</h2>
        <p className="beta-signup__subtitle">
          Be one of the first to experience a kinder way to get things done.
        </p>

        {!submitted ? (
          <form className="beta-signup__form" onSubmit={handleSubmit}>
            <label htmlFor="beta-name" className="sr-only">Name</label>
            <input
              id="beta-name"
              className="beta-signup__input"
              type="text"
              placeholder="Your name"
              value={name}
              onChange={e => setName(e.target.value)}
              required
            />
            <label htmlFor="beta-email" className="sr-only">Email</label>
            <input
              id="beta-email"
              className="beta-signup__input"
              type="email"
              placeholder="Your email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              required
            />
            <button type="submit" className="beta-signup__submit">
              Sign Up
            </button>
          </form>
        ) : (
          <div className="beta-signup__success" role="status">
            <p>Welcome aboard!</p>
            <p>We'll be in touch soon with everything you need to get started.</p>
          </div>
        )}
      </div>
    </section>
  )
}
