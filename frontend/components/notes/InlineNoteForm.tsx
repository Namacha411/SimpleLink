'use client'

import { useState, useCallback } from 'react'
import { Send } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { useCreateNote } from '@/hooks/useNotes'

export function InlineNoteForm() {
  const [content, setContent] = useState('')
  const [isFocused, setIsFocused] = useState(false)

  const createNote = useCreateNote()

  const isLoading = createNote.isPending
  const canSubmit = content.trim().length > 0 && !isLoading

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

  return (
    <form onSubmit={handleSubmit} className="bg-card border border-border rounded-lg p-4 mb-6">
      <Textarea
        value={content}
        onChange={(e) => setContent(e.target.value)}
        onFocus={() => setIsFocused(true)}
        onKeyDown={handleKeyDown}
        placeholder="新しいノートを作成... (# タイトル で始めるとノートカード表示)"
        className={`resize-none border-0 p-0 focus-visible:ring-0 text-sm ${isFocused ? 'min-h-[100px]' : 'min-h-[60px]'}`}
      />

      <div className="flex items-center justify-between mt-3 pt-3 border-t border-border">
        <p className="text-xs text-muted-foreground">
          Markdown対応 | Ctrl+Enterで投稿
        </p>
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
