import { useState, useCallback } from 'react'
import { createClient } from '@/lib/supabase'
import { uploadFile, validateFile, type UploadResult } from '@/lib/storage'

interface UseFileUploadReturn {
  upload: (file: File) => Promise<UploadResult>
  isUploading: boolean
  error: string | null
  clearError: () => void
}

export function useFileUpload(): UseFileUploadReturn {
  const [isUploading, setIsUploading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const clearError = useCallback(() => {
    setError(null)
  }, [])

  const upload = useCallback(async (file: File): Promise<UploadResult> => {
    setError(null)

    // Validate file first
    const validation = validateFile(file)
    if (!validation.valid) {
      setError(validation.error!)
      return { success: false, error: validation.error }
    }

    // Check authentication
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      const authError = 'ファイルをアップロードするにはログインが必要です'
      setError(authError)
      return { success: false, error: authError }
    }

    setIsUploading(true)

    try {
      const result = await uploadFile(file, user.id)

      if (!result.success) {
        setError(result.error!)
      }

      return result
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'アップロードに失敗しました'
      setError(errorMessage)
      return { success: false, error: errorMessage }
    } finally {
      setIsUploading(false)
    }
  }, [])

  return {
    upload,
    isUploading,
    error,
    clearError,
  }
}
