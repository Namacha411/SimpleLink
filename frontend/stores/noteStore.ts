import { create } from 'zustand'

interface NoteState {
  draftContent: string
  editingNoteId: string | null
  setDraftContent: (content: string) => void
  setEditingNoteId: (id: string | null) => void
  clearDraft: () => void
}

export const useNoteStore = create<NoteState>((set) => ({
  draftContent: '',
  editingNoteId: null,
  setDraftContent: (content) => set({ draftContent: content }),
  setEditingNoteId: (id) => set({ editingNoteId: id }),
  clearDraft: () => set({ draftContent: '', editingNoteId: null }),
}))
