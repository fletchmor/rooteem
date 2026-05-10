import { Link } from 'react-router-dom'
import './KindnessModel.css'

export default function KindnessModel() {
  return (
    <section id="kindnessmodel" className="kindness" data-reveal>
      <div className="container kindness__content">
        <p className="kindness__label">Proprietary Technology</p>
        <h2>The Kindness Language Model</h2>
        <p>
          Every word Rooteem speaks is shaped by our proprietary Kindness Language
          Model — a system designed to communicate with warmth, empathy, and
          understanding. It doesn't push you. It doesn't guilt you. It meets
          you where you are, every single time.
        </p>
        <Link to="/klm" className="kindness__link">Learn more about KLM →</Link>
      </div>
    </section>
  )
}
