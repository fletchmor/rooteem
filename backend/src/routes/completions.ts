import { Router, Request, Response } from 'express'
import prisma from '../lib/prisma'
import { requireAuth } from '../middleware/auth'

const router = Router()
router.use(requireAuth)

async function getStu(stuId: string, userId: string) {
  return prisma.stu.findFirst({ where: { id: stuId, userId } })
}

// GET /api/stus/:stuId/completions?date=YYYY-MM-DD
router.get('/stus/:stuId/completions', async (req: Request, res: Response) => {
  const stu = await getStu(req.params.stuId, req.userId!)
  if (!stu) { res.status(404).json({ message: 'Stu not found' }); return }

  const where: any = { stuId: stu.id }
  if (req.query.date) where.date = req.query.date

  const completions = await prisma.taskCompletion.findMany({ where })
  res.json({ completions })
})

// POST /api/stus/:stuId/completions  { taskId, date }
router.post('/stus/:stuId/completions', async (req: Request, res: Response) => {
  const stu = await getStu(req.params.stuId, req.userId!)
  if (!stu) { res.status(404).json({ message: 'Stu not found' }); return }

  const { taskId, date } = req.body
  if (!taskId || !date) {
    res.status(400).json({ message: 'taskId and date are required' }); return
  }

  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    res.status(400).json({ message: 'date must be YYYY-MM-DD' }); return
  }

  const task = await prisma.task.findFirst({ where: { id: taskId, stuId: stu.id } })
  if (!task) {
    res.status(404).json({ message: 'Task not found' }); return
  }

  const completion = await prisma.taskCompletion.upsert({
    where: { taskId_date: { taskId, date } },
    update: { completedAt: new Date() },
    create: { taskId, stuId: stu.id, date },
  })
  res.status(201).json({ completion })
})

// DELETE /api/completions/:completionId
router.delete('/completions/:completionId', async (req: Request, res: Response) => {
  const completion = await prisma.taskCompletion.findFirst({
    where: { id: req.params.completionId },
    include: { stu: true },
  })
  if (!completion || completion.stu.userId !== req.userId!) {
    res.status(404).json({ message: 'Completion not found' }); return
  }
  await prisma.taskCompletion.delete({ where: { id: completion.id } })
  res.json({ message: 'Completion removed' })
})

export default router
