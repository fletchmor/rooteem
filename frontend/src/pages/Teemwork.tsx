import { Link } from 'react-router-dom'
import './Teemwork.css'

export default function Teemwork() {
  return (
    <div className="teemwork-page">
      <Link to="/" className="teemwork-page__back">← Back</Link>
      <div className="teemwork-page__container">
        <h1>Teemwork</h1>
        <p className="teemwork-page__lead">
          Teemwork is how Sam and Stu tackle the tough stuff — side by side, never alone.
        </p>
        <p className="teemwork-page__body">
          Inside Rooteem, Sam tags specific steps as a "Teem effort" — a gentle signal that
          says <em>I'll be here for this part.</em> It's not about doing it for them. It's about showing up
          together until they're ready to fly solo.
        </p>
      </div>
    </div>
  )
}
