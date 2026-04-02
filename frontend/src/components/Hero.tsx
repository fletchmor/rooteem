import './Hero.css'

export default function Hero() {
  return (
    <section className="hero">
      <div className="hero__content">
        <p className="hero__tagline">You're never alone in your routine</p>
        <h1>A kinder way to get things done</h1>
        <p className="hero__intro">
          rooteem pairs you with a supportive companion that breaks overwhelming
          tasks into small, winnable moments — so you feel capable, not crushed.
        </p>
        <a href="#beta" className="hero__cta">Join the Beta</a>
      </div>
    </section>
  )
}
