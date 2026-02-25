'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { ConfirmDialog } from '@/components/ui/confirm-dialog'
import { useCreateNote, useUpdateNote, useDeleteNote } from '@/hooks/useNotes'
import type { Note } from '@/types/notes'
import { Save, X, Info } from 'lucide-react'

interface NoteFormProps {
  note?: Note
  mode: 'create' | 'edit'
  replyToId?: string
  repostOfId?: string
  contextElement?: React.ReactNode
  onClose?: () => void
}

export function NoteForm({ note, mode, replyToId, repostOfId, contextElement, onClose }: NoteFormProps) {
  const [content, setContent] = useState(note?.content ?? '')
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const router = useRouter()

  const createNote = useCreateNote()
  const updateNote = useUpdateNote()
  const deleteNote = useDeleteNote()

  const isLoading = createNote.isPending || updateNote.isPending || deleteNote.isPending
  const canSubmit = content.trim().length > 0 && !isLoading

  const handleSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault()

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
        if (onClose) {
          onClose()
        } else {
          router.push(`/notes/${note.id}`)
        }
      }
    } catch (error) {
      console.error('Failed to save note:', error)
    }
  }

  const handleDelete = () => {
    if (!note) return
    setDeleteDialogOpen(true)
  }

  const confirmDelete = async () => {
    if (!note) return

    try {
      await deleteNote.mutateAsync(note.id)
      setDeleteDialogOpen(false)
      router.push('/')
    } catch (error) {
      console.error('Failed to delete note:', error)
    }
  }

  const handleClose = () => {
    if (onClose) {
      onClose()
    } else if (mode === 'edit' && note) {
      router.push(`/notes/${note.id}`)
    } else {
      router.push('/')
    }
  }

  const handleKeyDown = (event: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === 'Enter' && event.ctrlKey) {
      event.preventDefault()
      handleSubmit()
    }
  }

  const title = mode === 'create' ? '新しいノート' : 'ノートを編集'

  return (
    <>
      <div className="flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-gray-200">
        <h2 className="text-lg font-semibold text-gray-900">{title}</h2>
        <div className="flex items-center gap-2">
          <Button
            type="button"
            onClick={() => handleSubmit()}
            disabled={!canSubmit}
            className="bg-blue-600 hover:bg-blue-700 text-white"
            size="sm"
          >
            <Save className="w-4 h-4 mr-1" />
            保存
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={handleClose}
            className="text-gray-600 hover:text-gray-900"
            aria-label="閉じる"
          >
            <X className="w-5 h-5" />
          </Button>
        </div>
      </div>

      {/* Info Banner */}
      <div className="bg-blue-50 border-l-4 border-blue-500 p-3 mx-4 mt-4">
        <div className="flex items-start gap-2">
          <Info className="w-4 h-4 text-blue-600 mt-0.5 flex-shrink-0" />
          <div className="text-sm text-blue-800">
            <p>Markdown記法が使えます / # タイトル で始めるとノートカード表示になります</p>
          </div>
        </div>
      </div>

      {/* Context (Reply/Quote) */}
      {contextElement && (
        <div className="mx-4 mt-3">
          {contextElement}
        </div>
      )}

      {/* Textarea */}
      <div className="flex-1 p-4">
        <Textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="# ノートのタイトル&#10;&#10;ここに内容を書く...&#10;&#10;#タグ で検索可能なタグを追加できます"
          className="min-h-[400px] resize-none font-mono text-sm w-full border-gray-300"
          autoFocus
        />
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between p-4 border-t border-gray-200 text-sm text-gray-600">
        <div className="flex items-center gap-4">
          <span>Ctrl + Enter で保存</span>
          {mode === 'edit' && note && (
            <button
              type="button"
              onClick={handleDelete}
              disabled={isLoading}
              className="text-red-600 hover:text-red-800 underline"
            >
              削除
            </button>
          )}
        </div>
        <span>{content.length} 文字</span>
      </div>
      </div>
      <ConfirmDialog
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        title="ノートを削除しますか？"
        description="ノートはゴミ箱に移動されます。ゴミ箱から復元することもできます。"
        confirmLabel="削除"
        onConfirm={confirmDelete}
        isLoading={deleteNote.isPending}
      />
    </>
  )
}
