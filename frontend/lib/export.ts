import JSZip from 'jszip'
import type { Note } from '@/types/notes'
import { extractTitle } from './markdown'

/**
 * Sanitize filename for file system compatibility.
 *
 * Removes invalid characters and replaces spaces with underscores.
 *
 * @param name - Original filename
 * @returns Sanitized filename
 */
export function sanitizeFileName(name: string): string {
  return name
    .replace(/[<>:"/\\|?*]/g, '_')
    .replace(/\s+/g, '_')
    .slice(0, 100)
}

/**
 * Generate filename from note.
 *
 * Uses extracted title if available, otherwise uses timestamp.
 *
 * @param note - Note object
 * @returns Markdown filename
 */
export function generateFileName(note: Note): string {
  const title = extractTitle(note.content)
  const date = new Date(note.created_at)
  const dateStr = date.toISOString().slice(0, 10)
  const timeStr = date.toISOString().slice(11, 19).replace(/:/g, '')

  if (title) {
    return `${sanitizeFileName(title)}.md`
  }
  return `${dateStr}_${timeStr}.md`
}

/**
 * Convert note to markdown string with optional frontmatter.
 *
 * @param note - Note object
 * @param includeFrontmatter - Whether to include YAML frontmatter
 * @returns Markdown string representation
 */
export function noteToMarkdown(note: Note, includeFrontmatter: boolean = true): string {
  if (!includeFrontmatter) {
    return note.content
  }

  const frontmatter = [
    '---',
    `id: ${note.id}`,
    `created_at: ${note.created_at}`,
    `updated_at: ${note.updated_at}`,
    note.reply_to_id ? `reply_to_id: ${note.reply_to_id}` : null,
    note.repost_of_id ? `repost_of_id: ${note.repost_of_id}` : null,
    '---',
    '',
  ].filter(Boolean).join('\n')

  return frontmatter + note.content
}

/**
 * Convert multiple notes to ZIP archive blob.
 *
 * Handles duplicate filenames by appending counter.
 *
 * @param notes - Array of notes to export
 * @returns Promise resolving to ZIP blob
 */
export async function notesToZip(notes: Note[]): Promise<Blob> {
  const zip = new JSZip()
  const fileNameCounts: Record<string, number> = {}

  for (const note of notes) {
    let fileName = generateFileName(note)

    if (fileNameCounts[fileName]) {
      const baseName = fileName.replace('.md', '')
      fileNameCounts[fileName]++
      fileName = `${baseName}_${fileNameCounts[fileName]}.md`
    } else {
      fileNameCounts[fileName] = 1
    }

    const content = noteToMarkdown(note)
    zip.file(fileName, content)
  }

  return zip.generateAsync({ type: 'blob' })
}

/**
 * Trigger browser download for blob.
 *
 * Creates temporary anchor element to initiate download.
 *
 * @param blob - Blob to download
 * @param fileName - Filename for download
 */
export function downloadBlob(blob: Blob, fileName: string): void {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = fileName
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}

/**
 * Download single note as markdown file.
 *
 * @param note - Note to download
 */
export function downloadMarkdown(note: Note): void {
  const content = noteToMarkdown(note)
  const blob = new Blob([content], { type: 'text/markdown' })
  const fileName = generateFileName(note)
  downloadBlob(blob, fileName)
}
