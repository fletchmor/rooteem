import { useLayoutEffect } from 'react'
import './Features.css'

export default function Features() {
  useLayoutEffect(() => { window.scrollTo(0, 0) }, [])
  return (
    <div className="features-page">
      <button className="features-page__back" onClick={() => window.history.back()}>← Back</button>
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
            <p className="features-page__meet-name">Meet Sam. Sam is Stu's support — the parent, guardian, caretaker — who helps Stu organize life's moving parts. Sam isn't just a manager — they're a guide, coach, and cheerleader.</p>
            <p className="features-page__character-body">
              Sam sets up tasks, calendars, and routines, making sure everything is clear and achievable,
              knowing that support and structure are essential for building confidence and momentum.
            </p>
          </div>
          <div className="features-page__character">
            <img src="/stu.png" alt="Stu" className="features-page__character-img" />
            <p className="features-page__meet-name">Meet Stu. Stu is bright, curious, and capable.</p>
            <p className="features-page__character-body">
              When it comes to managing daily tasks and routines, things can get overwhelming. Whether
              it's getting ready in the morning, keeping track of school assignments, or remembering chores, Stu
              often struggles with focus, time management, and knowing where to start. Sometimes tasks feel too
              big, and distractions get in the way. Stu wants to succeed, but without the right structure, it can feel
              frustrating and discouraging. Success builds confidence and joy in daily life.
            </p>
          </div>
        </div>
        <div className="features-page__closing">
          <p><strong>Sam sets the pace. No judgement, just a plan. When building Stu's routine, Sam designates tasks that may need a Teem effort and which ones Stu can tackle Flying solo.</strong></p>
          <p><strong>Stu sees the support. On Stu's side, Teem effort appears as a warm visual cue — a small reminder that someone's got their back on this one.</strong></p>
          <p><strong>The balance to independence shifts naturally. What starts as a Teem effort today can become Flying solo tomorrow. Sam adjusts the tags as Stu builds confidence, and Rooteem tracks the progress quietly in the background. One day they're suddenly doing it on their own.</strong></p>
        </div>
      </div>
    </div>
  )
}
