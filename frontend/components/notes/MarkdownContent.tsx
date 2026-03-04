'use client'

import React from 'react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { cn } from '@/lib/utils'
import { extractTitle, hasTitle } from '@/lib/markdown'
import Link from 'next/link'

interface MarkdownContentProps {
  content: string
  variant?: 'full' | 'preview'
  className?: string
}

export function MarkdownContent({
  content,
  variant = 'full',
  className,
}: MarkdownContentProps) {
  // For preview mode, remove title line and truncate
  let processedContent = content
  if (variant === 'preview') {
    if (hasTitle(content)) {
      const lines = content.split('\n')
      processedContent = lines.slice(1).join('\n').trim()
    }
    // Truncate to ~500 chars for preview
    if (processedContent.length > 500) {
      processedContent = processedContent.substring(0, 500) + '...'
    }
  }

  // Process text nodes to detect and linkify hashtags (only in full mode)
  const processTextWithHashtags = (text: string) => {
    // In preview mode, don't create links to avoid nested <a> tags
    if (variant === 'preview') {
      return text
    }

    // Hashtag pattern: #タグ
    // Define inside function to avoid lastIndex issues with global regex
    const hashtagPattern = /#[\w\u3040-\u309F\u30A0-\u30FF\u4E00-\u9FFF]+/g

    const parts: React.ReactNode[] = []
    let lastIndex = 0
    let match: RegExpExecArray | null

    while ((match = hashtagPattern.exec(text)) !== null) {
      // Add text before hashtag
      if (match.index > lastIndex) {
        parts.push(text.substring(lastIndex, match.index))
      }

      // Add hashtag as link (only in full mode)
      const hashtag = match[0]
      const tag = hashtag.substring(1) // Remove '#'
      parts.push(
        <Link
          key={`${match.index}-${tag}`}
          href={`/search?q=${encodeURIComponent(hashtag)}`}
          className="text-primary hover:underline"
          onClick={(event) => event.stopPropagation()}
        >
          {hashtag}
        </Link>
      )

      lastIndex = match.index + hashtag.length
    }

    // Add remaining text
    if (lastIndex < text.length) {
      parts.push(text.substring(lastIndex))
    }

    return parts.length > 0 ? parts : text
  }

  return (
    <div
      className={cn(
        variant === 'full'
          ? 'prose prose-sm sm:prose-base max-w-none dark:prose-invert'
          : 'line-clamp-3',
        className
      )}
    >
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          // In preview mode, render headings as normal text
          h1: ({ children }) =>
            variant === 'preview' ? <span>{children}</span> : <h1>{children}</h1>,
          h2: ({ children }) =>
            variant === 'preview' ? <span>{children}</span> : <h2>{children}</h2>,
          h3: ({ children }) =>
            variant === 'preview' ? <span>{children}</span> : <h3>{children}</h3>,
          h4: ({ children }) =>
            variant === 'preview' ? <span>{children}</span> : <h4>{children}</h4>,
          h5: ({ children }) =>
            variant === 'preview' ? <span>{children}</span> : <h5>{children}</h5>,
          h6: ({ children }) =>
            variant === 'preview' ? <span>{children}</span> : <h6>{children}</h6>,

          // Prevent nested <a> tags in preview mode (NoteCard wraps card in <Link>)
          a: ({ href, children, onClick, ...props }) => {
            if (variant === 'preview') {
              return <span>{children}</span>
            }

            const isExternal = typeof href === 'string' && /^https?:\/\//.test(href)

            return (
              <a
                href={href}
                {...props}
                target={isExternal ? '_blank' : undefined}
                rel={isExternal ? 'noopener noreferrer' : undefined}
                onClick={(e) => {
                  e.stopPropagation()
                  onClick?.(e)
                }}
              >
                {children}
              </a>
            )
          },

          // Hide images in preview mode
          img: ({ src, alt }) =>
            variant === 'preview' ? null : <img src={src} alt={alt} />,

          // Process text nodes for hashtags
          p: ({ children }) => {
            const processedChildren = React.Children.map(children, (child) => {
              if (typeof child === 'string') {
                return processTextWithHashtags(child)
              }
              return child
            })
            return variant === 'preview' ? (
              <span>{processedChildren}</span>
            ) : (
              <p>{processedChildren}</p>
            )
          },

          // Process other text-containing elements
          li: ({ children }) => {
            const processedChildren = React.Children.map(children, (child) => {
              if (typeof child === 'string') {
                return processTextWithHashtags(child)
              }
              return child
            })
            return <li>{processedChildren}</li>
          },

          strong: ({ children }) => {
            const processedChildren = React.Children.map(children, (child) => {
              if (typeof child === 'string') {
                return processTextWithHashtags(child)
              }
              return child
            })
            return <strong>{processedChildren}</strong>
          },

          em: ({ children }) => {
            const processedChildren = React.Children.map(children, (child) => {
              if (typeof child === 'string') {
                return processTextWithHashtags(child)
              }
              return child
            })
            return <em>{processedChildren}</em>
          },
        }}
      >
        {processedContent}
      </ReactMarkdown>
    </div>
  )
}
