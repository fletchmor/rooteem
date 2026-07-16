import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import authRouter from './routes/auth'
import chatRouter from './routes/chat'
import stusRouter from './routes/stus'
import tasksRouter from './routes/tasks'
import completionsRouter from './routes/completions'
import betaRouter from './routes/beta'
import devicesRouter from './routes/devices'
import deviceRouter from './routes/device'

if (!process.env.JWT_SECRET) throw new Error('JWT_SECRET env var is required')

const app = express()
const PORT = process.env.PORT || 3001

const allowedOrigins = [
  'http://localhost:3000',
  process.env.FRONTEND_URL,
].filter((o): o is string => Boolean(o))

app.use(helmet())
app.use(cors({ origin: allowedOrigins, credentials: true }))
app.use(express.json({ limit: '64kb' }))

app.use('/api/auth', authRouter)
app.use('/api', betaRouter)
app.use('/api', chatRouter)
app.use('/api/stus', stusRouter)
// Device routers must be mounted before the catch-all '/api' routers below,
// whose router-level requireAuth would otherwise intercept every /api/* path.
app.use('/api/devices', devicesRouter)
app.use('/api/device', deviceRouter)
app.use('/api', tasksRouter)
app.use('/api', completionsRouter)

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok' })
})

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`)
})
