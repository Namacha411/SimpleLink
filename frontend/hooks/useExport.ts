'use client'

import { useMutation, useQuery } from '@tanstack/react-query'
import { createClient } from '@/lib/supabase'
import { noteKeys } from '@/lib/queryClient'
import { notesToZip, downloadBlob, downloadMarkdown } from '@/lib/export'
import type { Note } from '@/types/notes'

/**
 * Export a single note as markdown file.
 *
 * @returns Mutation function for single note export
 */
export function useExportNote() {
  return useMutation({
    mutationFn: async (note: Note) => {
      downloadMarkdown(note)
    },
  })
}

/**
 * Hook for exporting all notes as ZIP archive.
 *
 * Fetches all non-deleted notes and downloads them as a ZIP file.
 *
 * @returns Export state and functions with notes list
 */
export function useExportAllNotes() {
  const supabase = createClient()

  const { data: notes, isLoading: isFetching } = useQuery({
    queryKey: [...noteKeys.all, 'export'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('notes')
        .select('*')
        .is('deleted_at', null)
        .order('created_at', { ascending: false })

      if (error) throw error
      return data as Note[]
    },
  })

  const exportMutation = useMutation({
    mutationFn: async () => {
      if (!notes || notes.length === 0) {
        throw new Error('No notes to export')
      }

      const zip = await notesToZip(notes)
      const date = new Date().toISOString().slice(0, 10)
      downloadBlob(zip, `notes_export_${date}.zip`)
    },
  })

  return {
    notes,
    notesCount: notes?.length ?? 0,
    isFetching,
    exportAll: exportMutation.mutate,
    isExporting: exportMutation.isPending,
    exportError: exportMutation.error,
  }
}
