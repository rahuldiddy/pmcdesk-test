import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { CommMessage, CommTemplate } from '@/types'
import { SEED_COMM_MESSAGES, SEED_COMM_TEMPLATES } from '@/data/seed'

function uid(prefix: string) {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
}

interface CommunicationsState {
  messages: CommMessage[]
  templates: CommTemplate[]
  _seeded: boolean
  ensureSeeded: () => void
  addMessage: (data: Omit<CommMessage, 'id' | 'created_at'>) => void
  deleteMessage: (id: string) => void
}

export const useCommunicationsStore = create<CommunicationsState>()(
  persist(
    (set, get) => ({
      messages: [],
      templates: [],
      _seeded: false,

      ensureSeeded: () => {
        if (!get()._seeded) {
          set({ messages: SEED_COMM_MESSAGES, templates: SEED_COMM_TEMPLATES, _seeded: true })
        }
      },

      addMessage: (data) => {
        const message: CommMessage = {
          ...data,
          id: uid('msg'),
          created_at: new Date().toISOString(),
        }
        set((s) => ({ messages: [message, ...s.messages] }))
      },

      deleteMessage: (id) => {
        set((s) => ({ messages: s.messages.filter((m) => m.id !== id) }))
      },
    }),
    { name: 'trm-communications' }
  )
)
