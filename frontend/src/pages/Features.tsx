import { useLayoutEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import './Features.css'

export default function Features() {
  useLayoutEffect(() => { window.scrollTo(0, 0) }, [])
  const navigate = useNavigate()
  return (
    <div className="features-page">
      <button className="features-page__back" onClick={() => window.history.back()}>← Back</button>
      <img
        src="/Rooteem.png"
        alt="Rooteem"
        onClick={() => navigate('/')}
        style={{
          position: 'fixed', top: '1.25rem', right: '1.5rem',
          height: 36, width: 'auto', cursor: 'pointer',
          mixBlendMode: 'multiply', zIndex: 100,
        }}
      />
      <div className="features-page__container">
        <h2 className="features-page__heading">Teemwork</h2>

        <p className="features-page__body">
          Sam builds the structure. Stu brings the effort.
        </p>
        <p className="features-page__body">
          Teemwork is the space where they meet — where routines become rhythms, where hard things become manageable things, and where "I can't do this alone" becomes "I don't have to."
        </p>
        <p className="features-page__body">
          Sam and Stu are partners. With each completed task, they both move closer to what they want: <strong>a daily routine that feels manageable, rewarding, and full of possibility.</strong>
        </p>
        <div className="features-page__duo">
          <div className="features-page__character">
            <img src="/sam.png" alt="Sam" className="features-page__character-img" />
            <p className="features-page__meet-name">
              <strong>Meet Sam.</strong>{' '}Sam is the parent, guardian, caretaker, guide, coach, and cheerleader who helps Stu organize
              life's moving parts. Sam sets up tasks, calendars, and routines, making sure everything is clear and achievable.
            </p>
          </div>
          <div className="features-page__character">
            <img src="/stu.png" alt="Stu" className="features-page__character-img" />
            <p className="features-page__meet-name">
              <strong>Meet Stu.</strong>{' '}Stu is bright, curious, and capable, but sometimes the day feels like too much. Stu loses
              focus, tasks pile up, and it becomes hard to know where to start. Rooteem breaks it all down into small
              steps so that each one Stu completes builds real momentum.
            </p>
          </div>
        </div>
        <div className="features-page__closing">
          <p><strong>Sam sets the pace.</strong> No judgment, just a plan. When building Stu's routine, Sam designates tasks that may need a Teem Effort and which ones Stu can tackle Flying Solo.</p>
          <p><strong>Stu sees the support.</strong> On Stu's side, Teem Effort appears as a warm visual cue, a small reminder that someone's got their back on this one.</p>
          <p><strong>The balance shifts naturally.</strong> What starts as a Teem Effort today can become Flying Solo tomorrow. Sam adjusts the tags as Stu builds confidence, and Rooteem tracks the progress quietly in the background.</p>
        </div>
      </div>
    </div>
  )
}
