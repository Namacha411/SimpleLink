'use client'

import { useState, useCallback, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { ConfirmDialog } from '@/components/ui/confirm-dialog'
import { useCreateNote, useUpdateNote, useDeleteNote } from '@/hooks/useNotes'
import { useFileUpload } from '@/hooks/useFileUpload'
import { validateFile } from '@/lib/storage'
import type { Note } from '@/types/notes'
import { Save, X, Info, Paperclip, Loader2 } from 'lucide-react'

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
  const [isDragOver, setIsDragOver] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const router = useRouter()

  const createNote = useCreateNote()
  const updateNote = useUpdateNote()
  const deleteNote = useDeleteNote()
  const { upload, isUploading, error: uploadError, clearError } = useFileUpload()

  const isLoading = createNote.isPending || updateNote.isPending || deleteNote.isPending
  const canSubmit = content.trim().length > 0 && !isLoading && !isUploading

  const insertMarkdown = useCallback((markdown: string) => {
    setContent((prev) => {
      const needsNewline = prev.length > 0 && !prev.endsWith('\n')
      return prev + (needsNewline ? '\n' : '') + markdown + '\n'
    })
  }, [])

  const handleFileUpload = useCallback(async (file: File) => {
    const result = await upload(file)
    if (result.success && result.markdown) {
      insertMarkdown(result.markdown)
    }
  }, [upload, insertMarkdown])

  const handleFiles = useCallback(async (files: FileList | File[]) => {
    const fileArray = Array.from(files)
    for (const file of fileArray) {
      await handleFileUpload(file)
    }
  }, [handleFileUpload])

  const handlePaste = useCallback((e: React.ClipboardEvent<HTMLTextAreaElement>) => {
    const items = e.clipboardData?.items
    if (!items) return

    const files: File[] = []
    for (let i = 0; i < items.length; i++) {
      const item = items[i]
      if (item.kind === 'file') {
        const file = item.getAsFile()
        if (file && validateFile(file).valid) {
          files.push(file)
        }
      }
    }

    if (files.length > 0) {
      e.preventDefault()
      handleFiles(files)
    }
  }, [handleFiles])

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragOver(true)
  }, [])

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragOver(false)
  }, [])

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragOver(false)

    const files = e.dataTransfer?.files
    if (files && files.length > 0) {
      const validFiles = Array.from(files).filter((file) => validateFile(file).valid)
      if (validFiles.length > 0) {
        handleFiles(validFiles)
      }
    }
  }, [handleFiles])

  const handleFileButtonClick = () => {
    fileInputRef.current?.click()
  }

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (files && files.length > 0) {
      handleFiles(files)
    }
    e.target.value = ''
  }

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
      <div
        className={`flex flex-col h-full transition-colors ${isDragOver ? 'bg-blue-50 dark:bg-blue-950/20' : ''}`}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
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

      {/* Upload error */}
      {uploadError && (
        <div className="mx-4 mt-3 px-3 py-2 rounded bg-destructive/10 text-destructive text-sm">
          {uploadError}
          <button
            type="button"
            onClick={clearError}
            className="ml-2 underline hover:no-underline"
          >
            閉じる
          </button>
        </div>
      )}

      {/* Drag overlay hint */}
      {isDragOver && (
        <div className="mx-4 mt-3 px-3 py-2 rounded border-2 border-dashed border-blue-500 text-blue-600 text-sm text-center">
          ファイルをドロップしてアップロード
        </div>
      )}

      {/* Textarea */}
      <div className="flex-1 overflow-auto p-4">
        <Textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          onKeyDown={handleKeyDown}
          onPaste={handlePaste}
          placeholder="# ノートのタイトル&#10;&#10;ここに内容を書く...&#10;&#10;#タグ で検索可能なタグを追加できます"
          className="min-h-[200px] resize-y font-mono text-sm w-full border-gray-300"
          autoFocus
        />
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between p-4 border-t border-gray-200 text-sm text-gray-600">
        <div className="flex items-center gap-4">
          <span>Ctrl + Enter で保存</span>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={handleFileButtonClick}
            disabled={isUploading}
            className="h-8 px-2 text-muted-foreground hover:text-foreground"
          >
            {isUploading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Paperclip className="w-4 h-4" />
            )}
            <span className="ml-1 text-xs hidden sm:inline">添付</span>
          </Button>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/gif,image/webp,application/pdf,audio/mpeg,audio/wav,audio/ogg,audio/webm,video/mp4,video/webm,video/ogg"
            onChange={handleFileInputChange}
            className="hidden"
            multiple
          />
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
