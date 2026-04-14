import { useLayoutEffect } from 'react'
import './KLM.css'

export default function KLM() {
  useLayoutEffect(() => { window.scrollTo(0, 0) }, [])
  return (
    <div className="klm-page">
      <button className="klm-page__back" onClick={() => window.history.back()}>← Back</button>
      <div className="klm-page__container">
        <p className="klm-page__eyebrow">proprietary technology</p>
        <h1 className="klm-page__title">The Kindness Language Model</h1>
        <p className="klm-page__body">
          Every word Rooteem speaks is shaped by our proprietary Kindness Language Model.
          A system designed to communicate with warmth, empathy, and understanding.
          It doesn't push you. It doesn't guilt you. It meets you where you are, every single time.
        </p>
        <img src="/word-path.png" alt="Kindness Language Model" className="klm-page__image" />
      </div>
    </div>
  )
}
