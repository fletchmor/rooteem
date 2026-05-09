import { Router, Request, Response } from 'express'
import prisma from '../lib/prisma'
import { requireAuth } from '../middleware/auth'

const router = Router()
router.use(requireAuth)

const VALID_DAYS = ['Mon','Tue','Wed','Thu','Fri','Sat','Sun']
const VALID_BLOCKS = ['morning','midday','evening','night']

async function getStu(stuId: string, userId: string) {
  return prisma.stu.findFirst({ where: { id: stuId, userId } })
}

// GET /api/stus/:stuId/tasks
router.get('/stus/:stuId/tasks', async (req: Request, res: Response) => {
  const stu = await getStu(req.params.stuId, req.userId!)
  if (!stu) { res.status(404).json({ message: 'Stu not found' }); return }

  const where: any = { stuId: stu.id }
  if (req.query.day) where.day = req.query.day
  if (req.query.block) where.block = req.query.block
  if (req.query.weekStart) where.weekStart = req.query.weekStart

  const tasks = await prisma.task.findMany({
    where,
    orderBy: [{ day: 'asc' }, { block: 'asc' }, { order: 'asc' }],
  })
  res.json({ tasks })
})

// POST /api/stus/:stuId/tasks
router.post('/stus/:stuId/tasks', async (req: Request, res: Response) => {
  const stu = await getStu(req.params.stuId, req.userId!)
  if (!stu) { res.status(404).json({ message: 'Stu not found' }); return }

  const { day, block, weekStart, name, startTime, allTeem, order, subtasks } = req.body
  if (!day || !block || !weekStart || !name) {
    res.status(400).json({ message: 'day, block, weekStart, and name are required' })
    return
  }
  if (!VALID_DAYS.includes(day) || !VALID_BLOCKS.includes(block)) {
    res.status(400).json({ message: 'invalid day or block' })
    return
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(weekStart)) {
    res.status(400).json({ message: 'weekStart must be YYYY-MM-DD' })
    return
  }

  const task = await prisma.task.create({
    data: {
      stuId: stu.id,
      day,
      block,
      weekStart,
      name,
      startTime: startTime ?? null,
      allTeem: allTeem ?? false,
      order: order ?? 0,
      subtasks: subtasks ?? [],
    },
  })
  res.status(201).json({ task })
})

// PUT /api/tasks/:taskId
router.put('/tasks/:taskId', async (req: Request, res: Response) => {
  const task = await prisma.task.findFirst({
    where: { id: req.params.taskId },
    include: { stu: true },
  })
  if (!task || task.stu.userId !== req.userId!) {
    res.status(404).json({ message: 'Task not found' }); return
  }

  const { name, startTime, allTeem, order, subtasks, day, block, weekStart } = req.body

  if (day !== undefined && !VALID_DAYS.includes(day)) {
    res.status(400).json({ message: 'invalid day' }); return
  }
  if (block !== undefined && !VALID_BLOCKS.includes(block)) {
    res.status(400).json({ message: 'invalid block' }); return
  }
  if (weekStart !== undefined && !/^\d{4}-\d{2}-\d{2}$/.test(weekStart)) {
    res.status(400).json({ message: 'weekStart must be YYYY-MM-DD' }); return
  }

  const updated = await prisma.task.update({
    where: { id: task.id },
    data: {
      name: name ?? task.name,
      startTime: startTime !== undefined ? (startTime || null) : task.startTime,
      allTeem: allTeem ?? task.allTeem,
      order: order ?? task.order,
      subtasks: subtasks ?? task.subtasks,
      day: day ?? task.day,
      block: block ?? task.block,
      weekStart: weekStart ?? task.weekStart,
    },
  })
  res.json({ task: updated })
})

// DELETE /api/tasks/:taskId
router.delete('/tasks/:taskId', async (req: Request, res: Response) => {
  const task = await prisma.task.findFirst({
    where: { id: req.params.taskId },
    include: { stu: true },
  })
  if (!task || task.stu.userId !== req.userId!) {
    res.status(404).json({ message: 'Task not found' }); return
  }
  await prisma.task.delete({ where: { id: task.id } })
  res.json({ message: 'Task deleted' })
})

export default router
