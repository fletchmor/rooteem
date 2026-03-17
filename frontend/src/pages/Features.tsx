import { Link } from 'react-router-dom'
import './Features.css'

const features = [
  'Task breakdown into steps',
  'Real-time progress tracking',
  'Kindness-first check-ins',
  'Gentle nudges, not nagging',
  'Shared accountability',
  'Celebration of wins',
]

export default function Features() {
  return (
    <div className="features-page">
      <div className="features-page__container">
        <Link to="/" className="features-page__back">← Back</Link>
        <h1>What you get together</h1>
        <ul className="features-page__list">
          {features.map(f => (
            <li key={f}>{f}</li>
          ))}
        </ul>
      </div>
    </div>
  )
}
