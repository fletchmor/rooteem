import './Hardware.css'

const items = [
  {
    title: 'Distraction-Free',
    desc: 'No social feeds, no notifications from other apps. Just your tasks and your support system.',
  },
  {
    title: 'Simple, Intentional UI',
    desc: 'Designed for clarity, not complexity. Every screen has one purpose and nothing more.',
  },
  {
    title: 'Task Hierarchy Built In',
    desc: 'Break big goals into projects, projects into tasks, and tasks into small steps — all in one view.',
  },
  {
    title: 'Built for Success, Not Speed',
    desc: 'Rooteem doesn\'t rush you. It cares about whether you finish feeling good, not whether you finish fast.',
  },
]

export default function Hardware() {
  return (
    <section id="hardware" className="hardware" data-reveal>
      <div className="container">
        <div className="hardware__heading-row">
          <h2>The Hardware</h2>
          <span className="hardware__badge">In Development</span>
        </div>
        <p className="hardware__subtitle">
          A dedicated device designed around focus, simplicity, and calm.
        </p>
        <div className="hardware__timeline">
          {items.map(item => (
            <div className="hardware__item" key={item.title}>
              <h3>{item.title}</h3>
              <p>{item.desc}</p>
            </div>
          ))}
        </div>
        <p className="hardware__footnote">
          After Sam sets up Stu's routine, we'll give Sam a sample of Stu's experience.
        </p>
      </div>
    </section>
  )
}
