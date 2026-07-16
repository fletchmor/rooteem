import { Request, Response, NextFunction } from 'express'
import prisma from '../lib/prisma'
import { parseToken, verifySecret } from '../lib/deviceToken'

export interface DeviceRequest extends Request {
  deviceStuId?: string
  deviceId?: string
}

export async function requireDevice(req: DeviceRequest, res: Response, next: NextFunction) {
  const header = req.headers.authorization
  if (!header?.startsWith('Bearer ')) {
    res.status(401).json({ message: 'Unauthorized' })
    return
  }

  const parsed = parseToken(header.slice(7))
  if (!parsed) { res.status(401).json({ message: 'Invalid token' }); return }

  try {
    const device = await prisma.device.findUnique({ where: { id: parsed.deviceId } })
    if (!device) { res.status(401).json({ message: 'Invalid token' }); return }

    const ok = await verifySecret(parsed.secret, device.tokenHash)
    if (!ok) { res.status(401).json({ message: 'Invalid token' }); return }

    await prisma.device.update({ where: { id: device.id }, data: { lastSeenAt: new Date() } })
    req.deviceStuId = device.stuId
    req.deviceId = device.id
    next()
  } catch (err) {
    console.error('Device auth error:', err)
    res.status(500).json({ message: 'Something went wrong' })
  }
}
