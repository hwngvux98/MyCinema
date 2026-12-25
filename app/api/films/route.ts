import { NextResponse, type NextRequest } from 'next/server'
import { parseBrowse } from '@/lib/normalize'
import { browse, search } from '@/lib/tmdb'

export async function GET(req: NextRequest) {
  const p = Object.fromEntries(req.nextUrl.searchParams)
  const kind = p.kind === 'tv' ? 'tv' : 'movie'
  const q = parseBrowse(kind, p)
  const text = p.q?.trim().slice(0, 100)
  try {
    return NextResponse.json(text ? await search(text, q.page) : await browse(kind, q))
  } catch {
    return NextResponse.json({ error: 'TMDB' }, { status: 502 })
  }
}
