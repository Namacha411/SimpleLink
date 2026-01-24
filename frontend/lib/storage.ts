import { createClient } from '@/lib/supabase'

export const BUCKET_NAME = 'note-attachments'

export type FileCategory = 'image' | 'pdf' | 'audio' | 'video'

interface FileConfig {
  mimeTypes: string[]
  maxSize: number // in bytes
  category: FileCategory
}

const FILE_CONFIGS: FileConfig[] = [
  {
    category: 'image',
    mimeTypes: ['image/jpeg', 'image/png', 'image/gif', 'image/webp'],
    maxSize: 10 * 1024 * 1024, // 10MB
  },
  {
    category: 'pdf',
    mimeTypes: ['application/pdf'],
    maxSize: 20 * 1024 * 1024, // 20MB
  },
  {
    category: 'audio',
    mimeTypes: ['audio/mpeg', 'audio/wav', 'audio/ogg', 'audio/webm'],
    maxSize: 50 * 1024 * 1024, // 50MB
  },
  {
    category: 'video',
    mimeTypes: ['video/mp4', 'video/webm', 'video/ogg'],
    maxSize: 100 * 1024 * 1024, // 100MB
  },
]

export interface ValidationResult {
  valid: boolean
  error?: string
  category?: FileCategory
  maxSize?: number
}

export function validateFile(file: File): ValidationResult {
  const config = FILE_CONFIGS.find((c) => c.mimeTypes.includes(file.type))

  if (!config) {
    const supportedTypes = FILE_CONFIGS.flatMap((c) => c.mimeTypes).join(', ')
    return {
      valid: false,
      error: `サポートされていないファイル形式です。対応形式: ${supportedTypes}`,
    }
  }

  if (file.size > config.maxSize) {
    const maxSizeMB = config.maxSize / (1024 * 1024)
    return {
      valid: false,
      error: `ファイルサイズが大きすぎます。${config.category}の最大サイズは${maxSizeMB}MBです。`,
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

export function getFileCategory(mimeType: string): FileCategory | null {
  const config = FILE_CONFIGS.find((c) => c.mimeTypes.includes(mimeType))
  return config?.category ?? null
}

export function generateMarkdownForFile(
  filename: string,
  url: string,
  category: FileCategory
): string {
  if (category === 'image') {
    return `![${filename}](${url})`
  }
  // PDF, audio, video are rendered as links
  return `[${filename}](${url})`
}

function generateUniqueFilename(originalName: string): string {
  const timestamp = Date.now()
  const randomStr = Math.random().toString(36).substring(2, 8)
  const lastDotIndex = originalName.lastIndexOf('.')
  const ext = lastDotIndex > 0 ? originalName.slice(lastDotIndex + 1).toLowerCase() : ''
  // Supabase Storage only supports ASCII characters in paths
  // Use timestamp and random string as the main identifier
  return ext ? `file_${timestamp}_${randomStr}.${ext}` : `file_${timestamp}_${randomStr}`
}

export interface UploadResult {
  success: boolean
  url?: string
  markdown?: string
  error?: string
}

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
    return { success: false, error: `アップロードに失敗しました: ${error.message}` }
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
