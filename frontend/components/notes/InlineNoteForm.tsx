'use client'

import { useState, useCallback, useRef } from 'react'
import { Send, Paperclip, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { useCreateNote } from '@/hooks/useNotes'
import { useFileUpload } from '@/hooks/useFileUpload'
import { validateFile } from '@/lib/storage'
import { RecentTags } from '@/components/tags/RecentTags'

export function InlineNoteForm() {
  const [content, setContent] = useState('')
  const [isFocused, setIsFocused] = useState(false)
  const [isDragOver, setIsDragOver] = useState(false)
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const createNote = useCreateNote()
  const { upload, isUploading, error, clearError } = useFileUpload()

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

  const handleTagClick = useCallback((tag: string) => {
    const tagText = `#${tag} `
    setContent((prev) => {
      const needsSpace = prev.length > 0 && !prev.endsWith(' ') && !prev.endsWith('\n')
      return needsSpace ? `${prev} ${tagText}` : `${prev}${tagText}`
    })
    textareaRef.current?.focus()
  }, [])

  const isLoading = createNote.isPending
  const canSubmit = content.trim().length > 0 && !isLoading && !isUploading

  const handleSubmit = useCallback(async (e: React.FormEvent) => {
    e.preventDefault()

    if (!canSubmit) return

    try {
      await createNote.mutateAsync({
        content: content.trim(),
      })
      setContent('')
      setIsFocused(false)
    } catch (error) {
      console.error('Failed to save note:', error)
    }
  }, [canSubmit, content, createNote])

  const handleKeyDown = useCallback((e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
      e.preventDefault()
      if (canSubmit) {
        handleSubmit(e as unknown as React.FormEvent)
      }
    }
  }, [canSubmit, handleSubmit])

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

  return (
    <form
      onSubmit={handleSubmit}
      className={`bg-card border rounded-lg p-4 mb-6 transition-colors ${
        isDragOver ? 'border-blue-500 bg-blue-50 dark:bg-blue-950/20' : 'border-border'
      }`}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      <div className="mb-3">
        <RecentTags onTagClick={handleTagClick} limit={8} />
      </div>

      {/* Error message */}
      {error && (
        <div className="mb-3 px-3 py-2 rounded bg-destructive/10 text-destructive text-sm">
          {error}
          <button
            type="button"
            onClick={clearError}
            className="ml-2 underline hover:no-underline"
          >
            閉じる
          </button>
        </div>
      )}

      <Textarea
        ref={textareaRef}
        value={content}
        onChange={(e) => setContent(e.target.value)}
        onFocus={() => setIsFocused(true)}
        onKeyDown={handleKeyDown}
        onPaste={handlePaste}
        placeholder={isDragOver ? 'ファイルをドロップしてアップロード' : '新しいノートを作成... (# タイトル で始めるとノートカード表示)'}
        className={`resize-y border-0 p-0 focus-visible:ring-0 text-sm max-h-[50vh] overflow-auto ${isFocused ? 'min-h-[100px]' : 'min-h-[60px]'}`}
      />

      <div className="flex items-center justify-between mt-3 pt-3 border-t border-border">
        <div className="flex items-center gap-2">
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
          <p className="text-xs text-muted-foreground hidden sm:block">
            Markdown対応 | Ctrl+Enterで投稿
          </p>
        </div>
        <Button
          type="submit"
          disabled={!canSubmit}
          className="bg-blue-500 hover:bg-blue-600 text-white"
        >
          <Send className="w-4 h-4 mr-2" />
          投稿
        </Button>
      </div>
    </form>
  )
}
