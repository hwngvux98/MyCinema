export type Kind = 'movie' | 'tv'

export type Film = {
  kind: Kind
  id: number
  title: string
  /** rỗng khi TMDB không có */
  year: string
  rating: string
  genres: string[]
  overview: string
  poster: string | null
  backdrop: string | null
}

export type Season = { number: number; count: number }
export type EpisodeRef = { s: number; e: number }
export type Episode = { number: number; title: string; minutes: number; still: string | null; aired: boolean }

export type FilmDetail = Film & {
  imdbId: string | null
  minutes: number
  seasons: Season[]
  lastAired: EpisodeRef | null
  cast: { id: number; name: string; role: string; photo: string | null }[]
  trailer: string | null
  similar: Film[]
}

export type Sort = 'popular' | 'new' | 'rating'
export type Browse = { genre: number; sort: Sort; page: number }
export type Page = { films: Film[]; page: number; pages: number }
