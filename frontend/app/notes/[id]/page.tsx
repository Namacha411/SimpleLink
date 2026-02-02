'use client'

import { useEffect, useState } from 'react'
import { useRouter, useParams } from 'next/navigation'
import Link from 'next/link'
import { useAuth } from '@/contexts/AuthContext'
import { useNote } from '@/hooks/useNotes'
import { Header } from '@/components/layout/Header'
import { NoteForm } from '@/components/notes/NoteForm'
import { Button } from '@/components/ui/button'
import { renderMarkdown } from '@/lib/markdown'
import { downloadMarkdown } from '@/lib/export'
import { ReplyIndicator } from '@/components/notes/ReplyIndicator'
import { RepostIndicator } from '@/components/notes/RepostIndicator'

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
      <div className="min-h-screen bg-background">
        <Header />
        <main className="container px-4 md:px-6 py-4 md:py-6">
          <div className="max-w-2xl mx-auto text-center">
            <p className="text-destructive mb-4">ノートが見つかりません</p>
            <Link href="/">
              <Button variant="outline">タイムラインに戻る</Button>
            </Link>
          </div>
        </main>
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

  if (isEditing) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <main className="container px-4 md:px-6 py-4 md:py-6">
          <div className="max-w-2xl mx-auto">
            <div className="flex items-center gap-4 mb-6">
              <Button variant="ghost" size="sm" onClick={() => setIsEditing(false)}>
                ← 戻る
              </Button>
              <h1 className="text-2xl font-bold">編集</h1>
            </div>
            <NoteForm note={note} mode="edit" />
          </div>
        </main>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="container px-4 md:px-6 py-4 md:py-6">
        <div className="max-w-2xl mx-auto">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-4">
              <Link href="/">
                <Button variant="ghost" size="sm">
                  ← 戻る
                </Button>
              </Link>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" onClick={() => downloadMarkdown(note)}>
                ダウンロード
              </Button>
              <Button onClick={() => setIsEditing(true)}>編集</Button>
            </div>
          </div>

          <article className="bg-card rounded-lg border border-border p-6">
            {note.reply_to_id && (
              <div className="mb-4">
                <ReplyIndicator replyToId={note.reply_to_id} />
              </div>
            )}

            <div
              className="prose prose-sm sm:prose-base max-w-none"
              dangerouslySetInnerHTML={{ __html: renderMarkdown(note.content) }}
            />

            {note.repost_of_id && <RepostIndicator repostOfId={note.repost_of_id} />}

            <div className="flex items-center justify-between mt-6 pt-4 border-t border-border">
              <p className="text-sm text-muted-foreground">
                {formattedDate}
              </p>
              <div className="flex gap-2">
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-muted-foreground hover:text-foreground"
                  onClick={handleReply}
                >
                  返信
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-muted-foreground hover:text-foreground"
                  onClick={handleQuote}
                >
                  引用
                </Button>
              </div>
            </div>
          </article>
        </div>
      </main>
    </div>
  )
}
