import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'GET, POST, PATCH, DELETE, OPTIONS',
}

const MAX_CONTENT_BYTES = 100_000 // 100KB
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

function jsonResponse(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  })
}

function errorResponse(code: string, message: string, status: number) {
  return jsonResponse({ error: { code, message } }, status)
}

/** Parse limit param: must be integer 1–100, default 50 */
function parseLimit(raw: string | null, defaultVal: number): number {
  const n = parseInt(raw ?? String(defaultVal), 10)
  if (isNaN(n) || n < 1) return defaultVal
  return Math.min(n, 100)
}

/** Sanitize DB errors — never expose raw Postgres messages */
function dbError(err: { message?: string; code?: string } | null) {
  const code = err?.code ?? ''
  // PGRST116 = no rows found → 404
  if (code === 'PGRST116') return errorResponse('NOT_FOUND', 'Not found', 404)
  // 23503 = FK violation
  if (code === '23503') return errorResponse('INVALID_INPUT', 'Referenced resource does not exist', 400)
  // 22P02 = invalid UUID / type syntax
  if (code === '22P02') return errorResponse('INVALID_INPUT', 'Invalid ID format', 400)
  return errorResponse('DB_ERROR', 'Database error', 500)
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  const authHeader = req.headers.get('Authorization')
  if (!authHeader) {
    return errorResponse('UNAUTHORIZED', 'Missing authorization header', 401)
  }

  const supabaseUrl = Deno.env.get('SUPABASE_URL')!
  const supabaseAnonKey = Deno.env.get('SUPABASE_ANON_KEY')!

  const supabase = createClient(supabaseUrl, supabaseAnonKey, {
    global: { headers: { Authorization: authHeader } },
  })

  const { data: { user }, error: userError } = await supabase.auth.getUser()
  if (userError || !user) {
    return errorResponse('UNAUTHORIZED', 'Unauthorized', 401)
  }

  // Extract route path after the function name 'api'
  const url = new URL(req.url)
  const fullPath = url.pathname
  const apiIdx = fullPath.lastIndexOf('/api')
  const routePath = apiIdx >= 0 ? fullPath.slice(apiIdx + 4).replace(/\/$/, '') || '/' : '/'

  const parts = routePath.split('/').filter(Boolean)
  const method = req.method

  try {
    // GET /notes — list with cursor pagination
    if (method === 'GET' && parts.length === 1 && parts[0] === 'notes') {
      const limit = parseLimit(url.searchParams.get('limit'), 50)
      // URLSearchParams decodes '+' as space; restore it for timezone offset (+00:00)
      const cursor = url.searchParams.get('cursor')?.replace(' ', '+') ?? null

      let query = supabase
        .from('notes')
        .select('*')
        .is('deleted_at', null)
        .order('created_at', { ascending: false })
        .limit(limit + 1)

      if (cursor) {
        query = query.lt('created_at', cursor)
      }

      const { data, error } = await query
      if (error) return dbError(error)

      const hasMore = data.length > limit
      const rows = hasMore ? data.slice(0, limit) : data
      const nextCursor = hasMore ? rows[rows.length - 1].created_at : null

      return jsonResponse({ data: rows, next_cursor: nextCursor })
    }

    // POST /notes — create
    if (method === 'POST' && parts.length === 1 && parts[0] === 'notes') {
      const body = await req.json()
      const { content, reply_to_id, repost_of_id } = body

      if (!content || typeof content !== 'string' || !content.trim()) {
        return errorResponse('INVALID_INPUT', 'content is required', 400)
      }
      if (new TextEncoder().encode(content).length > MAX_CONTENT_BYTES) {
        return errorResponse('INVALID_INPUT', `content must be under ${MAX_CONTENT_BYTES / 1000}KB`, 400)
      }

      // Validate UUIDs and ownership if provided
      if (reply_to_id && !UUID_RE.test(reply_to_id)) {
        return errorResponse('INVALID_INPUT', 'reply_to_id must be a valid UUID', 400)
      }
      if (repost_of_id && !UUID_RE.test(repost_of_id)) {
        return errorResponse('INVALID_INPUT', 'repost_of_id must be a valid UUID', 400)
      }
      // Verify referenced notes belong to the calling user (prevents UUID oracle)
      if (reply_to_id) {
        const { data: refNote } = await supabase
          .from('notes').select('id').eq('id', reply_to_id).is('deleted_at', null).maybeSingle()
        if (!refNote) return errorResponse('NOT_FOUND', 'reply_to note not found', 404)
      }
      if (repost_of_id) {
        const { data: refNote } = await supabase
          .from('notes').select('id').eq('id', repost_of_id).is('deleted_at', null).maybeSingle()
        if (!refNote) return errorResponse('NOT_FOUND', 'repost_of note not found', 404)
      }

      const insertData: Record<string, unknown> = {
        content: content.trim(),
        user_id: user.id,
      }
      if (reply_to_id) insertData.reply_to_id = reply_to_id
      if (repost_of_id) insertData.repost_of_id = repost_of_id

      const { data, error } = await supabase
        .from('notes')
        .insert(insertData)
        .select()
        .single()

      if (error) return dbError(error)
      return jsonResponse({ data }, 201)
    }

    // GET /notes/:id/replies
    if (method === 'GET' && parts.length === 3 && parts[0] === 'notes' && parts[2] === 'replies') {
      const id = parts[1]
      if (!UUID_RE.test(id)) return errorResponse('INVALID_INPUT', 'Invalid ID format', 400)
      const { data, error } = await supabase.rpc('get_reply_notes', { p_note_id: id })
      if (error) return dbError(error)
      return jsonResponse({ data: data ?? [] })
    }

    // GET /notes/:id/quotes
    if (method === 'GET' && parts.length === 3 && parts[0] === 'notes' && parts[2] === 'quotes') {
      const id = parts[1]
      if (!UUID_RE.test(id)) return errorResponse('INVALID_INPUT', 'Invalid ID format', 400)
      const { data, error } = await supabase.rpc('get_quoting_notes', { p_note_id: id })
      if (error) return dbError(error)
      return jsonResponse({ data: data ?? [] })
    }

    // GET /notes/:id — single note
    if (method === 'GET' && parts.length === 2 && parts[0] === 'notes') {
      const id = parts[1]
      if (!UUID_RE.test(id)) return errorResponse('INVALID_INPUT', 'Invalid ID format', 400)

      const { data, error } = await supabase
        .from('notes')
        .select('*')
        .eq('id', id)
        .is('deleted_at', null)
        .single()

      if (error) return dbError(error)
      return jsonResponse({ data })
    }

    // PATCH /notes/:id — update
    if (method === 'PATCH' && parts.length === 2 && parts[0] === 'notes') {
      const id = parts[1]
      if (!UUID_RE.test(id)) return errorResponse('INVALID_INPUT', 'Invalid ID format', 400)

      const body = await req.json()
      const { content } = body

      if (!content || typeof content !== 'string' || !content.trim()) {
        return errorResponse('INVALID_INPUT', 'content is required', 400)
      }
      if (new TextEncoder().encode(content).length > MAX_CONTENT_BYTES) {
        return errorResponse('INVALID_INPUT', `content must be under ${MAX_CONTENT_BYTES / 1000}KB`, 400)
      }

      const { data, error } = await supabase
        .from('notes')
        .update({ content: content.trim(), updated_at: new Date().toISOString() })
        .eq('id', id)
        .is('deleted_at', null)
        .select()
        .single()

      if (error) return dbError(error)
      return jsonResponse({ data })
    }

    // DELETE /notes/:id — soft delete
    if (method === 'DELETE' && parts.length === 2 && parts[0] === 'notes') {
      const id = parts[1]
      if (!UUID_RE.test(id)) return errorResponse('INVALID_INPUT', 'Invalid ID format', 400)

      const { data: existing, error: fetchError } = await supabase
        .from('notes')
        .select('id')
        .eq('id', id)
        .is('deleted_at', null)
        .single()

      if (fetchError?.code === 'PGRST116' || !existing) {
        return errorResponse('NOT_FOUND', 'Note not found', 404)
      }
      if (fetchError) return dbError(fetchError)

      const { error } = await supabase
        .from('notes')
        .update({ deleted_at: new Date().toISOString() })
        .eq('id', id)

      if (error) return dbError(error)
      return jsonResponse({ data: { id } })
    }

    // GET /search — full-text / tag / date search
    if (method === 'GET' && parts.length === 1 && parts[0] === 'search') {
      const q = url.searchParams.get('q') ?? ''
      const tagsParam = url.searchParams.get('tags') ?? ''
      const dateStart = url.searchParams.get('date_start') ?? null
      const dateEnd = url.searchParams.get('date_end') ?? null
      const operator = url.searchParams.get('operator') === 'OR' ? 'OR' : 'AND'

      const keywords = q.trim() ? q.trim().split(/\s+/).filter(k => !k.startsWith('#')) : []
      const tagKeywords = q.trim() ? q.trim().split(/\s+/).filter(k => k.startsWith('#')).map(k => k.slice(1)) : []
      const explicitTags = tagsParam ? tagsParam.split(',').map(t => t.trim()).filter(Boolean) : []
      const tags = [...new Set([...tagKeywords, ...explicitTags])]

      if (keywords.length === 0 && tags.length === 0 && !dateStart && !dateEnd) {
        return errorResponse('INVALID_INPUT', 'At least one of q, tags, date_start, or date_end is required', 400)
      }

      const { data, error } = await supabase.rpc('search_notes_advanced', {
        p_keywords: keywords,
        p_tags: tags,
        p_date_start: dateStart,
        p_date_end: dateEnd,
        p_operator: operator,
      })

      if (error) return dbError(error)
      return jsonResponse({ data: data ?? [] })
    }

    // GET /tags — recent tags
    if (method === 'GET' && parts.length === 1 && parts[0] === 'tags') {
      const limit = parseLimit(url.searchParams.get('limit'), 20)

      const { data, error } = await supabase.rpc('get_recent_tags', {
        p_user_id: user.id,
        p_limit: limit,
      })

      if (error) return dbError(error)
      return jsonResponse({ data: data ?? [] })
    }

    return errorResponse('NOT_FOUND', 'Endpoint not found', 404)
  } catch (e) {
    console.error('Unhandled error:', e)
    return errorResponse('INTERNAL_ERROR', 'Internal server error', 500)
  }
})
