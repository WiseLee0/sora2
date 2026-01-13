import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { LocalTask, TaskStatus, VideoStatus } from '@/api/types'

interface TaskState {
  tasks: LocalTask[]
  addTask: (task: Omit<LocalTask, 'createdAt' | 'updatedAt'>) => void
  updateTask: (id: string, updates: Partial<LocalTask>) => void
  removeTask: (id: string) => void
  getTask: (id: string) => LocalTask | undefined
  getPendingTasks: () => LocalTask[]
}

export const useTaskStore = create<TaskState>()(
  persist(
    (set, get) => ({
      tasks: [],

      addTask: (task) => {
        const now = Date.now()
        const newTask: LocalTask = {
          ...task,
          createdAt: now,
          updatedAt: now,
        }
        set((state) => ({
          tasks: [newTask, ...state.tasks],
        }))
      },

      updateTask: (id, updates) => {
        set((state) => ({
          tasks: state.tasks.map((task) =>
            task.id === id
              ? { ...task, ...updates, updatedAt: Date.now() }
              : task
          ),
        }))
      },

      removeTask: (id) => {
        set((state) => ({
          tasks: state.tasks.filter((task) => task.id !== id),
        }))
      },

      getTask: (id) => {
        return get().tasks.find((task) => task.id === id)
      },

      getPendingTasks: () => {
        const pendingStatuses: (TaskStatus | VideoStatus)[] = [
          'NOT_START',
          'IN_PROGRESS',
          'queued',
          'in_progress',
        ]
        return get().tasks.filter((task) =>
          pendingStatuses.includes(task.status)
        )
      },
    }),
    {
      name: 'sora-tasks',
    }
  )
)
