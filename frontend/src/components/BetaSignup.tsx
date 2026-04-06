import { useState } from 'react'
import './BetaSignup.css'

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

export default function BetaSignup() {
  const [submitted, setSubmitted] = useState(false)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: React.SyntheticEvent<HTMLFormElement>) {
    e.preventDefault()
    setError('')

    if (!name.trim()) {
      setError('Please enter your name.')
      return
    }
    if (!EMAIL_REGEX.test(email.trim())) {
      setError('Please enter a valid email address.')
      return
    }

    setLoading(true)
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL || ''}/api/beta-signup`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: name.trim(), email: email.trim() }),
      })
      const data = await res.json()
      if (!res.ok) {
        setError(data.message || 'Something went wrong. Please try again.')
      } else {
        setSubmitted(true)
      }
    } catch {
      setError('Something went wrong. Please try again.')
    } finally {
      setLoading(false)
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
          <form className="beta-signup__form" onSubmit={handleSubmit} noValidate>
            <label htmlFor="beta-name" className="sr-only">Name</label>
            <input
              id="beta-name"
              className="beta-signup__input"
              type="text"
              placeholder="Your name"
              value={name}
              onChange={e => setName(e.target.value)}
            />
            <label htmlFor="beta-email" className="sr-only">Email</label>
            <input
              id="beta-email"
              className={`beta-signup__input${error && !name.trim() === false && !EMAIL_REGEX.test(email.trim()) ? ' beta-signup__input--error' : ''}`}
              type="email"
              placeholder="Your email"
              value={email}
              onChange={e => setEmail(e.target.value)}
            />
            {error && <p className="beta-signup__error">{error}</p>}
            <button type="submit" className="beta-signup__submit" disabled={loading}>
              {loading ? 'Sending…' : 'Sign Up'}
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
