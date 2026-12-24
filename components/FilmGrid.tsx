import Link from 'next/link'
import type { Snap } from '@/lib/library'
import { keyOf } from '@/lib/library'
import { Poster } from './Poster'

export function FilmGrid({ films }: { films: (Snap & { rating?: string | number })[] }) {
  return (
    <div className='grid'>
      {films.map(f => (
        <Link key={keyOf(f)} href={`/${f.kind}/${f.id}`} className='card'>
          <div className='poster'><Poster title={f.title} src={f.poster ?? f.backdrop} /></div>
          <b>{f.title}</b>
          <small>{[f.year, typeof f.rating === 'string' && f.rating && `${f.rating} điểm`].filter(Boolean).join(', ')}</small>
        </Link>
      ))}
    </div>
  )
}

export const GridWait = ({ n = 6 }: { n?: number }) => (
  <div className='grid' aria-hidden='true'>{Array.from({ length: n }, (_, i) => <div key={i} className='poster wait' />)}</div>
)
