# Stus & Routines Database Migration Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Move Stus and their weekly routines from frontend localStorage into the Neon/Postgres database, exposing a REST API consumed by the SAM web app and (later) the Pi device.

**Architecture:** Prisma schema gets three new models (Stu, Task, TaskCompletion). The backend gets three new route files (stus, tasks, completions). The frontend RoutinesContext is rewritten to fetch/mutate via API instead of localStorage, keeping the same context shape so no other components need to change.

**Tech Stack:** Prisma 5 + PostgreSQL (Neon), Express, TypeScript (backend), React + fetch (frontend)

---

## File Map

**Create:**
- `backend/prisma/schema.prisma` — updated with Stu, Task, TaskCompletion models
- `backend/src/routes/stus.ts` — CRUD for Stus
- `backend/src/routes/tasks.ts` — CRUD for Tasks
- `backend/src/routes/completions.ts` — CRUD for TaskCompletions
- `frontend/src/sam/api.ts` — thin fetch wrapper with auth token

**Modify:**
- `backend/src/index.ts` — register new routers
- `frontend/src/sam/RoutinesContext.jsx` — replace localStorage with API calls
- `frontend/src/sam/StuSelector.jsx` — render Stus from API, add create Stu flow

---

## Task 1: Update Prisma Schema

**Files:**
- Modify: `backend/prisma/schema.prisma`

- [ ] Replace the contents of `backend/prisma/schema.prisma` with:

```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

model User {
  id        String   @id @default(cuid())
  email     String   @unique
  password  String
  name      String?
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
  stus      Stu[]
}

model Stu {
  id          String           @id @default(cuid())
  userId      String
  user        User             @relation(fields: [userId], references: [id], onDelete: Cascade)
  name        String
  age         Int
  createdAt   DateTime         @default(now())
  updatedAt   DateTime         @updatedAt
  tasks       Task[]
  completions TaskCompletion[]
}

model Task {
  id          String           @id @default(cuid())
  stuId       String
  stu         Stu              @relation(fields: [stuId], references: [id], onDelete: Cascade)
  day         String           // "Mon" | "Tue" | "Wed" | "Thu" | "Fri" | "Sat" | "Sun"
  block       String           // "morning" | "midday" | "evening" | "night"
  name        String
  allTeem     Boolean          @default(false)
  order       Int              @default(0)
  subtasks    Json             // [{n: string, m: number, d: "solo"|"teem"}]
  createdAt   DateTime         @default(now())
  updatedAt   DateTime         @updatedAt
  completions TaskCompletion[]
}

model TaskCompletion {
  id          String   @id @default(cuid())
  taskId      String
  task        Task     @relation(fields: [taskId], references: [id], onDelete: Cascade)
  stuId       String
  stu         Stu      @relation(fields: [stuId], references: [id], onDelete: Cascade)
  date        String   // "YYYY-MM-DD"
  completedAt DateTime @default(now())

  @@unique([taskId, date])
}
```

- [ ] Run migration:

```bash
cd /Users/fletcher/rooteem/backend
npx prisma migrate dev --name add-stus-tasks-completions
```

Expected: Migration created and applied, Prisma client regenerated.

- [ ] Commit:

```bash
git add backend/prisma/schema.prisma backend/prisma/migrations/
git commit -m "feat: add Stu, Task, TaskCompletion models to schema"
```

---

## Task 2: Stus Routes

**Files:**
- Create: `backend/src/routes/stus.ts`
- Modify: `backend/src/index.ts`

- [ ] Create `backend/src/routes/stus.ts`:

```typescript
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
```

- [ ] Check that `requireAuth` sets `req.userId`. Open `backend/src/middleware/auth.ts` and verify it sets `req.userId`. If the Request type doesn't have `userId`, add a declaration file `backend/src/types/express.d.ts`:

```typescript
declare namespace Express {
  interface Request {
    userId?: string
  }
}
```

- [ ] Register the router in `backend/src/index.ts`:

```typescript
import stusRouter from './routes/stus'
// add after existing router registrations:
app.use('/api/stus', stusRouter)
```

- [ ] Start the server and smoke test:

```bash
cd /Users/fletcher/rooteem/backend && npm run dev
# In another terminal:
TOKEN=$(curl -s -X POST http://localhost:3001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@rooteem.com","password":"rooteemdev123"}' | jq -r '.token')
curl -s http://localhost:3001/api/stus -H "Authorization: Bearer $TOKEN" | jq
```

Expected: `{ "stus": [] }`

- [ ] Commit:

