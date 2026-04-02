import './Principles.css'

const principles = [
  {
    icon: '✓',
    title: 'Clear Progress',
    desc: 'See exactly where you are and what comes next. No guessing, no overwhelm — just one clear step at a time.',
  },
  {
    icon: '✦',
    title: 'No Overprocessing',
    desc: 'We strip away the noise. No dashboards full of metrics you don\'t need — just the information that matters right now.',
  },
  {
    icon: '☁',
    title: 'Mental Relief',
    desc: 'rooteem carries the cognitive load so you don\'t have to. Offload your mental clutter and breathe a little easier.',
  },
  {
    icon: '♡',
    title: 'Emotional Support',
    desc: 'Every interaction is designed to encourage, not judge. rooteem speaks to you the way a good friend would.',
  },
]

export default function Principles() {
  return (
    <section id="principles" className="principles" data-reveal>
      <div className="container">
        <h2>Core Principles</h2>
        <div className="principles__grid">
          {principles.map(p => (
            <div className="principles__card" key={p.title}>
              <div className="principles__icon" aria-hidden="true">{p.icon}</div>
              <h3>{p.title}</h3>
              <p>{p.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
