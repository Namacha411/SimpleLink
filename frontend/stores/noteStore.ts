import { create } from 'zustand'

/**
 * Note editor state.
 *
 * Manages draft content and editing state for note editor.
 */
interface NoteState {
  draftContent: string
  editingNoteId: string | null
  setDraftContent: (content: string) => void
  setEditingNoteId: (id: string | null) => void
  clearDraft: () => void
}

/**
 * Zustand store for note editor state.
 *
 * Provides draft content persistence and editing ID management.
 */
export const useNoteStore = create<NoteState>((set) => ({
  draftContent: '',
  editingNoteId: null,
  setDraftContent: (content) => set({ draftContent: content }),
  setEditingNoteId: (id) => set({ editingNoteId: id }),
  clearDraft: () => set({ draftContent: '', editingNoteId: null }),
}))
