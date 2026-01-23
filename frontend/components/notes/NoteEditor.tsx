'use client'

import { useEditor, EditorContent } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import Placeholder from '@tiptap/extension-placeholder'
import Image from '@tiptap/extension-image'
import { useEffect, useRef, useCallback } from 'react'
import { Paperclip, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useFileUpload } from '@/hooks/useFileUpload'
import { validateFile } from '@/lib/storage'

interface NoteEditorProps {
  content: string
  onChange: (content: string) => void
  placeholder?: string
  autoFocus?: boolean
}

export function NoteEditor({
  content,
  onChange,
  placeholder = 'ノートを入力...',
  autoFocus = false,
}: NoteEditorProps) {
  const fileInputRef = useRef<HTMLInputElement>(null)
  const contentRef = useRef(content)
  const { upload, isUploading, error, clearError } = useFileUpload()

  useEffect(() => {
    contentRef.current = content
  }, [content])

  const insertMarkdown = useCallback((markdown: string) => {
    const currentContent = contentRef.current
    onChange(currentContent + (currentContent.endsWith('\n') || currentContent === '' ? '' : '\n') + markdown + '\n')
  }, [onChange])

  const handleFileUpload = useCallback(async (file: File) => {
    const result = await upload(file)
    if (result.success && result.markdown) {
      insertMarkdown(result.markdown)
    }
  }, [upload, insertMarkdown])

  const handleFiles = useCallback(async (files: FileList | File[]) => {
    const fileArray = Array.from(files)
    for (const file of fileArray) {
      await handleFileUpload(file)
    }
  }, [handleFileUpload])

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: {
          levels: [1, 2, 3],
        },
      }),
      Placeholder.configure({
        placeholder,
      }),
      Image.configure({
        inline: true,
        allowBase64: false,
      }),
    ],
    content,
    editorProps: {
      attributes: {
        class:
          'prose prose-sm sm:prose-base max-w-none focus:outline-none min-h-[200px] px-4 py-3',
      },
      handleDrop: (view, event, _slice, moved) => {
        if (moved || !event.dataTransfer?.files?.length) {
          return false
        }

        const files = Array.from(event.dataTransfer.files)
        const validFiles = files.filter((file) => validateFile(file).valid)

        if (validFiles.length > 0) {
          event.preventDefault()
          handleFiles(validFiles)
          return true
        }

        return false
      },
      handlePaste: (view, event) => {
        const items = event.clipboardData?.items
        if (!items) return false

        const files: File[] = []
        for (let i = 0; i < items.length; i++) {
          const item = items[i]
          if (item.kind === 'file') {
            const file = item.getAsFile()
            if (file && validateFile(file).valid) {
              files.push(file)
            }
          }
        }

        if (files.length > 0) {
          event.preventDefault()
          handleFiles(files)
          return true
        }

        return false
      },
    },
    onUpdate: ({ editor }) => {
      // Get plain text for storage (markdown-like)
      onChange(editor.getText())
    },
    autofocus: autoFocus,
    immediatelyRender: false,
  })

  // Sync external content changes
  useEffect(() => {
    if (editor && content !== editor.getText()) {
      editor.commands.setContent(content)
    }
  }, [content, editor])

  // Clear error after a timeout
  useEffect(() => {
    if (error) {
      const timer = setTimeout(clearError, 5000)
      return () => clearTimeout(timer)
    }
  }, [error, clearError])

  const handleFileButtonClick = () => {
    fileInputRef.current?.click()
  }

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (files && files.length > 0) {
      handleFiles(files)
    }
    // Reset input to allow selecting the same file again
    e.target.value = ''
  }

  return (
    <div className="border border-input rounded-md bg-background">
      {/* Toolbar */}
      <div className="flex items-center gap-2 px-3 py-2 border-b border-input">
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={handleFileButtonClick}
          disabled={isUploading}
          className="h-8 px-2 text-muted-foreground hover:text-foreground"
        >
          {isUploading ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Paperclip className="w-4 h-4" />
          )}
          <span className="ml-1 text-xs">添付</span>
        </Button>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/gif,image/webp,application/pdf,audio/mpeg,audio/wav,audio/ogg,audio/webm,video/mp4,video/webm,video/ogg"
          onChange={handleFileInputChange}
          className="hidden"
          multiple
        />
        {isUploading && (
          <span className="text-xs text-muted-foreground">アップロード中...</span>
        )}
      </div>

      {/* Error message */}
      {error && (
        <div className="px-3 py-2 bg-destructive/10 text-destructive text-sm">
          {error}
        </div>
      )}

      {/* Editor */}
      <EditorContent editor={editor} />
    </div>
  )
}
