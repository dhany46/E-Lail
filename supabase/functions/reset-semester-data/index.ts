import { createClient } from 'npm:@supabase/supabase-js@2.90.1'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
}

const jsonResponse = (body: unknown, status = 200) => new Response(JSON.stringify(body), {
  status,
  headers: { ...corsHeaders, 'Content-Type': 'application/json' },
})

const safeEqual = (left: string, right: string) => {
  const leftBytes = new TextEncoder().encode(left)
  const rightBytes = new TextEncoder().encode(right)
  if (leftBytes.length !== rightBytes.length) return false

  let difference = 0
  for (let index = 0; index < leftBytes.length; index += 1) {
    difference |= leftBytes[index] ^ rightBytes[index]
  }
  return difference === 0
}

Deno.serve(async (request) => {
  if (request.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders })
  if (request.method !== 'POST') return jsonResponse({ error: 'METHOD_NOT_ALLOWED' }, 405)

  try {
    const { action, academicYear, semester, confirmation = '', pin = '' } = await request.json()

    if (!['preview', 'reset'].includes(action)) return jsonResponse({ error: 'INVALID_ACTION' }, 400)

    const supabaseUrl = Deno.env.get('SUPABASE_URL')
    const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')
    const resetPin = Deno.env.get('SEMESTER_RESET_PIN')

    if (!supabaseUrl || !serviceRoleKey) return jsonResponse({ error: 'SERVER_NOT_CONFIGURED' }, 500)

    if (action === 'reset') {
      if (!resetPin || resetPin.length < 10) return jsonResponse({ error: 'RESET_PIN_NOT_CONFIGURED' }, 500)
      if (!safeEqual(String(pin), resetPin)) return jsonResponse({ error: 'INVALID_RESET_PIN' }, 403)

      const requiredConfirmation = `HAPUS ${academicYear} ${String(semester).toUpperCase()}`
      if (confirmation !== requiredConfirmation) return jsonResponse({ error: 'INVALID_CONFIRMATION' }, 400)
    }

    const adminClient = createClient(supabaseUrl, serviceRoleKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    })
    const rpcName = action === 'preview' ? 'preview_semester_reset' : 'reset_semester_data'
    const { data, error } = await adminClient.rpc(rpcName, {
      p_academic_year: academicYear,
      p_semester: semester,
    })

    if (error) {
      const status = error.code === '57014' ? 504 : 400
      return jsonResponse({ error: error.message, code: error.code }, status)
    }
    return jsonResponse({ data })
  } catch (error) {
    return jsonResponse({ error: error instanceof Error ? error.message : 'UNEXPECTED_ERROR' }, 400)
  }
})
