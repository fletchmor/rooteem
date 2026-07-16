import { Router, Response } from 'express'
import prisma from '../lib/prisma'
import { requireDevice, DeviceRequest } from '../middleware/deviceAuth'

const router = Router()
router.use(requireDevice)

// GET /api/device/me
router.get('/me', async (req: DeviceRequest, res: Response) => {
  const stu = await prisma.stu.findUnique({
    where: { id: req.deviceStuId! },
    select: { id: true, name: true },
  })
  if (!stu) { res.status(404).json({ message: 'Stu not found' }); return }
  res.json({ stu })
})

// GET /api/device/tasks?weekStart=YYYY-MM-DD
router.get('/tasks', async (req: DeviceRequest, res: Response) => {
  const where: any = { stuId: req.deviceStuId! }
  if (req.query.weekStart) where.weekStart = String(req.query.weekStart)
  const tasks = await prisma.task.findMany({
    where,
    orderBy: [{ day: 'asc' }, { block: 'asc' }, { order: 'asc' }],
  })
  res.json({ tasks })
})

// GET /api/device/completions?date=YYYY-MM-DD
router.get('/completions', async (req: DeviceRequest, res: Response) => {
  const where: any = { stuId: req.deviceStuId! }
  if (req.query.date) where.date = String(req.query.date)
  const completions = await prisma.taskCompletion.findMany({ where })
  res.json({ completions })
})

// POST /api/device/completions  { taskId, date }
router.post('/completions', async (req: DeviceRequest, res: Response) => {
  const { taskId, date } = req.body
  if (!taskId || !date) { res.status(400).json({ message: 'taskId and date are required' }); return }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(date))) {
    res.status(400).json({ message: 'date must be YYYY-MM-DD' }); return
  }
  const task = await prisma.task.findFirst({ where: { id: String(taskId), stuId: req.deviceStuId! } })
  if (!task) { res.status(404).json({ message: 'Task not found' }); return }

  const completion = await prisma.taskCompletion.upsert({
    where: { taskId_date: { taskId: String(taskId), date: String(date) } },
    update: { completedAt: new Date() },
    create: { taskId: String(taskId), stuId: req.deviceStuId!, date: String(date) },
  })
  res.status(201).json({ completion })
})

// DELETE /api/device/completions  { taskId, date }
router.delete('/completions', async (req: DeviceRequest, res: Response) => {
  const { taskId, date } = req.body
  if (!taskId || !date) { res.status(400).json({ message: 'taskId and date are required' }); return }
  const task = await prisma.task.findFirst({ where: { id: String(taskId), stuId: req.deviceStuId! } })
  if (!task) { res.status(404).json({ message: 'Task not found' }); return }

  await prisma.taskCompletion.deleteMany({
    where: { taskId: String(taskId), date: String(date), stuId: req.deviceStuId! },
  })
  res.json({ message: 'Completion removed' })
})

export default router
