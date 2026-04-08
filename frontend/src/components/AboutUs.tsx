import { Link } from 'react-router-dom'
import './AboutUs.css'

export default function AboutUs() {
  return (
    <section id="about" className="about-us" data-reveal>
      <div className="container">
        <h2>About Us</h2>
        <p className="about-us__subtitle">
          Rooteem was built by people who believe the right kind of support changes everything.
        </p>
        <Link to="/about" className="about-us__link">Meet the team →</Link>
      </div>
    </section>
  )
}
