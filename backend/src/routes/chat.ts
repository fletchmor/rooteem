
import { Router, Request, Response } from 'express'
import Anthropic from '@anthropic-ai/sdk'
import { buildSystemPrompt } from '../lib/system_prompt'

const router = Router()
const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })
const systemPrompt = buildSystemPrompt()

// POST /api/saia/tip
// Body: { stuName: string, blocks: { label: string, tasks: { name: string, subtasks: { n: string, m: number, d: string }[] }[] }[] }
// Streams back SSE with a single scheduling tip
router.post('/saia/tip', async (req: Request, res: Response) => {
  const { stuName, blocks } = req.body

  if (!stuName || !Array.isArray(blocks)) {
    res.status(400).json({ error: 'stuName and blocks are required' })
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

  console.log('Saia tip: key present?', !!process.env.ANTHROPIC_API_KEY)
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
      console.log('Saia stream event:', event.type)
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
    res.write(`data: ${JSON.stringify({ error: err.message })}\n\n`)
  } finally {
    res.end()
  }
})

export default router
