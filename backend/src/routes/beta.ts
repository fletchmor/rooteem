import { Router, Request, Response } from 'express'
import nodemailer from 'nodemailer'
import rateLimit from 'express-rate-limit'
import prisma from '../lib/prisma'

const router = Router()

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

const betaLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Too many signups from this IP, please try again later.' },
})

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
router.post('/beta-signup', betaLimiter, async (req: Request, res: Response) => {
  const { name, email } = req.body

  if (!name?.trim() || !email?.trim()) {
    res.status(400).json({ message: 'Name and email are required.' })
    return
  }

  if (name.trim().length > 100 || email.trim().length > 254) {
    res.status(400).json({ message: 'Name or email is too long.' })
    return
  }

  if (!EMAIL_REGEX.test(email.trim())) {
    res.status(400).json({ message: 'Please enter a valid email address.' })
    return
  }

  try {
    const existing = await prisma.betaSignup.findUnique({ where: { email: email.trim() } })
    if (existing) {
      res.status(409).json({ message: 'That email is already signed up!' })
      return
    }

    await prisma.betaSignup.create({ data: { name: name.trim(), email: email.trim() } })

    res.json({ success: true })

    try {
      const transporter = createTransport()
      await transporter.sendMail({
        from: process.env.SMTP_FROM || process.env.SMTP_USER,
        to: email.trim(),
        subject: 'Rooteem Beta Program',
        text: 'Thank you for your interest in our Beta User program! We are excited to share our new product with you.',
        html: '<p>Thank you for your interest in our Beta User program! We are excited to share our new product with you.</p>',
      })
    } catch (emailErr) {
      console.error('Beta signup email failed (user was saved):', emailErr)
    }
  } catch (err) {
    console.error('Beta signup error:', err)
    res.status(500).json({ message: 'Failed to sign up. Please try again.' })
  }
})

export default router
