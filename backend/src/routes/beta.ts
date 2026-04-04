import { Router, Request, Response } from 'express'
import nodemailer from 'nodemailer'

const router = Router()

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

function createTransport() {
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT) || 587,
    secure: process.env.SMTP_SECURE === 'true',
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  })
}

// POST /api/beta-signup
router.post('/beta-signup', async (req: Request, res: Response) => {
  const { name, email } = req.body

  if (!name?.trim() || !email?.trim()) {
    res.status(400).json({ message: 'Name and email are required.' })
    return
  }

  if (!EMAIL_REGEX.test(email.trim())) {
    res.status(400).json({ message: 'Please enter a valid email address.' })
    return
  }

  try {
    const transporter = createTransport()
    await transporter.sendMail({
      from: process.env.SMTP_FROM || process.env.SMTP_USER,
      to: email.trim(),
      subject: 'Rooteem Beta Program',
      text: 'Thank you for your interest in our Beta User program! We are excited to share our new product with you.',
      html: '<p>Thank you for your interest in our Beta User program! We are excited to share our new product with you.</p>',
    })
    res.json({ success: true })
  } catch (err) {
    console.error('Beta signup email error:', err)
    res.status(500).json({ message: 'Failed to send confirmation email. Please try again.' })
  }
})

export default router
