import 'server-only'
import { unstable_cache } from 'next/cache'
import { cache } from 'react'
import { DEFAULT_COLOR, dominant, readable } from './color'
import { image, nextEpisode, toFilm, type RawFilm } from './normalize'
import type { Browse, Episode, EpisodeRef, Film, FilmDetail, Kind, Page } from './types'

const HOUR = 3600
const DAY = 24 * HOUR
const VI = 'vi-VN'
const EN = 'en-US'

export const hasKey = () => Boolean(process.env.TMDB_API_KEY)

/** null nghĩa là TMDB không có mục này; lỗi khác thì ném ra để trang báo */
async function get<T>(path: string, params: Record<string, string | number>, revalidate: number): Promise<T | null> {
  const key = process.env.TMDB_API_KEY ?? ''
  const url = new URL(`${process.env.TMDB_ENDPOINT || 'https://api.themoviedb.org/3'}/${path}`)
  for (const [k, v] of Object.entries(params)) url.searchParams.set(k, String(v))
  const token = key.startsWith('eyJ') // khóa v4 là JWT, khóa v3 đi trên URL
  if (!token) url.searchParams.set('api_key', key)
  const res = await fetch(url, {
    headers: token ? { authorization: `Bearer ${key}` } : {},
    next: { revalidate },
    signal: AbortSignal.timeout(8000),
  })
  if (res.status === 404) return null
  if (!res.ok) throw new Error(`TMDB ${res.status}: ${path}`)
  return res.json() as Promise<T>
}

type RawPage = { results?: RawFilm[]; page?: number; total_pages?: number }

/** Lấy bản tiếng Việt, kèm bản tiếng Anh để bù chỗ thiếu */
async function list(path: string, kind: Kind, params: Record<string, string | number>, revalidate = HOUR): Promise<Page> {
  const [vi, en] = await Promise.all([
    get<RawPage>(path, { ...params, language: VI }, revalidate),
    get<RawPage>(path, { ...params, language: EN }, revalidate).catch(() => null),
  ])
  const english = new Map(en?.results?.map(r => [`${r.media_type}${r.id}`, r]))
  return {
    films: (vi?.results ?? [])
      .filter(r => !r.media_type || r.media_type === 'movie' || r.media_type === 'tv')
      .map(r => toFilm(r, kind, english.get(`${r.media_type}${r.id}`))),
    page: vi?.page ?? 1,
    pages: Math.min(500, vi?.total_pages ?? 1),
  }
}

const today = () => new Date().toISOString().slice(0, 10)

export const trending = async () => (await list('trending/all/week', 'movie', {})).films.filter(f => f.backdrop).slice(0, 10)
export const nowPlaying = async () => (await list('movie/now_playing', 'movie', {})).films.slice(0, 12)
export const under100 = async () =>
  (await list('discover/movie', 'movie', { sort_by: 'popularity.desc', 'with_runtime.gte': 60, 'with_runtime.lte': 99, 'vote_count.gte': 200 })).films.slice(0, 12)

export function browse(kind: Kind, { genre, sort, page }: Browse): Promise<Page> {
  const date = kind === 'movie' ? 'primary_release_date' : 'first_air_date'
  return list(`discover/${kind}`, kind, {
    page,
    ...(genre ? { with_genres: genre } : {}),
    ...(sort === 'popular' && { sort_by: 'popularity.desc' }),
    ...(sort === 'rating' && { sort_by: 'vote_average.desc', 'vote_count.gte': 200 }),
    ...(sort === 'new' && { sort_by: `${date}.desc`, [`${date}.lte`]: today(), 'vote_count.gte': 5 }),
  })
}

export const search = (query: string, page: number) => list('search/multi', 'movie', { query, page }, 10 * 60)

type RawDetail = RawFilm & {
  runtime?: number
  episode_run_time?: number[]
  seasons?: { season_number: number; episode_count: number }[]
  last_episode_to_air?: { season_number: number; episode_number: number } | null
  external_ids?: { imdb_id?: string | null }
  credits?: { cast?: { id: number; name: string; character?: string; profile_path?: string | null }[] }
  videos?: { results?: { site: string; type: string; key: string; iso_639_1?: string }[] }
  recommendations?: { results?: RawFilm[] }
  translations?: { translations?: { iso_639_1: string; data?: { title?: string; name?: string; overview?: string } }[] }
}

