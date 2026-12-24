import Link from 'next/link'
import { Suspense } from 'react'
import { GENRES } from '@/lib/genres'
import { parseBrowse, type Params } from '@/lib/normalize'
import { browse } from '@/lib/tmdb'
import type { Browse, Kind, Sort } from '@/lib/types'
import { GridWait } from './FilmGrid'
import { MoreFilms } from './MoreFilms'
import { Retry } from './Retry'
import { SortSelect } from './SortSelect'
import { Theme } from './Theme'

const query = ({ genre, sort }: Omit<Browse, 'page'>) =>
  new URLSearchParams({ ...(genre && { genre: String(genre) }), ...(sort !== 'popular' && { sort }) }).toString()

async function Results({ kind, q }: { kind: Kind; q: Browse }) {
  const first = await browse(kind, q).catch(() => null)
  if (!first) return <Retry what='danh sách phim' />
  if (!first.films.length) return <p className='soft'>Chưa có phim nào khớp bộ lọc này.</p>
  return <MoreFilms first={first} query={`kind=${kind}&${query(q)}`} />
}

export async function BrowsePage({ kind, title, color, params }: { kind: Kind; title: string; color: string; params: Promise<Params> }) {
  const q = { ...parseBrowse(kind, await params), page: 1 }
  const href = (change: Partial<Browse>) => {
    const s = query({ ...q, ...change })
    return `/${kind}${s && `?${s}`}`
  }
  // Tên thể loại sắp theo bảng chữ cái tiếng Việt
  const genres = Object.entries(GENRES[kind]).sort((a, b) => a[1].localeCompare(b[1], 'vi'))
  const hrefs = { popular: href({ sort: 'popular' }), new: href({ sort: 'new' }), rating: href({ sort: 'rating' }) } satisfies Record<Sort, string>
  return (
    <div className='page'>
      <Theme color={color} />
      <h1>{title}</h1>
      <div className='filters'>
        <div className='chips' role='navigation' aria-label='Lọc phim'>
        <Link href={href({ genre: 0 })} scroll={false} aria-current={!q.genre || undefined}>Tất cả</Link>
        {genres.map(([id, name]) => <Link key={id} href={href({ genre: +id })} scroll={false} prefetch={false} aria-current={q.genre === +id || undefined}>{name}</Link>)}
      </div>
        <SortSelect value={q.sort} hrefs={hrefs} />
      </div>
      <Suspense key={query(q)} fallback={<GridWait n={12} />}><Results kind={kind} q={q} /></Suspense>
    </div>
  )
}
