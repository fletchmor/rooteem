import './Footer.css'

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer__brand">
          <img src="/logo.png" alt="Rooteem logo" className="footer__logo" />
          rooteem
        </div>
        <p>&copy; {new Date().getFullYear()} Rooteem. All rights reserved.</p>
      </div>
    </footer>
  )
}
