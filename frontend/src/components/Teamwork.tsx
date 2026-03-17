import { Link } from 'react-router-dom'
import './Teamwork.css'


export default function Teamwork() {
  return (
    <section id="teamwork" className="teamwork" data-reveal>
      <div className="container">
        <h2>Better Together</h2>
        <p className="teamwork__subtitle">
          Rooteem is built around two roles that work as a team — because
          everyone deserves support, and everyone has something to give.
        </p>
        <div className="teamwork__cards">
          <div className="teamwork__card">
            <div className="teamwork__card-name">SAM</div>
            <div className="teamwork__card-role">Supporter &amp; Accountability Mate</div>
            <p>
              SAM is your cheerleader. They see your tasks, send encouragement,
              and celebrate your progress — without being able to add to your
              workload.
            </p>
          </div>
          <div className="teamwork__card">
            <div className="teamwork__card-name">STU</div>
            <div className="teamwork__card-role">Supported Team User</div>
            <p>
              STU is the doer. They set their tasks, break them into steps,
              and get gentle support from their SAM — a kinder way to stay
              on track.
            </p>
          </div>
        </div>
        <div className="teamwork__features">
          <Link to="/features" className="teamwork__features-link">What you get together →</Link>
        </div>
      </div>
    </section>
  )
}
