import type { Kind } from './types'

export type Target = { tmdbId: number; imdbId: string | null; kind: Kind; season?: number; episode?: number }
export type Source = {
  /** file video đưa thẳng vào thẻ <video> */
  src: string
  /** phụ đề dạng .vtt */
  subtitles?: { src: string; label: string; lang: string }[]
}

/**
 * Nơi duy nhất quyết định phim phát từ đâu. Trả về null thì trang xem báo chưa có nguồn.
 *
 * Đọc mẫu địa chỉ trong biến VIDEO_SOURCE_URL. Phần trong [ ] chỉ dùng cho phim bộ. Ví dụ:
 *   https://may-cua-toi/{kind}/{tmdb}[/{season}/{episode}].mp4
 */
export async function getSource(target: Target): Promise<Source | null> {
  const template = process.env.VIDEO_SOURCE_URL?.trim()
  if (!template) return null
  const values: Record<string, string | number | null | undefined> = {
    kind: target.kind, tmdb: target.tmdbId, imdb: target.imdbId, season: target.season, episode: target.episode,
  }
  let missing = false
  const src = template
    .replace(/\[([^\]]*)\]/g, target.kind === 'tv' ? '$1' : '')
    .replace(/\{(\w+)\}/g, (_, name: string) => {
      const value = values[name]
      if (value == null) missing = true
      return encodeURIComponent(value ?? '')
    })
  return !missing && /^(https?:\/\/|\/)/.test(src) ? { src } : null
}
