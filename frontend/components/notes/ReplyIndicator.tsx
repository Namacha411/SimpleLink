'use client'

import { useRouter } from 'next/navigation'
import { MessageCircle } from 'lucide-react'
import { useNoteIncludingDeleted } from '@/hooks/useNotes'
import { hasTitle, extractTitle, getPreview } from '@/lib/markdown'

interface ReplyIndicatorProps {
  replyToId: string
}

export function ReplyIndicator({ replyToId }: ReplyIndicatorProps) {
  const router = useRouter()
  const { data: parentNote, isLoading } = useNoteIncludingDeleted(replyToId)

  if (isLoading) {
    return (
      <div className="text-xs text-muted-foreground mb-2 flex items-center gap-1">
        <MessageCircle className="w-3 h-3" />
        読み込み中...
      </div>
    )
  }

  if (!parentNote || parentNote.deleted_at) {
    return (
      <div className="text-xs text-muted-foreground mb-2 flex items-center gap-1">
        <MessageCircle className="w-3 h-3" />
        削除されたノートへの返信
      </div>
    )
  }

  const isNote = hasTitle(parentNote.content)
  const title = extractTitle(parentNote.content)
  const displayText = isNote && title ? title : getPreview(parentNote.content)

  const handleClick = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    router.push(`/notes/${replyToId}`)
  }

  return (
    <div
      className="text-xs text-blue-500 mb-2 flex items-center gap-1 hover:text-blue-600 transition-colors cursor-pointer"
      onClick={handleClick}
    >
      <MessageCircle className="w-3 h-3" />
      <span className="line-clamp-1">{displayText}</span>
      <span>への返信</span>
    </div>
  )
}
