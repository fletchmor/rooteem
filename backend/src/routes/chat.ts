
import { Router, Response } from 'express'
import Anthropic from '@anthropic-ai/sdk'
import rateLimit from 'express-rate-limit'
import { buildSystemPrompt } from '../lib/system_prompt'
import { requireAuth, AuthRequest } from '../middleware/auth'

const router = Router()
const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })
const systemPrompt = buildSystemPrompt()

const tipLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many requests, please slow down.' },
})

// POST /api/saia/tip
// Body: { stuName: string, blocks: { label: string, tasks: { name: string, subtasks: { n: string, m: number, d: string }[] }[] }[] }
// Streams back SSE with a single scheduling tip
router.post('/saia/tip', requireAuth, tipLimiter, async (req: AuthRequest, res: Response) => {
  const { stuName, blocks } = req.body

  if (!stuName || typeof stuName !== 'string' || !Array.isArray(blocks)) {
    res.status(400).json({ error: 'stuName and blocks are required' })
    return
  }

  if (stuName.length > 100 || blocks.length > 10) {
    res.status(400).json({ error: 'Input too large' })
    return
  }

  const routineSummary = blocks.map((block: any) => {
    const taskList = block.tasks.map((t: any) => {
      const subtasks = t.subtasks.map((s: any) => `${s.n} (${s.m}min, ${s.d})`).join(', ')
      return `    - ${t.name}: ${subtasks}`
    }).join('\n')
    return `${block.label} (${block.time}):\n${taskList}`
  }).join('\n\n')

  const userMessage = `Here is ${stuName}'s current daily routine:\n\n${routineSummary}\n\nGive Sam one specific scheduling tip based on this routine.`

  res.setHeader('Content-Type', 'text/event-stream')
  res.setHeader('Cache-Control', 'no-cache')
  res.setHeader('Connection', 'keep-alive')

  try {
    const stream = client.messages.stream({
      model: 'claude-sonnet-4-6',
      max_tokens: 80,
      system: systemPrompt,
      messages: [{ role: 'user', content: userMessage }],
    })

    for await (const event of stream) {
      if (
        event.type === 'content_block_delta' &&
        event.delta.type === 'text_delta'
      ) {
        res.write(`data: ${JSON.stringify({ text: event.delta.text })}\n\n`)
      }
    }

    res.write('data: [DONE]\n\n')
  } catch (err: any) {
    console.error('Saia tip error:', err.message)
    res.write(`data: ${JSON.stringify({ error: 'Failed to generate tip.' })}\n\n`)
  } finally {
    res.end()
  }
})

export default router
