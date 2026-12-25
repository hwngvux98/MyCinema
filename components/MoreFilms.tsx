'use client'
import { useState } from 'react'
import { keyOf } from '@/lib/library'
import type { Page } from '@/lib/types'
import { FilmGrid } from './FilmGrid'

/** Lưới phim có nút Xem thêm. `query` là phần tham số gửi tới /api/films. */
export function MoreFilms({ first, query }: { first: Page; query: string }) {
  const [state, setState] = useState(first)
  const [status, setStatus] = useState<'idle' | 'busy' | 'error'>('idle')

  const more = async () => {
    setStatus('busy')
    try {
      const res = await fetch(`/api/films?${query}&page=${state.page + 1}`)
      if (!res.ok) throw new Error(String(res.status))
      const next: Page = await res.json()
      setState(s => {
        const have = new Set(s.films.map(keyOf)) // TMDB có thể lặp phim giữa hai trang
        return { ...next, page: s.page + 1, films: [...s.films, ...next.films.filter(f => !have.has(keyOf(f)))] }
      })
      setStatus('idle')
    } catch {
      setStatus('error')
    }
  }

  return (
    <>
      <FilmGrid films={state.films} />
      {state.page < state.pages && (
        <div className='more'>
          <button className='btn glass' disabled={status === 'busy'} onClick={more}>{{ idle: 'Xem thêm', busy: 'Đang tải', error: 'Chưa tải được, thử lại' }[status]}</button>
        </div>
      )}
    </>
  )
}
