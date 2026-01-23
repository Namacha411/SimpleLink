import { marked } from 'marked'
import DOMPurify from 'dompurify'

// Check if content starts with a markdown heading (# Title)
export function hasTitle(content: string): boolean {
  return /^#\s+.+/m.test(content)
}

// Extract the title from content (first # heading)
export function extractTitle(content: string): string | null {
  const match = content.match(/^#\s+(.+)/m)
  return match ? match[1].trim() : null
}

// Get a preview of the content (first 100 chars, excluding title)
export function getPreview(content: string, maxLength: number = 100): string {
  // Remove the title line if present
  const withoutTitle = content.replace(/^#\s+.+\n?/, '')
  const trimmed = withoutTitle.trim()

  if (trimmed.length <= maxLength) {
    return trimmed
  }

  return trimmed.slice(0, maxLength).trim() + '...'
}

// Extract the first image URL from markdown content
export function extractFirstImageUrl(content: string): string | null {
  // Match markdown image syntax: ![alt](url)
  const match = content.match(/!\[.*?\]\((.*?)\)/)
  return match ? match[1] : null
}

// Render markdown to sanitized HTML
export function renderMarkdown(content: string): string {
  const html = marked.parse(content, { async: false }) as string

  // Configure DOMPurify to allow images and media
  return DOMPurify.sanitize(html, {
    ALLOWED_TAGS: [
      'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
      'p', 'br', 'hr',
      'ul', 'ol', 'li',
      'blockquote', 'pre', 'code',
      'strong', 'em', 'del', 's',
      'a', 'img',
      'table', 'thead', 'tbody', 'tr', 'th', 'td',
    ],
    ALLOWED_ATTR: [
      'href', 'title', 'target', 'rel',
      'src', 'alt', 'width', 'height',
      'class',
    ],
    ALLOW_DATA_ATTR: false,
  })
}
