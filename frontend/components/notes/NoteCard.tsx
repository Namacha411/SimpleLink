'use client'

import { useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { useRouter } from 'next/navigation'
import { MessageCircle, Repeat2, Trash2, Pencil, Calendar } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ConfirmDialog } from '@/components/ui/confirm-dialog'
import type { Note } from '@/types/notes'
import { hasTitle, extractTitle, extractFirstImageUrl } from '@/lib/markdown'
import { MarkdownContent } from './MarkdownContent'
import { ReplyIndicator } from './ReplyIndicator'
import { RepostIndicator } from './RepostIndicator'
import { useDeleteNote } from '@/hooks/useNotes'

interface NoteCardProps {
  note: Note
}

function getRelativeTime(date: Date): string {
  const now = new Date()
  const diffMs = now.getTime() - date.getTime()
  const diffSec = Math.floor(diffMs / 1000)
  const diffMin = Math.floor(diffSec / 60)
  const diffHour = Math.floor(diffMin / 60)
  const diffDay = Math.floor(diffHour / 24)
  const diffWeek = Math.floor(diffDay / 7)
  const diffMonth = Math.floor(diffDay / 30)

  if (diffSec < 60) return 'たった今'
  if (diffMin < 60) return `${diffMin}分前`
  if (diffHour < 24) return `${diffHour}時間前`
  if (diffDay < 7) return `${diffDay}日前`
  if (diffWeek < 4) return `${diffWeek}週間前`
  if (diffMonth < 12) return `${diffMonth}ヶ月前`
  return `${Math.floor(diffMonth / 12)}年前`
}


function ImageThumbnail({ src, alt }: { src: string; alt: string }) {
  return (
    <div className="relative w-16 h-16 flex-shrink-0 rounded overflow-hidden bg-muted">
      <Image
        src={src}
        alt={alt}
        fill
        sizes="64px"
        className="object-cover"
        unoptimized
      />
    </div>
  )
}

export function NoteCard({ note }: NoteCardProps) {
  const router = useRouter()
  const deleteNote = useDeleteNote()
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const isNote = hasTitle(note.content)
  const title = extractTitle(note.content)
  const firstImageUrl = extractFirstImageUrl(note.content)
  const date = new Date(note.created_at)
  const relativeTime = getRelativeTime(date)

  const handleReply = (event: React.MouseEvent) => {
    event.preventDefault()
    event.stopPropagation()
    router.push(`/notes/new?replyTo=${note.id}`)
  }

  const handleQuote = (event: React.MouseEvent) => {
    event.preventDefault()
    event.stopPropagation()
    router.push(`/notes/new?quote=${note.id}`)
  }

  const handleEdit = (event: React.MouseEvent) => {
    event.preventDefault()
    event.stopPropagation()
    router.push(`/notes/${note.id}?edit=true`)
  }

  const handleDelete = (event: React.MouseEvent) => {
    event.preventDefault()
    event.stopPropagation()
    setDeleteDialogOpen(true)
  }

  const confirmDelete = async () => {
    try {
      await deleteNote.mutateAsync(note.id)
      setDeleteDialogOpen(false)
    } catch (error) {
      console.error('Failed to delete note:', error)
    }
  }

  const actionButtons = (
    <div className="flex items-center gap-1">
      <Button
        variant="ghost"
        size="sm"
        className="h-7 px-2 text-xs text-muted-foreground hover:text-foreground gap-1"
        onClick={handleReply}
      >
        <MessageCircle className="w-3.5 h-3.5" />
        <span className="hidden sm:inline">返信</span>
      </Button>
      <Button
        variant="ghost"
        size="sm"
        className="h-7 px-2 text-xs text-muted-foreground hover:text-foreground gap-1"
        onClick={handleQuote}
      >
        <Repeat2 className="w-3.5 h-3.5" />
        <span className="hidden sm:inline">引用</span>
      </Button>
      <Button
        variant="ghost"
        size="sm"
        className="h-7 px-2 text-xs text-muted-foreground hover:text-destructive gap-1"
        onClick={handleDelete}
      >
        <Trash2 className="w-3.5 h-3.5" />
        <span className="hidden sm:inline">削除</span>
      </Button>
    </div>
  )

  if (isNote && title) {
    // Note with title - card style
    return (
      <>
        <div className="bg-card border border-border rounded-lg p-4 mb-3 hover:border-blue-200 transition-colors">
          <Link href={`/notes/${note.id}`} className="block">
            <div className="flex items-start justify-between">
              <div className="flex-1 min-w-0">
                {note.reply_to_id && <ReplyIndicator replyToId={note.reply_to_id} />}
                <h3 className="font-semibold text-base mb-1">{title}</h3>
              </div>
              <Button
                variant="ghost"
                size="icon"
                className="h-7 w-7 text-muted-foreground hover:text-foreground -mt-1 -mr-1 flex-shrink-0"
                onClick={handleEdit}
                aria-label="ノートを編集"
              >
                <Pencil className="w-4 h-4" />
              </Button>
            </div>
            <div className="flex gap-3">
              <div className="text-muted-foreground text-sm mb-2 flex-1 min-w-0">
                <MarkdownContent content={note.content} variant="preview" className="line-clamp-2" />
              </div>
              {firstImageUrl && (
                <ImageThumbnail src={firstImageUrl} alt="画像" />
              )}
            </div>
            {note.repost_of_id && <RepostIndicator repostOfId={note.repost_of_id} />}
          </Link>
          <div className="flex items-center justify-between mt-3 pt-3 border-t border-border">
            <p className="text-xs text-muted-foreground flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5" />
              {relativeTime}
            </p>
            {actionButtons}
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

  // Memo without title - compact style
  return (
    <>
      <div className="bg-card border-l-4 border-l-muted border border-border rounded-lg p-4 mb-3 hover:border-l-blue-300 transition-colors">
        <Link href={`/notes/${note.id}`} className="block">
          <div className="flex items-start justify-between">
            <div className="flex-1 min-w-0">
              {note.reply_to_id && <ReplyIndicator replyToId={note.reply_to_id} />}
              <div className="flex gap-3">
                <div className="text-sm flex-1 min-w-0">
                  <MarkdownContent content={note.content} variant="preview" className="line-clamp-3" />
                </div>
                {firstImageUrl && (
                  <ImageThumbnail src={firstImageUrl} alt="画像" />
                )}
              </div>
            </div>
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7 text-muted-foreground hover:text-foreground -mt-1 -mr-1 flex-shrink-0"
              onClick={handleEdit}
            >
              <Pencil className="w-4 h-4" />
            </Button>
          </div>
          {note.repost_of_id && <RepostIndicator repostOfId={note.repost_of_id} />}
        </Link>
        <div className="flex items-center justify-between mt-3 pt-3 border-t border-border">
          <p className="text-xs text-muted-foreground flex items-center gap-1">
            <Calendar className="w-3.5 h-3.5" />
            {relativeTime}
          </p>
          {actionButtons}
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
