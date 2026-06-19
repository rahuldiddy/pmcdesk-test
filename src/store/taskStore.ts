import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Task, TaskStatus } from '@/types'
import { SEED_TASKS } from '@/data/seed'

function uid() {
  return `task-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
}

interface TaskState {
  tasks: Task[]
  _seeded: boolean
  ensureSeeded: () => void
  addTask: (data: Omit<Task, 'id' | 'created_at'>) => void
  updateTask: (id: string, data: Partial<Omit<Task, 'id' | 'created_at'>>) => void
  deleteTask: (id: string) => void
  moveTask: (id: string, status: TaskStatus) => void
}

export const useTaskStore = create<TaskState>()(
  persist(
    (set, get) => ({
      tasks: [],
      _seeded: false,

      ensureSeeded: () => {
        if (!get()._seeded) {
          set({ tasks: SEED_TASKS, _seeded: true })
        }
      },

      addTask: (data) => {
        const task: Task = { ...data, id: uid(), created_at: new Date().toISOString() }
        set((s) => ({ tasks: [task, ...s.tasks] }))
      },

      updateTask: (id, data) => {
        set((s) => ({
          tasks: s.tasks.map((t) => (t.id === id ? { ...t, ...data } : t)),
        }))
      },

      deleteTask: (id) => {
        set((s) => ({ tasks: s.tasks.filter((t) => t.id !== id) }))
      },

      moveTask: (id, status) => {
        set((s) => ({
          tasks: s.tasks.map((t) => (t.id === id ? { ...t, status } : t)),
        }))
      },
    }),
    { name: 'trm-tasks' }
  )
)
