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

// Render markdown to sanitized HTML
export function renderMarkdown(content: string): string {
  const html = marked.parse(content, { async: false }) as string
  return DOMPurify.sanitize(html)
}
