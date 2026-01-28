'use client'

import { useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { createClient } from '@/lib/supabase'
import { noteKeys } from '@/lib/queryClient'
import { parseMultipleFiles } from '@/lib/import'
import type { CreateNoteInput } from '@/types/notes'

/**
 * Result of import operation with success/failure counts.
 */
interface ImportResult {
  success: number
  failed: number
  total: number
}

/**
 * Hook for importing notes from files.
 *
 * Supports importing multiple markdown files with preview functionality.
 *
 * @returns Import state and functions
 */
export function useImportNotes() {
  const supabase = createClient()
  const queryClient = useQueryClient()
  const [preview, setPreview] = useState<CreateNoteInput[]>([])

  const previewFiles = async (files: File[]) => {
    const parsed = await parseMultipleFiles(files)
    setPreview(parsed)
    return parsed
  }

  const clearPreview = () => {
    setPreview([])
  }

  const importMutation = useMutation({
    mutationFn: async (inputs: CreateNoteInput[]): Promise<ImportResult> => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error('Not authenticated')

      let success = 0
      let failed = 0

      for (const input of inputs) {
        const { error } = await supabase
          .from('notes')
          .insert({
            content: input.content,
            user_id: user.id,
            reply_to_id: input.reply_to_id || null,
            repost_of_id: input.repost_of_id || null,
          })

        if (error) {
          failed++
          console.error('Failed to import note:', error)
        } else {
          success++
        }
      }

      return { success, failed, total: inputs.length }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: noteKeys.lists() })
      clearPreview()
    },
  })

  return {
    preview,
    previewFiles,
    clearPreview,
    importNotes: importMutation.mutate,
    importNotesAsync: importMutation.mutateAsync,
    isImporting: importMutation.isPending,
    importResult: importMutation.data,
    importError: importMutation.error,
  }
}