export const detail = cache(async (kind: Kind, id: string): Promise<FilmDetail | null> => {
  if (!/^\d{1,9}$/.test(id)) return null
  const r = await get<RawDetail>(
    `${kind}/${id}`,
    { language: VI, append_to_response: 'credits,videos,recommendations,external_ids,translations', include_video_language: 'vi,en,null' },
    DAY,
  )
  if (!r) return null
  const en = r.translations?.translations?.find(t => t.iso_639_1 === 'en')?.data
  const videos = (r.videos?.results ?? []).filter(v => v.site === 'YouTube' && v.type === 'Trailer')
  const real = (r.seasons ?? []).filter(s => s.episode_count > 0)
  const last = r.last_episode_to_air
  return {
    ...toFilm(r, kind, en && { id: r.id, ...en }),
    imdbId: r.external_ids?.imdb_id || null,
    minutes: r.runtime || r.episode_run_time?.[0] || 0,
    // mùa 0 là tập đặc biệt, chỉ hiện khi không có mùa nào khác
    seasons: (real.some(s => s.season_number > 0) ? real.filter(s => s.season_number > 0) : real).map(s => ({ number: s.season_number, count: s.episode_count })),
    lastAired: last ? { s: last.season_number, e: last.episode_number } : null,
    cast: (r.credits?.cast ?? []).slice(0, 12).map(c => ({ id: c.id, name: c.name, role: c.character ?? '', photo: image(c.profile_path, 'w185') })),
    trailer: (videos.find(v => v.iso_639_1 === 'vi') ?? videos[0])?.key ?? null,
    similar: (r.recommendations?.results ?? []).slice(0, 12).map(x => toFilm(x, kind)),
  }
})

type RawSeason = { episodes?: { episode_number: number; name?: string; runtime?: number | null; still_path?: string | null; air_date?: string | null }[] }

export const season = cache(async (id: number, n: number): Promise<Episode[]> => {
  const [vi, en] = await Promise.all([
    get<RawSeason>(`tv/${id}/season/${n}`, { language: VI }, DAY),
    get<RawSeason>(`tv/${id}/season/${n}`, { language: EN }, DAY).catch(() => null),
  ])
  return (vi?.episodes ?? []).map(e => {
    // chưa dịch thì TMDB trả về "Tập 3"; dùng tên tiếng Anh nếu có
    const plain = !e.name || /^(tập|episode)\s*\d+$/i.test(e.name)
    const english = en?.episodes?.find(x => x.episode_number === e.episode_number)?.name
    return {
      number: e.episode_number,
      title: (plain && english && !/^episode\s*\d+$/i.test(english) ? english : plain ? '' : e.name) || '',
      minutes: e.runtime ?? 0,
      still: image(e.still_path, 'w300'),
      aired: Boolean(e.air_date && e.air_date <= today()),
    }
  })
})

export function next(film: FilmDetail, episodes: Episode[], at: EpisodeRef) {
  return nextEpisode(film.seasons, episodes.map(e => e.number), film.lastAired, at.s, at.e)
}

const colorOf = unstable_cache(
  async (url: string) => {
    const res = await fetch(url, { cache: 'no-store', signal: AbortSignal.timeout(4000) })
    if (!res.ok) throw new Error(`Ảnh ${res.status}`)
    return readable(await dominant(Buffer.from(await res.arrayBuffer())))
  },
  ['film-color-1'],
  { revalidate: 30 * DAY },
)

/** Màu trang lấy từ poster. Lỗi thì dùng màu mặc định, không làm hỏng trang. */
export async function filmColor(film: Film): Promise<string> {
  const url = (film.poster ?? film.backdrop)?.replace(/\/w(342|1280)\//, '/w92/')
  return url ? colorOf(url).catch(() => DEFAULT_COLOR) : DEFAULT_COLOR
}
