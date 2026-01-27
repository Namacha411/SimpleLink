import { marked } from 'marked'
import DOMPurify from 'dompurify'

/**
 * Check if content starts with markdown heading.
 *
 * @param content - Markdown content to check
 * @returns true if content contains # heading
 */
export function hasTitle(content: string): boolean {
  return /^#\s+.+/m.test(content)
}

/**
 * Extract title from markdown content.
 *
 * Returns first heading as title.
 *
 * @param content - Markdown content
 * @returns Extracted title or null if not found
 */
export function extractTitle(content: string): string | null {
  const match = content.match(/^#\s+(.+)/m)
  return match ? match[1].trim() : null
}

/**
 * Get preview of content.
 *
 * Removes title and returns first N characters.
 *
 * @param content - Markdown content
 * @param maxLength - Maximum characters for preview
 * @returns Content preview string
 */
export function getPreview(content: string, maxLength: number = 100): string {
  const withoutTitle = content.replace(/^#\s+.+\n?/, '')
  const trimmed = withoutTitle.trim()

  if (trimmed.length <= maxLength) {
    return trimmed
  }

  return trimmed.slice(0, maxLength).trim() + '...'
}

/**
 * Extract first image URL from markdown content.
 *
 * @param content - Markdown content
 * @returns Image URL or null if not found
 */
export function extractFirstImageUrl(content: string): string | null {
  const match = content.match(/!\[.*?\]\((.*?)\)/)
  return match ? match[1] : null
}

/**
 * Render markdown to sanitized HTML.
 *
 * Uses marked for parsing and DOMPurify for XSS protection.
 *
 * @param content - Markdown content to render
 * @returns Sanitized HTML string
 */
export function renderMarkdown(content: string): string {
  const html = marked.parse(content, { async: false }) as string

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
