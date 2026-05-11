import { useLayoutEffect } from 'react'
import './About.css'

const team = [
  {
    name: 'Sadhana Akella Mishra',
    role: 'Founder',
    bio: 'Financial services executive with over 20 years of experience in a variety of C-Suite roles, managing institutional and regulatory risk across areas including Legal, Audit, Compliance, Information and IT Security. She brings years of experience working with a multitude of startup organizations as an early-stage employee and advisor.',
    photo: '/sadh-photo.jpg',
  },
  {
    name: 'Fletcher Morris',
    role: 'Software Engineer',
    bio: 'Fletcher is a software engineer with experience across both front-end and back-end development, focused on building scalable, reliable systems. He applies strong system design principles to create software that is efficient, maintainable, and built to last.',
    photo: '/fletcher-photo.PNG',
  },
  {
    name: 'Karthik Rajeev',
    role: 'Digital Product Designer',
    bio: 'Karthik is focused on creating simple, intuitive experiences that help people get started and keep going. He enjoys turning complex ideas into clear, calm products that reduce friction and support everyday momentum.',
    photo: '/karthik.png',
  },
  {
    name: 'Shruthi Krishnaraj',
    role: 'Visual Communication Designer',
    bio: 'Shruthi is a Visual Communication Design student focused on graphic design, branding, and visual storytelling.',
    photo: '/shruthi.jpg',
  },
]

export default function About() {
  useLayoutEffect(() => { window.scrollTo(0, 0) }, [])
  return (
    <div className="about-page">
      <button className="about-page__back" onClick={() => window.history.back()}>← Back</button>
      <div className="about-page__container">
        <h1>About Us</h1>
        <p className="about-page__intro">
          Rooteem was built by people who believe the right kind of support changes everything.
        </p>
        <div className="about-page__grid">
          {team.map(member => (
            <div className="about-page__card" key={member.name}>
              <div className="about-page__photo-wrap">
                {member.photo
                  ? <img src={member.photo} alt={member.name} className="about-page__photo" />
                  : <div className="about-page__photo-placeholder" aria-hidden="true" />
                }
              </div>
              <div className="about-page__info">
                <h2>{member.name}</h2>
                {member.role && <span className="about-page__role">{member.role}</span>}
                {member.bio && <p>{member.bio}</p>}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
