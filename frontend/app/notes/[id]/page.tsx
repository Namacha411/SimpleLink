'use client'

import { useEffect, useState } from 'react'
import { useRouter, useParams } from 'next/navigation'
import { useAuth } from '@/contexts/AuthContext'
import { useNote } from '@/hooks/useNotes'
import { NoteForm } from '@/components/notes/NoteForm'
import { Button } from '@/components/ui/button'
import { hasTitle, extractTitle } from '@/lib/markdown'
import { MarkdownContent } from '@/components/notes/MarkdownContent'
import { downloadMarkdown } from '@/lib/export'
import { ReplyIndicator } from '@/components/notes/ReplyIndicator'
import { RepostIndicator } from '@/components/notes/RepostIndicator'
import { ReferencingNotesList } from '@/components/notes/ReferencingNotesList'
import { X, Edit2, Download } from 'lucide-react'

/**
 * Note detail page component
 * @returns JSX element displaying note details
 */
export default function NoteDetailPage() {
  const { user, loading: authLoading } = useAuth()
  const router = useRouter()
  const params = useParams()
  const noteId = params.id as string

  const { data: note, isLoading: noteLoading, error } = useNote(noteId)
  const [isEditing, setIsEditing] = useState(false)

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login')
    }
  }, [user, authLoading, router])

  if (authLoading || noteLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-muted-foreground">読み込み中...</div>
      </div>
    )
  }

  if (!user) {
    return null
  }

  if (error || !note) {
    return (
      <div className="fixed inset-0 bg-black/80 flex items-center justify-center p-4 z-50">
        <div className="bg-background rounded-lg shadow-xl p-6 max-w-md text-center" role="dialog" aria-modal="true">
          <p className="text-red-600 mb-4">ノートが見つかりません</p>
          <Button variant="outline" onClick={() => router.push('/')}>
            タイムラインに戻る
          </Button>
        </div>
      </div>
    )
  }

  const formattedDate = new Date(note.created_at).toLocaleDateString('ja-JP', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })

  /**
   * Navigate to reply page
   */
  const handleReply = () => {
    router.push(`/notes/new?replyTo=${note.id}`)
  }

  /**
   * Navigate to quote page
   */
  const handleQuote = () => {
    router.push(`/notes/new?quote=${note.id}`)
  }

  const handleClose = () => {
    router.push('/')
  }

  const noteHasTitle = hasTitle(note.content)
  const noteTitle = noteHasTitle ? extractTitle(note.content) : 'ノート'

  if (isEditing) {
    return (
      <div className="fixed inset-0 bg-black/80 flex items-center justify-center p-4 z-50">
        <div className="bg-background rounded-lg shadow-xl w-full max-w-3xl max-h-[90vh] overflow-hidden flex flex-col" role="dialog" aria-modal="true">
          <NoteForm note={note} mode="edit" onClose={() => setIsEditing(false)} />
        </div>
      </div>
    )
  }

  return (
    <div className="fixed inset-0 bg-black/80 flex items-center justify-center p-4 z-50">
      <div className="bg-background rounded-lg shadow-xl w-full max-w-3xl max-h-[90vh] overflow-auto flex flex-col" role="dialog" aria-modal="true">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900">{noteTitle}</h2>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsEditing(true)}
            >
              <Edit2 className="w-4 h-4 mr-1" />
              編集
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => downloadMarkdown(note)}
            >
              <Download className="w-4 h-4 mr-1" />
              ダウンロード
            </Button>
            <Button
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

        {/* Body */}
        <div className="flex-1 p-6 overflow-auto">
          {note.reply_to_id && (
            <div className="mb-4">
              <ReplyIndicator replyToId={note.reply_to_id} />
            </div>
          )}

          <MarkdownContent content={note.content.replace(/^#\s+.+\n?/, '')} variant="full" />

          {note.repost_of_id && <RepostIndicator repostOfId={note.repost_of_id} />}

          <ReferencingNotesList noteId={note.id} />
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between p-4 border-t border-gray-200">
          <p className="text-sm text-gray-600">
            {formattedDate}
          </p>
          <div className="flex gap-2">
            <Button
              variant="ghost"
              size="sm"
              className="text-gray-600 hover:text-gray-900"
              onClick={handleReply}
            >
              返信
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="text-gray-600 hover:text-gray-900"
              onClick={handleQuote}
            >
              引用
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
