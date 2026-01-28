'use client'

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { createClient } from '@/lib/supabase'
import { noteKeys } from '@/lib/queryClient'
import type { Note } from '@/types/notes'

/**
 * Fetch soft-deleted notes for trash view.
 *
 * @returns Query result with array of deleted Note objects
 */
export function useDeletedNotes() {
  const supabase = createClient()

  return useQuery({
    queryKey: [...noteKeys.all, 'deleted'],
    queryFn: async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error('Not authenticated')

      const { data, error } = await supabase
        .from('notes')
        .select('*')
        .eq('user_id', user.id)
        .not('deleted_at', 'is', null)
        .order('deleted_at', { ascending: false })

      if (error) throw error
      return data as Note[]
    },
  })
}

/**
 * Restore a soft-deleted note mutation.
 *
 * @returns Mutation function for restoring notes
 */
export function useRestoreNote() {
  const supabase = createClient()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (id: string) => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error('Not authenticated')

      const { error } = await supabase
        .from('notes')
        .update({ deleted_at: null })
        .eq('id', id)
        .eq('user_id', user.id)

      if (error) throw error
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: noteKeys.all })
    },
  })
}

/**
 * Permanently delete a note mutation.
 *
 * Removes note from database entirely. Cannot be undone.
 *
 * @returns Mutation function for permanent deletion
 */
export function usePermanentDelete() {
  const supabase = createClient()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (id: string) => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error('Not authenticated')

      const { error } = await supabase
        .from('notes')
        .delete()
        .eq('id', id)
        .eq('user_id', user.id)

      if (error) throw error
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: noteKeys.all })
    },
  })
}

/**
 * Permanently delete all user's soft-deleted notes.
 *
 * Removes all deleted notes for the authenticated user.
 *
 * @returns Mutation function for bulk permanent deletion
 */
export function usePermanentDeleteAll() {
  const supabase = createClient()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error('Not authenticated')

      const { error } = await supabase
        .from('notes')
        .delete()
        .eq('user_id', user.id)
        .not('deleted_at', 'is', null)

      if (error) throw error
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: noteKeys.all })
    },
  })
}
