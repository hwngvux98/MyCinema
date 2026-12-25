'use client'
import Link from 'next/link'
import { keyOf, type Progress, type Snap } from '@/lib/library'
import { watchHref } from '@/lib/links'
import { useLibrary } from '@/lib/useLibrary'

export const Play = () => (
  <svg viewBox='0 0 16 16' aria-hidden='true'><path fill='currentColor' d='M3 1.5v13a1 1 0 0 0 1.5.86l10.500-6.500a1 1 0 0 0 0-1.720L4.500.640A1 1 0 0 0 3 1.500z' /></svg>
)

export const ratio = (p: Progress) => (p.d ? Math.min(1, p.t / p.d) : 0)

export function WatchButton({ film }: { film: Snap }) {
  const p = useLibrary()?.progress[keyOf(film)]
  return <Link href={watchHref(film, p)} className='btn white'><Play />{!p ? 'Xem phim' : p.s !== undefined ? `Tiếp mùa ${p.s}, tập ${p.e}` : 'Xem tiếp'}</Link>
}