```bash
git add backend/src/routes/stus.ts backend/src/index.ts backend/src/types/
git commit -m "feat: add /api/stus CRUD routes"
```

---

## Task 3: Tasks Routes

**Files:**
- Create: `backend/src/routes/tasks.ts`
- Modify: `backend/src/index.ts`

- [ ] Create `backend/src/routes/tasks.ts`:

```typescript
import { Router, Request, Response } from 'express'
import prisma from '../lib/prisma'
import { requireAuth } from '../middleware/auth'

const router = Router()
router.use(requireAuth)

const VALID_DAYS = ['Mon','Tue','Wed','Thu','Fri','Sat','Sun']
const VALID_BLOCKS = ['morning','midday','evening','night']

// Verify Stu belongs to the requesting user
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

  const { day, block, name, allTeem, order, subtasks } = req.body
  if (!day || !block || !name) {
    res.status(400).json({ message: 'day, block, and name are required' })
    return
  }
  if (!VALID_DAYS.includes(day) || !VALID_BLOCKS.includes(block)) {
    res.status(400).json({ message: 'invalid day or block' })
    return
  }

  const task = await prisma.task.create({
    data: {
      stuId: stu.id,
      day,
      block,
      name,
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

  const { name, allTeem, order, subtasks, day, block } = req.body
  const updated = await prisma.task.update({
    where: { id: task.id },
    data: {
      name: name ?? task.name,
      allTeem: allTeem ?? task.allTeem,
      order: order ?? task.order,
      subtasks: subtasks ?? task.subtasks,
      day: day ?? task.day,
      block: block ?? task.block,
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
```

- [ ] Register in `backend/src/index.ts` — add after the stus router:

```typescript
import tasksRouter from './routes/tasks'
app.use('/api', tasksRouter)
```

- [ ] Smoke test (create a stu first, then a task):

```bash
STU=$(curl -s -X POST http://localhost:3001/api/stus \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"name":"Maya","age":8}' | jq -r '.stu.id')

curl -s -X POST http://localhost:3001/api/stus/$STU/tasks \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"day":"Mon","block":"morning","name":"Wake up","allTeem":false,"order":0,"subtasks":[{"n":"Get out of bed","m":2,"d":"solo"}]}' | jq
```

Expected: Task object with an `id`.

- [ ] Commit:

```bash
git add backend/src/routes/tasks.ts backend/src/index.ts
git commit -m "feat: add /api/stus/:stuId/tasks and /api/tasks/:taskId routes"
```

---

## Task 4: Completions Routes

**Files:**
- Create: `backend/src/routes/completions.ts`
- Modify: `backend/src/index.ts`

- [ ] Create `backend/src/routes/completions.ts`:

```typescript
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
```

- [ ] Register in `backend/src/index.ts`:

```typescript
import completionsRouter from './routes/completions'
app.use('/api', completionsRouter)
```

- [ ] Commit:

```bash
git add backend/src/routes/completions.ts backend/src/index.ts
git commit -m "feat: add completions routes"
```

---

## Task 5: Frontend API Helper

**Files:**
- Create: `frontend/src/sam/api.ts`

- [ ] Create `frontend/src/sam/api.ts`:

```typescript
const BASE = import.meta.env.VITE_API_URL ?? 'http://localhost:3001'

function getToken(): string | null {
  return localStorage.getItem('rooteem_token')
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getToken()
  const res = await fetch(`${BASE}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  })
  if (!res.ok) {
    const body = await res.json().catch(() => ({}))
    throw new Error(body.message ?? `Request failed: ${res.status}`)
  }
  return res.json()
}

