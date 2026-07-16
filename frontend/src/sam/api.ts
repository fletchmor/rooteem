const BASE = import.meta.env.VITE_API_URL || ''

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

  // Device pairing
  createPairingCode: (stuId: string) =>
    request<{ code: string; expiresAt: string }>(`/api/stus/${stuId}/pairing-codes`, { method: 'POST' }),

  // Tasks
  getTasks: (stuId: string, params?: { day?: string; block?: string; weekStart?: string }) => {
    const qs = params
      ? '?' + new URLSearchParams(
          Object.fromEntries(
            Object.entries(params).filter(([, v]) => v !== undefined)
          ) as Record<string, string>
        ).toString()
      : ''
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
  weekStart: string
  name: string
  duration: number | null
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
