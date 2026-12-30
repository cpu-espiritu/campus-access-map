// Called daily by the Vercel cron in vercel.json. Supabase pauses free projects
// after about a week without database activity, so this runs two small reads.
const TABLES = ['locations', 'accessibility_features']

async function readOneRow(table) {
  const key = process.env.VITE_SUPABASE_ANON_KEY
  const response = await fetch(
    `${process.env.VITE_SUPABASE_URL}/rest/v1/${table}?select=id&limit=1`,
    {
      headers: { apikey: key, Authorization: `Bearer ${key}` },
      signal: AbortSignal.timeout(8000),
    },
  )
  if (!response.ok) {
    throw new Error(`${table}: Supabase returned ${response.status}`)
  }
}

export async function GET(request) {
  // Vercel sends CRON_SECRET as a bearer token when it runs the cron.
  const secret = process.env.CRON_SECRET
  if (!secret || request.headers.get('authorization') !== `Bearer ${secret}`) {
    return Response.json({ ok: false }, { status: 401 })
  }

  try {
    await Promise.all(TABLES.map(readOneRow))
    return Response.json({ ok: true })
  } catch (error) {
    console.error('Keep-alive failed:', error)
    return Response.json({ ok: false }, { status: 500 })
  }
}
