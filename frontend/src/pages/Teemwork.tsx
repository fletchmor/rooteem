

import { useLayoutEffect } from 'react'
import './Teemwork.css'

export default function Teemwork() {
  useLayoutEffect(() => { window.scrollTo(0, 0) }, [])
  return (
    <div className="teemwork-page">
      <button className="teemwork-page__back" onClick={() => window.history.back()}>← Back</button>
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
