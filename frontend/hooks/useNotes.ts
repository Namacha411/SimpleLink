'use client'

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { createClient } from '@/lib/supabase'
import { noteKeys } from '@/lib/queryClient'
import type { Note, CreateNoteInput, UpdateNoteInput } from '@/types/notes'

/**
 * Fetch all notes excluding soft-deleted ones.
 *
 * @returns Query result with array of Note objects
 */
export function useNotes() {
  const supabase = createClient()

  return useQuery({
    queryKey: noteKeys.lists(),
    queryFn: async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error('Not authenticated')

      const { data, error } = await supabase
        .from('notes')
        .select('*')
        .eq('user_id', user.id)
        .is('deleted_at', null)
        .order('created_at', { ascending: false })

      if (error) throw error
      return data as Note[]
    },
  })
}

/**
 * Fetch a single note by ID.
 *
 * @param id - Note ID to fetch
 * @returns Query result with a single Note object
 */
export function useNote(id: string) {
  const supabase = createClient()

  return useQuery({
    queryKey: noteKeys.detail(id),
    queryFn: async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error('Not authenticated')

      const { data, error } = await supabase
        .from('notes')
        .select('*')
        .eq('id', id)
        .eq('user_id', user.id)
        .is('deleted_at', null)
        .single()

      if (error) throw error
      return data as Note
    },
    enabled: !!id,
  })
}

/**
 * Fetch a single note by ID including deleted notes.
 *
 * Used for displaying reply/quote context for deleted parent notes.
 *
 * @param id - Note ID to fetch
 * @returns Query result with a single Note object (may be soft-deleted)
 */
export function useNoteIncludingDeleted(id: string | null | undefined) {
  const supabase = createClient()

  return useQuery({
    queryKey: [...noteKeys.detail(id ?? ''), 'including-deleted'],
    queryFn: async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error('Not authenticated')

      const { data, error } = await supabase
        .from('notes')
        .select('*')
        .eq('id', id!)
        .eq('user_id', user.id)
        .single()

      if (error) throw error
      return data as Note
    },
    enabled: !!id,
  })
}

/**
 * Fetch notes that quote (repost) a specific note.
 *
 * @param noteId - The note ID to find quotes for
 * @returns Query result with array of quoting Note objects
 */
export function useQuotingNotes(noteId: string) {
  const supabase = createClient()

  return useQuery({
    queryKey: [...noteKeys.detail(noteId), 'quoting'],
    queryFn: async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error('Not authenticated')

      const { data, error } = await supabase
        .rpc('get_quoting_notes', { p_note_id: noteId })

      if (error) throw error
      return data as Note[]
    },
    enabled: !!noteId,
  })
}

/**
 * Fetch notes that reply to a specific note.
 *
 * @param noteId - The note ID to find replies for
 * @returns Query result with array of reply Note objects
 */
export function useReplyNotes(noteId: string) {
  const supabase = createClient()

  return useQuery({
    queryKey: [...noteKeys.detail(noteId), 'replies'],
    queryFn: async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error('Not authenticated')

      const { data, error } = await supabase
        .rpc('get_reply_notes', { p_note_id: noteId })

      if (error) throw error
      return data as Note[]
    },
    enabled: !!noteId,
  })
}

/**
 * Create a new note mutation.
 *
 * Creates a note with optional reply_to_id or repost_of_id for threads and reposts.
 *
 * @returns Mutation function for creating notes
 */
export function useCreateNote() {
  const supabase = createClient()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (input: CreateNoteInput) => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error('Not authenticated')

      const insertData: { content: string; user_id: string; reply_to_id?: string; repost_of_id?: string } = {
        content: input.content,
        user_id: user.id,
      }

      if (input.reply_to_id) {
        insertData.reply_to_id = input.reply_to_id
      }

      if (input.repost_of_id) {
        insertData.repost_of_id = input.repost_of_id
      }

      const { data, error } = await supabase
        .from('notes')
        .insert(insertData)
        .select()
        .single()

      if (error) throw error
      return data as Note
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: noteKeys.lists() })
    },
  })
}

/**
 * Update an existing note mutation.
 *
 * @returns Mutation function for updating note content
 */
export function useUpdateNote() {
  const supabase = createClient()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({ id, input }: { id: string; input: UpdateNoteInput }) => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error('Not authenticated')

      const { data, error } = await supabase
        .from('notes')
        .update({ content: input.content, updated_at: new Date().toISOString() })
        .eq('id', id)
        .eq('user_id', user.id)
        .select()
        .single()

      if (error) throw error
      return data as Note
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: noteKeys.lists() })
      queryClient.invalidateQueries({ queryKey: noteKeys.detail(data.id) })
    },
  })
}

/**
 * Soft delete a note mutation.
 *
 * Marks note as deleted by setting deleted_at timestamp.
 * Note remains in database for potential restoration.
 *
 * @returns Mutation function for soft deleting notes
 */
export function useDeleteNote() {
  const supabase = createClient()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (id: string) => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error('Not authenticated')

      // First verify the note exists and belongs to the user
      const { data: existingNote, error: fetchError } = await supabase
        .from('notes')
        .select('id')
        .eq('id', id)
        .eq('user_id', user.id)
        .is('deleted_at', null)
        .single()

      if (fetchError || !existingNote) {
        throw new Error('Note not found or already deleted')
      }

      const { error } = await supabase
        .from('notes')
        .update({ deleted_at: new Date().toISOString() })
        .eq('id', id)
        .eq('user_id', user.id)

      if (error) {
        throw new Error(error.message || 'Failed to delete note')
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: noteKeys.lists() })
    },
  })
}
