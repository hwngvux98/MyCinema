import type { EpisodeRef, Kind } from './types'

export type Snap = { kind: Kind; id: number; title: string; year: string; poster: string | null; backdrop: string | null }
export type Key = `${Kind}:${number}`
export type Progress = Snap & { at: number; t: number; d: number; s?: number; e?: number }
export type Seen = Snap & { at: number; rating: number }
export type Library = { saved: Record<Key, Snap & { at: number }>; progress: Record<Key, Progress>; seen: Record<Key, Seen> }

export const EMPTY: Library = { saved: {}, progress: {}, seen: {} }

export const keyOf = (f: { kind: Kind; id: number }): Key => `${f.kind}:${f.id}`

export const snap = (f: Snap): Snap => ({ kind: f.kind, id: f.id, title: f.title, year: f.year, poster: f.poster, backdrop: f.backdrop })

export function removeItem(lib: Library, from: keyof Library, key: Key): Library {
  const rest = { ...lib[from] }
  delete rest[key]
  return { ...lib, [from]: rest }
}

export function toggleSaved(lib: Library, f: Snap, at = Date.now()): Library {
  const key = keyOf(f)
  return lib.saved[key] ? removeItem(lib, 'saved', key) : { ...lib, saved: { ...lib.saved, [key]: { ...snap(f), at } } }
}

export function setProgress(lib: Library, f: Snap, p: { t: number; d: number } & Partial<EpisodeRef>, at = Date.now()): Library {
  return { ...lib, progress: { ...lib.progress, [keyOf(f)]: { ...snap(f), ...p, at } } }
}

/** Xem xong: phim bộ còn tập thì sang tập kế, còn lại chuyển vào Đã xem */
export function finish(lib: Library, f: Snap, next: EpisodeRef | null, at = Date.now()): Library {
  if (next) return setProgress(lib, f, { t: 0, d: 0, ...next }, at)
  const key = keyOf(f)
  return { ...removeItem(lib, 'progress', key), seen: { ...lib.seen, [key]: { ...snap(f), at, rating: lib.seen[key]?.rating ?? 0 } } }
}

export function rate(lib: Library, key: Key, rating: number): Library {
  const item = lib.seen[key]
  return item ? { ...lib, seen: { ...lib.seen, [key]: { ...item, rating } } } : lib
}

const isObject = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v)
const num = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v)
const picture = (v: unknown) => (typeof v === 'string' && /^https?:\/\//.test(v) ? v : null)

/** Đọc từng mục, bỏ mục hỏng. Dùng cho cả localStorage lẫn file người dùng nạp vào. */
export function parse(text: string | null): Library {
  let raw: unknown
  try {
    raw = JSON.parse(text ?? '')
  } catch {
    return EMPTY
  }
  if (!isObject(raw)) return EMPTY
  const read = <T>(group: unknown, extra: (v: Record<string, unknown>) => object | null) => {
    const out: Record<Key, T> = {}
    for (const v of isObject(group) ? Object.values(group) : []) {
      if (!isObject(v) || (v.kind !== 'movie' && v.kind !== 'tv') || !num(v.id) || typeof v.title !== 'string' || !num(v.at)) continue
      const more = extra(v)
      if (!more) continue
      const base = { kind: v.kind, id: v.id, title: v.title, year: typeof v.year === 'string' ? v.year : '', poster: picture(v.poster), backdrop: picture(v.backdrop), at: v.at }
      out[`${v.kind}:${v.id}`] = { ...base, ...more } as T
    }
    return out
  }
  return {
    saved: read(raw.saved, () => ({})),
    progress: read(raw.progress, v => (num(v.t) && num(v.d) ? { t: v.t, d: v.d, ...(num(v.s) && num(v.e) ? { s: v.s, e: v.e } : {}) } : null)),
    seen: read(raw.seen, v => ({ rating: num(v.rating) ? Math.min(5, Math.max(0, Math.round(v.rating))) : 0 })),
  }
}

export const isEmpty = (l: Library) => [l.saved, l.progress, l.seen].every(g => !Object.keys(g).length)

/** Gộp hai danh sách, trùng thì giữ mục mới hơn */
export function merge(a: Library, b: Library): Library {
  const join = <T extends { at: number }>(x: Record<Key, T>, y: Record<Key, T>) => {
    const out = { ...x }
    for (const [k, v] of Object.entries(y) as [Key, T][]) if (!out[k] || v.at > out[k].at) out[k] = v
    return out
  }
  return { saved: join(a.saved, b.saved), progress: join(a.progress, b.progress), seen: join(a.seen, b.seen) }
}
