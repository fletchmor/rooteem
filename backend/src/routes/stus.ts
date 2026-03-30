import { Router, Request, Response } from 'express'
import prisma from '../lib/prisma'
import { requireAuth } from '../middleware/auth'

const router = Router()
router.use(requireAuth)

// GET /api/stus
router.get('/', async (req: Request, res: Response) => {
  const stus = await prisma.stu.findMany({
    where: { userId: req.userId! },
    orderBy: { createdAt: 'asc' },
  })
  res.json({ stus })
})

// POST /api/stus
router.post('/', async (req: Request, res: Response) => {
  const { name, age } = req.body
  if (!name || age == null) {
    res.status(400).json({ message: 'name and age are required' })
    return
  }
  const stu = await prisma.stu.create({
    data: { userId: req.userId!, name, age: Number(age) },
  })
  res.status(201).json({ stu })
})

// PUT /api/stus/:stuId
router.put('/:stuId', async (req: Request, res: Response) => {
  const stu = await prisma.stu.findFirst({
    where: { id: req.params.stuId, userId: req.userId! },
  })
  if (!stu) { res.status(404).json({ message: 'Stu not found' }); return }

  const { name, age } = req.body
  const updated = await prisma.stu.update({
    where: { id: stu.id },
    data: { name: name ?? stu.name, age: age != null ? Number(age) : stu.age },
  })
  res.json({ stu: updated })
})

// DELETE /api/stus/:stuId
router.delete('/:stuId', async (req: Request, res: Response) => {
  const stu = await prisma.stu.findFirst({
    where: { id: req.params.stuId, userId: req.userId! },
  })
  if (!stu) { res.status(404).json({ message: 'Stu not found' }); return }
  await prisma.stu.delete({ where: { id: stu.id } })
  res.json({ message: 'Stu deleted' })
})

export default router
