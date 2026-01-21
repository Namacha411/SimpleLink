'use client'

import { useRouter } from 'next/navigation'
import { useNoteIncludingDeleted } from '@/hooks/useNotes'
import { getPreview, hasTitle, extractTitle } from '@/lib/markdown'

interface RepostIndicatorProps {
  repostOfId: string
}

export function RepostIndicator({ repostOfId }: RepostIndicatorProps) {
  const router = useRouter()
  const { data: originalNote, isLoading } = useNoteIncludingDeleted(repostOfId)

  if (isLoading) {
    return (
      <div className="mt-3 p-3 border border-border rounded-md bg-muted/30">
        <div className="text-sm text-muted-foreground">読み込み中...</div>
      </div>
    )
  }

  if (!originalNote) {
    return (
      <div className="mt-3 p-3 border border-border rounded-md bg-muted/30">
        <div className="text-sm text-muted-foreground">削除されたノート</div>
      </div>
    )
  }

  if (originalNote.deleted_at) {
    return (
      <div className="mt-3 p-3 border border-border rounded-md bg-muted/30">
        <div className="text-sm text-muted-foreground">削除されたノート</div>
      </div>
    )
  }

  const isNote = hasTitle(originalNote.content)
  const title = extractTitle(originalNote.content)
  const preview = getPreview(originalNote.content)

  const date = new Date(originalNote.created_at)
  const formattedDate = date.toLocaleDateString('ja-JP', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })

  const handleClick = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    router.push(`/notes/${repostOfId}`)
  }

  return (
    <div
      className="mt-3 p-3 border border-border rounded-md bg-muted/30 hover:bg-muted/50 transition-colors cursor-pointer"
      onClick={handleClick}
    >
      {isNote && title ? (
        <>
          <div className="font-medium text-sm mb-1">{title}</div>
          <div className="text-sm text-muted-foreground line-clamp-2">{preview}</div>
        </>
      ) : (
        <div className="text-sm line-clamp-3 whitespace-pre-wrap">{originalNote.content}</div>
      )}
      <div className="text-xs text-muted-foreground mt-2">{formattedDate}</div>
    </div>
  )
}
