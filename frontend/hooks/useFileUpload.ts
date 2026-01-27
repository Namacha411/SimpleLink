import { useState, useCallback } from 'react'
import { createClient } from '@/lib/supabase'
import { uploadFile, validateFile, type UploadResult } from '@/lib/storage'

/**
 * Return type for useFileUpload hook.
 */
interface UseFileUploadReturn {
  upload: (file: File) => Promise<UploadResult>
  isUploading: boolean
  error: string | null
  clearError: () => void
}

/**
 * Hook for file upload functionality.
 *
 * Provides file upload with validation, authentication check, and error handling.
 *
 * @returns Upload state and functions
 */
export function useFileUpload(): UseFileUploadReturn {
  const [isUploading, setIsUploading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const clearError = useCallback(() => {
    setError(null)
  }, [])

  const upload = useCallback(async (file: File): Promise<UploadResult> => {
    setError(null)

    const validation = validateFile(file)
    if (!validation.valid) {
      setError(validation.error!)
      return { success: false, error: validation.error }
    }

    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      const authError = 'Authentication required to upload files'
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
      const errorMessage = err instanceof Error ? err.message : 'Upload failed'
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
