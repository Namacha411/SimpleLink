'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { useCreateNote, useUpdateNote, useDeleteNote } from '@/hooks/useNotes'
import type { Note } from '@/types/notes'

interface NoteFormProps {
  note?: Note
  mode: 'create' | 'edit'
  replyToId?: string
  repostOfId?: string
}

export function NoteForm({ note, mode, replyToId, repostOfId }: NoteFormProps) {
  const [content, setContent] = useState(note?.content ?? '')
  const router = useRouter()

  const createNote = useCreateNote()
  const updateNote = useUpdateNote()
  const deleteNote = useDeleteNote()

  const isLoading = createNote.isPending || updateNote.isPending || deleteNote.isPending
  const canSubmit = content.trim().length > 0 && !isLoading

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!canSubmit) return

    try {
      if (mode === 'create') {
        await createNote.mutateAsync({
          content: content.trim(),
          reply_to_id: replyToId,
          repost_of_id: repostOfId,
        })
        router.push('/')
      } else if (note) {
        await updateNote.mutateAsync({ id: note.id, input: { content: content.trim() } })
        router.push(`/notes/${note.id}`)
      }
    } catch (error) {
      console.error('Failed to save note:', error)
    }
  }

  const handleDelete = async () => {
    if (!note) return

    if (!confirm('このノートを削除しますか？')) return

    try {
      await deleteNote.mutateAsync(note.id)
      router.push('/')
    } catch (error) {
      console.error('Failed to delete note:', error)
    }
  }

  const handleCancel = () => {
    if (mode === 'create') {
      router.push('/')
    } else if (note) {
      router.push(`/notes/${note.id}`)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <Textarea
        value={content}
        onChange={(e) => setContent(e.target.value)}
        placeholder="# タイトル（オプション）&#10;&#10;ノートの内容を入力..."
        className="min-h-[300px] resize-none font-mono text-sm"
        autoFocus
      />

      <div className="flex items-center justify-between">
        <div>
          {mode === 'edit' && note && (
            <Button
              type="button"
              variant="destructive"
              onClick={handleDelete}
              disabled={isLoading}
            >
              削除
            </Button>
          )}
        </div>

        <div className="flex gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={handleCancel}
            disabled={isLoading}
          >
            キャンセル
          </Button>
          <Button type="submit" disabled={!canSubmit}>
            {isLoading ? '保存中...' : '保存'}
          </Button>
        </div>
      </div>
    </form>
  )
}
