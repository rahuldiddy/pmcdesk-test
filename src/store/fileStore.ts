import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { FileRecord } from '@/types'
import { SEED_FILES } from '@/data/seed'

function uid() {
  return `file-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
}

interface FileState {
  files: FileRecord[]
  _seeded: boolean
  ensureSeeded: () => void
  addFile: (data: Omit<FileRecord, 'id' | 'created_at'>) => void
  deleteFile: (id: string) => void
  getFilesByLinked: (linkedType: FileRecord['linked_type'], linkedId: string) => FileRecord[]
}

export const useFileStore = create<FileState>()(
  persist(
    (set, get) => ({
      files: [],
      _seeded: false,

      ensureSeeded: () => {
        if (!get()._seeded) {
          set({ files: SEED_FILES, _seeded: true })
        }
      },

      addFile: (data) => {
        const file: FileRecord = { ...data, id: uid(), created_at: new Date().toISOString() }
        set((s) => ({ files: [file, ...s.files] }))
      },

      deleteFile: (id) => {
        set((s) => ({ files: s.files.filter((f) => f.id !== id) }))
      },

      getFilesByLinked: (linkedType, linkedId) =>
        get().files.filter((f) => f.linked_type === linkedType && f.linked_id === linkedId),
    }),
    { name: 'trm-files' }
  )
)
