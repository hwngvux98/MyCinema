import Link from 'next/link'
import { watchHref } from '@/lib/links'
import { duration } from '@/lib/normalize'
import type { Episode, FilmDetail } from '@/lib/types'

export function Episodes({ film, season, episodes, current }: { film: FilmDetail; season: number; episodes: Episode[]; current?: number }) {
  if (!episodes.length) return <p className='soft'>Mùa này chưa có thông tin tập.</p>
  return (
    <div className='episodes'>
      {episodes.map(e => {
        const body = (
          <>
            <div className='still'>{e.still ?? film.backdrop ? <img src={(e.still ?? film.backdrop)!} alt='' loading='lazy' /> : <span className='blank'>{e.number}</span>}</div>
            <b>{e.title ? `${e.number}. ${e.title}` : `Tập ${e.number}`}</b>
            <small>{e.aired ? duration(e.minutes) : 'Chưa chiếu'}</small>
          </>
        )
        return e.aired
          ? <Link key={e.number} href={watchHref(film, { s: season, e: e.number })} prefetch={false} aria-current={current === e.number || undefined}>{body}</Link>
          : <div key={e.number} className='soon'>{body}</div>
      })}
    </div>
  )
}

export function SeasonTabs({ film, season, base }: { film: FilmDetail; season: number; base: string }) {
  if (film.seasons.length < 2) return null
  return (
    <div className='chips' role='navigation' aria-label='Chọn mùa'>
      {film.seasons.map(s => <Link key={s.number} href={`${base}?s=${s.number}`} scroll={false} prefetch={false} aria-current={s.number === season || undefined}>{s.number ? `Mùa ${s.number}` : 'Đặc biệt'}</Link>)}
    </div>
  )
}
