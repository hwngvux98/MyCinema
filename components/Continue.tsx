'use client'
import Link from 'next/link'
import type { ReactNode } from 'react'
import { watchHref } from '@/lib/links'
import { keyOf, removeItem, type Progress } from '@/lib/library'
import { duration } from '@/lib/normalize'
import { updateLibrary, useLibrary } from '@/lib/useLibrary'
import css from './Continue.module.css'
import { Poster } from './Poster'
import { ratio } from './WatchButton'

const left = (p: Progress) => {
  const time = p.d ? `Còn ${duration(Math.max(1, Math.round((p.d - p.t) / 60)))}` : 'Chưa xem'
  return p.s !== undefined ? `Mùa ${p.s}, tập ${p.e}. ${time}` : time
}

export function ContinueList({ empty }: { empty?: ReactNode }) {
  const lib = useLibrary()
  if (!lib) return null
  const items = Object.values(lib.progress).sort((a, b) => b.at - a.at)
  if (!items.length) return empty
  return (
    <div className={css.list}>
      {items.map(p => (
        <div key={keyOf(p)} className={`${css.item} glass`}>
          <Link href={watchHref(p, p)}>
            <div className={css.pic}><Poster title={p.title} src={p.backdrop ?? p.poster} /></div>
            <span><b>{p.title}</b><small>{left(p)}</small><i className='bar' style={{ '--v': `${ratio(p) * 100}%` } as React.CSSProperties} /></span>
          </Link>
          <button className={css.drop} aria-label={`Gỡ ${p.title} khỏi Xem tiếp`} onClick={() => updateLibrary(l => removeItem(l, 'progress', keyOf(p)))}>Gỡ</button>
        </div>
      ))}
    </div>
  )
}

/** Trang chủ: ẩn cả mục khi chưa xem dở phim nào */
export function ContinueSection() {
  const lib = useLibrary()
  if (!lib || !Object.keys(lib.progress).length) return null
  return <section className='section'><h2>Xem tiếp</h2><ContinueList /></section>
}
