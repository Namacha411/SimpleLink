'use client'

import Link from 'next/link'
import { useRecentTags } from '@/hooks/useTags'

interface RecentTagsProps {
  onTagClick?: (tag: string) => void
  limit?: number
}

export function RecentTags({ onTagClick, limit = 10 }: RecentTagsProps) {
  const { data: tags, isLoading } = useRecentTags(limit)

  if (isLoading || !tags || tags.length === 0) {
    return null
  }

  return (
    <div className="flex flex-wrap gap-2">
      {tags.map((tagInfo) => {
        if (onTagClick) {
          return (
            <button
              key={tagInfo.tag}
              type="button"
              onClick={() => onTagClick(tagInfo.tag)}
              className="inline-flex items-center px-2.5 py-1 text-xs font-medium rounded-full bg-blue-50 text-blue-700 hover:bg-blue-100 transition-colors"
            >
              #{tagInfo.tag}
            </button>
          )
        }

        return (
          <Link
            key={tagInfo.tag}
            href={`/search?q=${encodeURIComponent(tagInfo.tag)}&type=tag`}
            className="inline-flex items-center px-2.5 py-1 text-xs font-medium rounded-full bg-blue-50 text-blue-700 hover:bg-blue-100 transition-colors"
          >
            #{tagInfo.tag}
          </Link>
        )
      })}
    </div>
  )
}
