import { Router, Request, Response } from 'express'
import prisma from '../lib/prisma'
import { generateSecret, buildToken, hashSecret } from '../lib/deviceToken'

const router = Router()

// POST /api/devices/pair  { code }
router.post('/pair', async (req: Request, res: Response) => {
  const { code } = req.body
  if (!code || !/^\d{6}$/.test(String(code))) {
    res.status(400).json({ message: 'A 6-digit code is required' })
    return
  }

  const pairing = await prisma.pairingCode.findFirst({
    where: { code: String(code), usedAt: null, expiresAt: { gt: new Date() } },
    orderBy: { createdAt: 'desc' },
  })
  if (!pairing) { res.status(400).json({ message: 'Invalid or expired code' }); return }

  const stu = await prisma.stu.findUnique({ where: { id: pairing.stuId } })
  if (!stu) { res.status(400).json({ message: 'Invalid or expired code' }); return }

  const secret = generateSecret()
  const device = await prisma.device.create({
    data: { stuId: stu.id, tokenHash: await hashSecret(secret) },
  })
  await prisma.pairingCode.update({ where: { id: pairing.id }, data: { usedAt: new Date() } })

  res.status(201).json({
    deviceToken: buildToken(device.id, secret),
    stu: { id: stu.id, name: stu.name },
  })
})

export default router
