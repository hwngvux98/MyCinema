import { GENRES, genreName } from './genres'
import type { Browse, EpisodeRef, Film, Kind, Season, Sort } from './types'

/** Những trường TMDB mà web dùng tới. Trường nào cũng có thể thiếu. */
export type RawFilm = {
  id: number
  media_type?: string
  title?: string
  name?: string
  original_title?: string
  original_name?: string
  original_language?: string
  release_date?: string
  first_air_date?: string
  vote_average?: number
  vote_count?: number
  genre_ids?: number[]
  genres?: { id: number }[]
  overview?: string
  poster_path?: string | null
  backdrop_path?: string | null
}

const IMAGES = process.env.TMDB_IMAGE_ENDPOINT || 'https://image.tmdb.org/t/p'
export const image = (path: string | null | undefined, size: 'w92' | 'w185' | 'w300' | 'w342' | 'w1280') =>
  path ? `${IMAGES}/${size}${path}` : null

const titleOf = (r?: RawFilm) => r?.title || r?.name || ''

export function toFilm(raw: RawFilm, kind: Kind, en?: RawFilm): Film {
  const title = titleOf(raw)
  // TMDB trả về tên gốc khi chưa có bản dịch; tên gốc chữ Nhật, Hàn thì khó đọc hơn tên tiếng Anh
  const untranslated = title === (raw.original_title || raw.original_name) && raw.original_language !== 'vi'
  return {
    kind: raw.media_type === 'tv' || raw.media_type === 'movie' ? raw.media_type : kind,
    id: raw.id,
    title: (untranslated && titleOf(en)) || title || titleOf(en) || 'Chưa có tên',
    year: (raw.release_date || raw.first_air_date || '').slice(0, 4),
    rating: raw.vote_count && raw.vote_average ? raw.vote_average.toFixed(1) : '',
    genres: (raw.genre_ids ?? raw.genres?.map(g => g.id) ?? []).flatMap(id => genreName(id) ?? []),
    overview: raw.overview || en?.overview || '',
    poster: image(raw.poster_path, 'w342'),
    backdrop: image(raw.backdrop_path, 'w1280'),
  }
}

/** Tập kế tiếp đã chiếu, hoặc null. `episodes` là số các tập của mùa đang xem. */
export function nextEpisode(seasons: Season[], episodes: number[], last: EpisodeRef | null, s: number, e: number): EpisodeRef | null {
  const inSeason = episodes.filter(n => n > e).sort((a, b) => a - b)[0]
  const season = seasons.filter(x => x.number > s && x.count > 0).sort((a, b) => a.number - b.number)[0]
  const next = inSeason !== undefined ? { s, e: inSeason } : season ? { s: season.number, e: 1 } : null
  if (!next || !last) return null
  return next.s < last.s || (next.s === last.s && next.e <= last.e) ? next : null
}

export const SORTS: Record<Sort, string> = { popular: 'Phổ biến', new: 'Mới nhất', rating: 'Điểm cao' }

export type Params = Record<string, string | string[] | undefined>

export function parseBrowse(kind: Kind, p: Params): Browse {
  const genre = Number(p.genre)
  const page = Math.floor(Number(p.page)) || 1
  return {
    genre: GENRES[kind][genre] ? genre : 0,
    sort: typeof p.sort === 'string' && Object.hasOwn(SORTS, p.sort) ? (p.sort as Sort) : 'popular',
    page: Math.min(500, Math.max(1, page)), // TMDB không trả trang sau 500
  }
}

export function duration(minutes: number): string {
  const h = Math.floor(minutes / 60)
  const m = Math.round(minutes % 60)
  return [h && `${h} giờ`, m && `${m} phút`].filter(Boolean).join(' ')
}
