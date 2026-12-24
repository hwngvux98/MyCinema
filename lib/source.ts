import type { Kind } from './types'

export type Target = { tmdbId: number; imdbId: string | null; kind: Kind; season?: number; episode?: number }
export type Source = {
  /** file video đưa thẳng vào thẻ <video> */
  src: string
  /** phụ đề dạng .vtt */
  subtitles?: { src: string; label: string; lang: string }[]
}

/** Nơi duy nhất quyết định phim phát từ đâu. Trả về null thì trang xem báo chưa có nguồn. */
// eslint-disable-next-line @typescript-eslint/no-unused-vars
export async function getSource(target: Target): Promise<Source | null> {
  return null
}
