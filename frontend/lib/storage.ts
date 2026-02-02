import { createClient } from '@/lib/supabase'

export const BUCKET_NAME = 'note-attachments'

/**
 * Supported file categories for upload.
 */
export type FileCategory = 'image' | 'pdf' | 'audio' | 'video'

/**
 * File configuration with allowed MIME types and size limits.
 */
interface FileConfig {
  mimeTypes: string[]
  maxSize: number
  category: FileCategory
}

const FILE_CONFIGS: FileConfig[] = [
  {
    category: 'image',
    mimeTypes: ['image/jpeg', 'image/png', 'image/gif', 'image/webp'],
    maxSize: 10 * 1024 * 1024,
  },
  {
    category: 'pdf',
    mimeTypes: ['application/pdf'],
    maxSize: 20 * 1024 * 1024,
  },
  {
    category: 'audio',
    mimeTypes: ['audio/mpeg', 'audio/wav', 'audio/ogg', 'audio/webm'],
    maxSize: 50 * 1024 * 1024,
  },
  {
    category: 'video',
    mimeTypes: ['video/mp4', 'video/webm', 'video/ogg'],
    maxSize: 100 * 1024 * 1024,
  },
]

/**
 * Result of file validation.
 */
export interface ValidationResult {
  valid: boolean
  error?: string
  category?: FileCategory
  maxSize?: number
}

/**
 * Validate file type and size.
 *
 * @param file - File to validate
 * @returns Validation result with category and max size if valid
 */
export function validateFile(file: File): ValidationResult {
  const config = FILE_CONFIGS.find((c) => c.mimeTypes.includes(file.type))

  if (!config) {
    const supportedTypes = FILE_CONFIGS.flatMap((c) => c.mimeTypes).join(', ')
    return {
      valid: false,
      error: `Unsupported file format. Supported types: ${supportedTypes}`,
    }
  }

  if (file.size > config.maxSize) {
    const maxSizeMB = config.maxSize / (1024 * 1024)
    return {
      valid: false,
      error: `File too large. Maximum size for ${config.category} is ${maxSizeMB}MB.`,
      category: config.category,
      maxSize: config.maxSize,
    }
  }

  return {
    valid: true,
    category: config.category,
    maxSize: config.maxSize,
  }
}

/**
 * Get file category from MIME type.
 *
 * @param mimeType - MIME type string
 * @returns File category or null if not supported
 */
export function getFileCategory(mimeType: string): FileCategory | null {
  const config = FILE_CONFIGS.find((c) => c.mimeTypes.includes(mimeType))
  return config?.category ?? null
}

/**
 * Generate markdown syntax for file embedding.
 *
 * Images are rendered inline, other files as links.
 *
 * @param filename - Original file name
 * @param url - Public URL of uploaded file
 * @param category - File category
 * @returns Markdown string for embedding the file
 */
export function generateMarkdownForFile(
  filename: string,
  url: string,
  category: FileCategory
): string {
  if (category === 'image') {
    return `![${filename}](${url})`
  }
  return `[${filename}](${url})`
}

/**
 * Generate unique filename with timestamp and random string.
 *
 * Ensures uniqueness and ASCII-only characters for Supabase Storage.
 *
 * @param originalName - Original file name
 * @returns Unique filename with extension
 */
function generateUniqueFilename(originalName: string): string {
  const timestamp = Date.now()
  const randomStr = Math.random().toString(36).substring(2, 8)
  const lastDotIndex = originalName.lastIndexOf('.')
  const ext = lastDotIndex > 0 ? originalName.slice(lastDotIndex + 1).toLowerCase() : ''
  return ext ? `file_${timestamp}_${randomStr}.${ext}` : `file_${timestamp}_${randomStr}`
}

/**
 * Result of file upload operation.
 */
export interface UploadResult {
  success: boolean
  url?: string
  markdown?: string
  error?: string
}

/**
 * Upload file to Supabase Storage.
 *
 * @param file - File to upload
 * @param userId - User ID for folder path
 * @returns Upload result with URL and markdown if successful
 */
export async function uploadFile(
  file: File,
  userId: string
): Promise<UploadResult> {
  const validation = validateFile(file)
  if (!validation.valid) {
    return { success: false, error: validation.error }
  }

  const supabase = createClient()
  const filename = generateUniqueFilename(file.name)
  const path = `${userId}/${filename}`

  const { error } = await supabase.storage
    .from(BUCKET_NAME)
    .upload(path, file, {
      cacheControl: '3600',
      upsert: false,
    })

  if (error) {
    console.error('Upload error:', error)
    return { success: false, error: `Upload failed: ${error.message}` }
  }

  const { data: urlData } = supabase.storage
    .from(BUCKET_NAME)
    .getPublicUrl(path)

  const markdown = generateMarkdownForFile(
    file.name,
    urlData.publicUrl,
    validation.category!
  )

  return {
    success: true,
    url: urlData.publicUrl,
    markdown,
  }
}
