'use client'

import { ReactNode } from 'react'

interface NoteDialogLayoutProps {
  children: ReactNode
}

export function NoteDialogLayout({ children }: NoteDialogLayoutProps) {
  return (
    <div className="fixed inset-0 bg-black/80 flex items-center justify-center p-4 z-50">
      <div className="bg-background rounded-lg shadow-xl w-full max-w-3xl max-h-[90vh] overflow-auto" role="dialog" aria-modal="true">
        {children}
      </div>
    </div>
  )
}
