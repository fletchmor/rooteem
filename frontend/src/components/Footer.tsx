import { Link } from 'react-router-dom'
import './Footer.css'

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer__left">
          <div className="footer__brand">
            <img src="/logo.png" alt="rooteem logo" className="footer__logo" />
            rooteem
          </div>
          <p>&copy; {new Date().getFullYear()} rooteem. All rights reserved.</p>
        </div>
        <p className="footer__privacy">
          Your <Link to="/privacy" className="footer__privacy-link"><strong>Privacy</strong></Link> Matters — Rooteem collects your name and email to create your account, and saves your routines only if
          you choose. We never sell your data or share it with advertisers. Accounts are created by adults — we do not collect
          personal information from children under 13 without parental consent. You can request to view, update, or delete your data
          anytime at <a href="mailto:privacy@rooteem.com">privacy@rooteem.com</a>.
        </p>
      </div>
    </footer>
  )
}
