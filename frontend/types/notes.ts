/**
 * Database note record.
 *
 * Represents a single note with content, metadata, and timestamps.
 */
export interface Note {
  id: string
  user_id: string
  content: string
  reply_to_id: string | null
  repost_of_id: string | null
  created_at: string
  updated_at: string
  deleted_at: string | null
}

/**
 * Input for creating a new note.
 *
 * Excludes auto-generated fields like id and timestamps.
 */
export interface CreateNoteInput {
  content: string
  reply_to_id?: string
  repost_of_id?: string
}

/**
 * Input for updating an existing note.
 *
 * Only allows content modification.
 */
export interface UpdateNoteInput {
  content: string
}