export const api = {
  // Auth
  login: (email: string, password: string) =>
    request<{ token: string; user: { id: string; email: string; name: string } }>(
      '/api/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) }
    ),

  // Stus
  getStus: () => request<{ stus: Stu[] }>('/api/stus'),
  createStu: (name: string, age: number) =>
    request<{ stu: Stu }>('/api/stus', { method: 'POST', body: JSON.stringify({ name, age }) }),
  updateStu: (stuId: string, data: Partial<{ name: string; age: number }>) =>
    request<{ stu: Stu }>(`/api/stus/${stuId}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteStu: (stuId: string) =>
    request<{ message: string }>(`/api/stus/${stuId}`, { method: 'DELETE' }),

  // Tasks
  getTasks: (stuId: string, params?: { day?: string; block?: string }) => {
    const qs = params ? '?' + new URLSearchParams(params as any).toString() : ''
    return request<{ tasks: Task[] }>(`/api/stus/${stuId}/tasks${qs}`)
  },
  createTask: (stuId: string, data: Omit<Task, 'id' | 'stuId' | 'createdAt' | 'updatedAt'>) =>
    request<{ task: Task }>(`/api/stus/${stuId}/tasks`, { method: 'POST', body: JSON.stringify(data) }),
  updateTask: (taskId: string, data: Partial<Task>) =>
    request<{ task: Task }>(`/api/tasks/${taskId}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteTask: (taskId: string) =>
    request<{ message: string }>(`/api/tasks/${taskId}`, { method: 'DELETE' }),

  // Completions
  getCompletions: (stuId: string, date: string) =>
    request<{ completions: TaskCompletion[] }>(`/api/stus/${stuId}/completions?date=${date}`),
  completeTask: (stuId: string, taskId: string, date: string) =>
    request<{ completion: TaskCompletion }>(`/api/stus/${stuId}/completions`, {
      method: 'POST', body: JSON.stringify({ taskId, date }),
    }),
  uncompleteTask: (completionId: string) =>
    request<{ message: string }>(`/api/completions/${completionId}`, { method: 'DELETE' }),
}

// Types
export interface Stu {
  id: string
  name: string
  age: number
  userId: string
  createdAt: string
  updatedAt: string
}

export interface Subtask {
  n: string
  m: number
  d: 'solo' | 'teem'
}

export interface Task {
  id: string
  stuId: string
  day: string
  block: string
  name: string
  allTeem: boolean
  order: number
  subtasks: Subtask[]
  createdAt: string
  updatedAt: string
}

export interface TaskCompletion {
  id: string
  taskId: string
  stuId: string
  date: string
  completedAt: string
}
```

- [ ] Make sure `VITE_API_URL` is in `frontend/.env` (create if missing):

```
VITE_API_URL=http://localhost:3001
```

- [ ] Commit:

```bash
git add frontend/src/sam/api.ts frontend/.env
git commit -m "feat: add frontend API helper with types"
```

---

## Task 6: Update Auth — Store Token on Login

**Files:**
- Modify: `frontend/src/pages/Login.tsx`

- [ ] Read `frontend/src/pages/Login.tsx` to find the login submit handler. After a successful login response, store the token:

```typescript
// After successful login:
localStorage.setItem('rooteem_token', data.token)
```

- [ ] Also clear the token on logout if there is one. If there is no logout button yet, add a note — this will be needed.

- [ ] Commit:

```bash
git add frontend/src/pages/Login.tsx
git commit -m "feat: persist JWT token to localStorage on login"
```

---

## Task 7: Rewrite RoutinesContext

**Files:**
- Modify: `frontend/src/sam/RoutinesContext.jsx`

- [ ] Replace the full contents of `frontend/src/sam/RoutinesContext.jsx` with:

```jsx
import { createContext, useContext, useState, useEffect, useCallback } from "react";
import { DAYS } from "./utils";
import { api } from "./api";
export { getTodayIndex } from "./utils";

const RoutinesContext = createContext(null);

export const RoutinesProvider = ({ children }) => {
  const [stus, setStus] = useState([]);
  const [activeStuIdx, setActiveStuIdx] = useState(0);
  const [allRoutines, setAllRoutines] = useState({});  // { [stuId]: { [day]: { [block]: Task[] } } }
  const [loading, setLoading] = useState(true);

  // Load stus on mount
  useEffect(() => {
    api.getStus()
      .then(({ stus }) => {
        setStus(stus);
        // Load tasks for all stus
        return Promise.all(
          stus.map(stu =>
            api.getTasks(stu.id).then(({ tasks }) => ({ stuId: stu.id, tasks }))
          )
        );
      })
      .then(results => {
        const routines = {};
        results.forEach(({ stuId, tasks }) => {
          routines[stuId] = buildRoutineMap(tasks);
        });
        setAllRoutines(routines);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  // Convert flat task array into nested { day: { block: Task[] } }
  const buildRoutineMap = (tasks) => {
    const map = {};
    DAYS.forEach(day => {
      map[day] = { morning: [], midday: [], evening: [], night: [] };
    });
    tasks.forEach(task => {
      if (map[task.day] && map[task.day][task.block]) {
        map[task.day][task.block].push(task);
      }
    });
    // Sort by order within each block
    DAYS.forEach(day => {
      ['morning','midday','evening','night'].forEach(block => {
        map[day][block].sort((a, b) => a.order - b.order);
      });
    });
    return map;
  };

  const activeStu = stus[activeStuIdx] ?? null;

  const weekRoutines = activeStu ? (allRoutines[activeStu.id] ?? {}) : {};

  // setWeekRoutines accepts a full replacement object { day: { block: Task[] } }
  // It diffs against the current state and fires API calls for changes.
  // For simplicity in the first version: accept updater function, apply locally,
  // and sync individual task changes through explicit helpers below.
  const setWeekRoutines = (updater) => {
    if (!activeStu) return;
    setAllRoutines(prev => ({
      ...prev,
      [activeStu.id]: typeof updater === "function"
        ? updater(prev[activeStu.id] ?? {})
        : updater,
    }));
  };

  // Create a task via API and update local state
  const createTask = useCallback(async (day, block, taskData) => {
    if (!activeStu) return;
    const { task } = await api.createTask(activeStu.id, {
      day, block, order: 0, allTeem: false, subtasks: [], ...taskData,
    });
    setAllRoutines(prev => {
      const stuRoutines = { ...prev[activeStu.id] };
      stuRoutines[day] = { ...stuRoutines[day] };
      stuRoutines[day][block] = [...(stuRoutines[day][block] ?? []), task];
      return { ...prev, [activeStu.id]: stuRoutines };
    });
    return task;
  }, [activeStu]);

  // Update a task via API and update local state
  const updateTask = useCallback(async (taskId, updates) => {
    if (!activeStu) return;
    const { task } = await api.updateTask(taskId, updates);
    setAllRoutines(prev => {
      const stuRoutines = { ...prev[activeStu.id] };
      stuRoutines[task.day] = { ...stuRoutines[task.day] };
      stuRoutines[task.day][task.block] = stuRoutines[task.day][task.block].map(t =>
        t.id === taskId ? task : t
      );
      return { ...prev, [activeStu.id]: stuRoutines };
    });
    return task;
  }, [activeStu]);

  // Delete a task via API and update local state
  const deleteTask = useCallback(async (taskId, day, block) => {
    if (!activeStu) return;
    await api.deleteTask(taskId);
    setAllRoutines(prev => {
      const stuRoutines = { ...prev[activeStu.id] };
      stuRoutines[day] = { ...stuRoutines[day] };
      stuRoutines[day][block] = stuRoutines[day][block].filter(t => t.id !== taskId);
      return { ...prev, [activeStu.id]: stuRoutines };
    });
  }, [activeStu]);

  return (
    <RoutinesContext.Provider value={{
      stus,
      setStus,
      activeStu: activeStuIdx,
      setActiveStu: setActiveStuIdx,
      weekRoutines,
      setWeekRoutines,
      createTask,
      updateTask,
      deleteTask,
      allRoutines,
      loading,
    }}>
      {children}
    </RoutinesContext.Provider>
  );
};

export const useRoutines = () => useContext(RoutinesContext);
```

- [ ] Commit:

```bash
git add frontend/src/sam/RoutinesContext.jsx
git commit -m "feat: rewrite RoutinesContext to use API instead of localStorage"
```

---

## Task 8: Update StuSelector

**Files:**
- Modify: `frontend/src/sam/StuSelector.jsx`

- [ ] Read the current `StuSelector.jsx`. Update it to:
  - Show a loading spinner while `loading === true`
  - Show an empty state with an "Add your first Stu" button when `stus.length === 0`
  - Add a simple inline form (name + age inputs) to create a new Stu via `api.createStu`
  - After creating, call `api.getStus()` and update context stus via `setStus`

- [ ] Replace the top section of StuSelector with:

```jsx
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useRoutines } from "./RoutinesContext";
import { DAYS, COLORS } from "./utils";
import { api } from "./api";
import { getTodayIndex } from "./RoutinesContext";

const StuSelector = () => {
  const navigate = useNavigate();
  const { stus, setStus, setActiveStu, allRoutines, loading } = useRoutines();
  const todayKey = DAYS[getTodayIndex()];
  const [adding, setAdding] = useState(false);
  const [newName, setNewName] = useState("");
  const [newAge, setNewAge] = useState("");
  const [saving, setSaving] = useState(false);

  const handleSelect = (i) => {
    setActiveStu(i);
    navigate("/sam/dashboard");
  };

  const handleAddStu = async () => {
    if (!newName.trim() || !newAge) return;
    setSaving(true);
    try {
      const { stu } = await api.createStu(newName.trim(), Number(newAge));
      setStus(prev => [...prev, stu]);
      setAdding(false);
      setNewName("");
      setNewAge("");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "Figtree, system-ui, sans-serif" }}>
        <span style={{ color: COLORS.lightText }}>Loading...</span>
      </div>
    );
  }

  // ... rest of existing JSX, replacing stus.map to use API stus
  // Task count: allRoutines[stu.id]?.[todayKey] flat task count
```

- [ ] Update the task count calculation inside the card map to use `stu.id` as the key into `allRoutines`:

```jsx
const taskCount = Object.values(allRoutines[stu.id]?.[todayKey] ?? {}).flat().length;
```

- [ ] Add the "Add Stu" button and form below the existing cards grid:

```jsx
{adding ? (
  <div style={{ marginTop: 16, display: "flex", gap: 8, alignItems: "center" }}>
    <input
      autoFocus
      value={newName}
      onChange={e => setNewName(e.target.value)}
      placeholder="Name"
      style={{ flex: 1, padding: "10px 12px", borderRadius: 8, border: `1px solid ${COLORS.border}`, fontFamily: "inherit", fontSize: 14 }}
    />
    <input
      value={newAge}
      onChange={e => setNewAge(e.target.value)}
      placeholder="Age"
      type="number"
      style={{ width: 70, padding: "10px 12px", borderRadius: 8, border: `1px solid ${COLORS.border}`, fontFamily: "inherit", fontSize: 14 }}
    />
    <button onClick={handleAddStu} disabled={saving}
      style={{ background: COLORS.teal, color: COLORS.white, border: "none", borderRadius: 8, padding: "10px 16px", fontFamily: "inherit", fontWeight: 600, cursor: "pointer" }}>
      {saving ? "..." : "Add"}
    </button>
    <button onClick={() => setAdding(false)}
      style={{ background: "none", border: `1px solid ${COLORS.border}`, borderRadius: 8, padding: "10px 16px", fontFamily: "inherit", cursor: "pointer" }}>
      Cancel
    </button>
  </div>
) : (
  <button onClick={() => setAdding(true)}
    style={{ marginTop: 16, background: "none", border: `1px dashed ${COLORS.border}`, borderRadius: 10, padding: "12px", width: "100%", color: COLORS.teal, fontFamily: "inherit", fontWeight: 500, cursor: "pointer" }}>
    + Add Stu
  </button>
)}
```

- [ ] Commit:

```bash
git add frontend/src/sam/StuSelector.jsx
git commit -m "feat: StuSelector loads stus from API, supports adding new Stu"
```

---

## Task 9: Wire Task Editor & Dashboard to API helpers

**Files:**
- Modify: `frontend/src/sam/task_editor.jsx`
- Modify: `frontend/src/sam/dashboard.jsx`

- [ ] In `task_editor.jsx`, find everywhere it calls `setWeekRoutines` directly with a full week object. Replace those with calls to `updateTask`, `createTask`, or `deleteTask` from context where possible. For complex batch operations (e.g. reordering), keep using `setWeekRoutines` for local state but also fire `api.updateTask` for each changed task's `order` field.

- [ ] In `dashboard.jsx`, find any direct `setWeekRoutines` calls and do the same — use `updateTask`/`deleteTask` from context.

- [ ] Open both files, read them, identify each `setWeekRoutines` call, and replace with the appropriate API-backed helper. This step requires reading the files first.

- [ ] Commit after updating both files:

```bash
git add frontend/src/sam/task_editor.jsx frontend/src/sam/dashboard.jsx
git commit -m "feat: task editor and dashboard use API-backed task helpers"
```

---

## Task 10: Remove Legacy localStorage and Smoke Test Full Flow

**Files:**
- Modify: `frontend/src/sam/RoutinesContext.jsx`

- [ ] Confirm the old `rooteem_week_routines_v2` localStorage key is no longer written. The new RoutinesContext from Task 7 does not write to localStorage — verify there are no remaining references:

```bash
grep -r "rooteem_week_routines" /Users/fletcher/rooteem/frontend/src
```

Expected: no matches.

- [ ] Also remove `STUS` export if anything still imports it:

```bash
grep -r "STUS" /Users/fletcher/rooteem/frontend/src
```

Fix any remaining imports.

- [ ] Full flow smoke test:
  1. Start backend: `cd backend && npm run dev`
  2. Start frontend: `cd frontend && npm run dev`
  3. Register a new account at `http://localhost:3000/login`
  4. Navigate to `/sam` — should see empty Stu list
  5. Add a Stu — should appear in the grid
  6. Click the Stu — should go to dashboard with empty routines
  7. Add a task in the task editor — should persist after page refresh

- [ ] Commit:

```bash
git add -A
git commit -m "feat: complete Stus and routines DB migration, remove localStorage"
```
