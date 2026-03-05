import './Footer.css'

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <p className="footer__brand">rooteem</p>
        <p>&copy; {new Date().getFullYear()} Rooteem. All rights reserved.</p>
      </div>
    </footer>
  )
}
