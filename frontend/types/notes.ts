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

export interface CreateNoteInput {
  content: string
  reply_to_id?: string
  repost_of_id?: string
}

export interface UpdateNoteInput {
  content: string
}
