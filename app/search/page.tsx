import type { Metadata } from 'next'
import { Suspense } from 'react'
import { FilmGrid, GridWait } from '@/components/FilmGrid'
import { MoreFilms } from '@/components/MoreFilms'
import { Retry } from '@/components/Retry'
import { SearchBox } from '@/components/SearchBox'
import { Theme } from '@/components/Theme'
import type { Params } from '@/lib/normalize'
import { search, trending } from '@/lib/tmdb'

export const metadata: Metadata = { title: 'Tìm phim' }

async function Results({ q }: { q: string }) {
  if (!q) {
    const films = await trending().catch(() => null)
    return films ? <><h2>Đang được xem nhiều</h2><FilmGrid films={films} /></> : <Retry what='gợi ý' />
  }
  const first = await search(q, 1).catch(() => null)
  if (!first) return <Retry what='kết quả' />
  if (!first.films.length)
    return <div className='note'><h2>Không tìm thấy phim nào</h2><p className='soft'>Kiểm tra lại chính tả, hoặc thử tên gốc của phim.</p></div>
  return <MoreFilms first={first} query={`q=${encodeURIComponent(q)}`} />
}

export default async function Search({ searchParams }: { searchParams: Promise<Params> }) {
  const raw = (await searchParams).q
  const q = (typeof raw === 'string' ? raw : '').trim().slice(0, 100)
  return (
    <div className='page'>
      <Theme color='#4a4560' />
      <SearchBox value={q} />
      <Suspense key={q} fallback={<GridWait n={12} />}><Results q={q} /></Suspense>
    </div>
  )
}
