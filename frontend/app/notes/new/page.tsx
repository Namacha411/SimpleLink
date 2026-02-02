'use client'

import { Suspense, useEffect } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { useAuth } from '@/contexts/AuthContext'
import { useNoteIncludingDeleted } from '@/hooks/useNotes'
import { Header } from '@/components/layout/Header'
import { NoteForm } from '@/components/notes/NoteForm'
import { Button } from '@/components/ui/button'
import { getPreview, hasTitle, extractTitle } from '@/lib/markdown'

/**
 * Displays a preview of the note being replied to
 * @param props - Component props
 * @param props.noteId - ID of the note being replied to
 * @returns JSX element showing the reply context
 */
function ReplyContext({ noteId }: { noteId: string }) {
  const { data: note, isLoading } = useNoteIncludingDeleted(noteId)

  if (isLoading) {
    return (
      <div className="mb-4 p-3 border border-border rounded-md bg-muted/30">
        <div className="text-sm text-muted-foreground">読み込み中...</div>
      </div>
    )
  }

  if (!note || note.deleted_at) {
    return (
      <div className="mb-4 p-3 border border-border rounded-md bg-muted/30">
        <div className="text-sm text-muted-foreground">削除されたノートへの返信</div>
      </div>
    )
  }

  const preview = getPreview(note.content)

  return (
    <div className="mb-4 p-3 border border-border rounded-md bg-muted/30">
      <div className="text-xs text-muted-foreground mb-1">返信先:</div>
      <div className="text-sm line-clamp-2">{preview}</div>
    </div>
  )
}

function QuoteContext({ noteId }: { noteId: string }) {
  const { data: note, isLoading } = useNoteIncludingDeleted(noteId)

  if (isLoading) {
    return (
      <div className="mb-4 p-3 border border-border rounded-md bg-muted/30">
        <div className="text-sm text-muted-foreground">読み込み中...</div>
      </div>
    )
  }

  if (!note || note.deleted_at) {
    return (
      <div className="mb-4 p-3 border border-border rounded-md bg-muted/30">
        <div className="text-sm text-muted-foreground">削除されたノートを引用</div>
      </div>
    )
  }

  const isNote = hasTitle(note.content)
  const title = extractTitle(note.content)
  const preview = getPreview(note.content)

  const date = new Date(note.created_at)
  const formattedDate = date.toLocaleDateString('ja-JP', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })

  return (
    <div className="mb-4 p-3 border border-border rounded-md bg-muted/30">
      <div className="text-xs text-muted-foreground mb-1">引用:</div>
      {isNote && title ? (
        <>
          <div className="font-medium text-sm mb-1">{title}</div>
          <div className="text-sm text-muted-foreground line-clamp-2">{preview}</div>
        </>
      ) : (
        <div className="text-sm line-clamp-3 whitespace-pre-wrap">{note.content}</div>
      )}
      <div className="text-xs text-muted-foreground mt-2">{formattedDate}</div>
    </div>
  )
}

function NewNoteContent() {
  const { user, loading } = useAuth()
  const router = useRouter()
  const searchParams = useSearchParams()

  const replyToId = searchParams.get('replyTo') ?? undefined
  const quoteId = searchParams.get('quote') ?? undefined

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login')
    }
  }, [user, loading, router])

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-muted-foreground">読み込み中...</div>
      </div>
    )
  }

  if (!user) {
    return null
  }

  const pageTitle = replyToId ? '返信' : quoteId ? '引用' : '新規ノート'

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="container px-4 md:px-6 py-4 md:py-6">
        <div className="max-w-2xl mx-auto">
          <div className="flex items-center gap-4 mb-6">
            <Link href="/">
              <Button variant="ghost" size="sm">
                ← 戻る
              </Button>
            </Link>
            <h1 className="text-2xl font-bold">{pageTitle}</h1>
          </div>

          {replyToId && <ReplyContext noteId={replyToId} />}
          {quoteId && <QuoteContext noteId={quoteId} />}

          <NoteForm
            mode="create"
            replyToId={replyToId}
            repostOfId={quoteId}
          />
        </div>
      </main>
    </div>
  )
}

export default function NewNotePage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-muted-foreground">読み込み中...</div>
      </div>
    }>
      <NewNoteContent />
    </Suspense>
  )
}
