import type { CreateNoteInput } from '@/types/notes'

/**
 * Parsed markdown file with frontmatter and content.
 */
interface ParsedNote {
  content: string
  frontmatter: {
    id?: string
    created_at?: string
    updated_at?: string
    reply_to_id?: string
    repost_of_id?: string
  } | null
}

/**
 * Parse YAML frontmatter from markdown content.
 *
 * Extracts metadata between --- delimiters.
 *
 * @param content - Full markdown content with optional frontmatter
 * @returns Parsed content and frontmatter object
 */
function parseFrontmatter(content: string): ParsedNote {
  const frontmatterRegex = /^---\n([\s\S]*?)\n---\n/
  const match = content.match(frontmatterRegex)

  if (!match) {
    return { content, frontmatter: null }
  }

  const frontmatterStr = match[1]
  const frontmatter: ParsedNote['frontmatter'] = {}

  for (const line of frontmatterStr.split('\n')) {
    const [key, ...valueParts] = line.split(':')
    if (key && valueParts.length > 0) {
      const value = valueParts.join(':').trim()
      if (value) {
        (frontmatter as Record<string, string>)[key.trim()] = value
      }
    }
  }

  const contentWithoutFrontmatter = content.replace(frontmatterRegex, '')

  return {
    content: contentWithoutFrontmatter,
    frontmatter,
  }
}

/**
 * Parse markdown file content to note input.
 *
 * Extracts and parses frontmatter, returns only content.
 *
 * @param fileContent - Raw markdown file content
 * @returns CreateNoteInput with parsed content
 */
export function parseMarkdownFile(fileContent: string): CreateNoteInput {
  const { content } = parseFrontmatter(fileContent)

  return {
    content: content.trim(),
  }
}

/**
 * Read file as text asynchronously.
 *
 * @param file - File to read
 * @returns Promise resolving to file text content
 */
export async function readFileAsText(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result as string)
    reader.onerror = () => reject(reader.error)
    reader.readAsText(file)
  })
}

/**
 * Parse multiple markdown files for import.
 *
 * Only processes .md and .txt files.
 *
 * @param files - Array of files to parse
 * @returns Promise resolving to array of CreateNoteInput objects
 */
export async function parseMultipleFiles(files: File[]): Promise<CreateNoteInput[]> {
  const results: CreateNoteInput[] = []

  for (const file of files) {
    if (!file.name.endsWith('.md') && !file.name.endsWith('.txt')) {
      continue
    }

    try {
      const content = await readFileAsText(file)
      const parsed = parseMarkdownFile(content)
      if (parsed.content) {
        results.push(parsed)
      }
    } catch (error) {
      console.error(`Failed to parse file: ${file.name}`, error)
    }
  }

  return results
}
