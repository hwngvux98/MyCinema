import type { Kind } from './types'

export const watchHref = (f: { kind: Kind; id: number }, at?: { s?: number; e?: number } | null) =>
  `/${f.kind}/${f.id}/watch${at?.s !== undefined && at.e !== undefined ? `?s=${at.s}&e=${at.e}` : ''}`
