'use client'
import Link from 'next/link'
import { useRef, useState, type KeyboardEvent } from 'react'
import type { Film } from '@/lib/types'
import css from './Hero.module.css'
import { Poster } from './Poster'
import { SaveButton } from './SaveButton'
import { Theme } from './Theme'
import { WatchButton } from './WatchButton'

export function Hero({ films }: { films: (Film & { color: string })[] }) {
  const [at, setAt] = useState(0)
  const [shown, setShown] = useState([0]) // chỉ tải ảnh nền của phim đã chọn
  const strip = useRef<HTMLDivElement>(null)
  const film = films[at]
  if (!film) return null

  const pick = (i: number, focus = false) => {
    setAt(i)
    setShown(s => (s.includes(i) ? s : [...s, i]))
    const button = strip.current?.children[i] as HTMLButtonElement | undefined
    if (focus) button?.focus({ preventScroll: true })
    // đợi khung hình mới có kích thước rồi mới cuộn
    requestAnimationFrame(() => strip.current?.scrollTo({ left: (button?.offsetLeft ?? 0) - 60, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }))
  }
  const onKey = (e: KeyboardEvent) => {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key]
    if (!step) return
    e.preventDefault()
    pick((at + step + films.length) % films.length, true)
  }

  return (
    <div className={`top ${css.hero}`}>
      <Theme color={film.color} />
      <div className='backdrop'>
        {shown.map(i => <img key={films[i]!.id} src={films[i]!.backdrop!} alt='' className={i === at ? css.on : ''} fetchPriority={i === 0 ? 'high' : 'auto'} />)}
      </div>
      <div className='lead' aria-live='polite'>
        <h1>{film.title}</h1>
        <div className='meta'>{[film.genres[0], film.year, film.rating && `${film.rating} điểm`].filter(Boolean).join(', ')}</div>
        {film.overview && <p>{film.overview}</p>}
        <div className='row'>
          <WatchButton film={film} />
          <Link href={`/${film.kind}/${film.id}`} className='btn glass'>Chi tiết</Link>
          <SaveButton film={film} />
        </div>
      </div>
      <div ref={strip} className={css.strip} role='group' aria-label='Chọn phim nổi bật' onKeyDown={onKey}>
        {films.map((f, i) => (
          <button key={`${f.kind}${f.id}`} aria-label={f.title} aria-pressed={i === at} onClick={() => pick(i)}>
            <Poster title={f.title} src={f.poster} eager />
            {i === at && f.backdrop && <img className={css.wide} src={f.backdrop} alt='' />}
          </button>
        ))}
      </div>
    </div>
  )
}
