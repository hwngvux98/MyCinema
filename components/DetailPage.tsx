import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { duration, type Params } from '@/lib/normalize'
import { detail, filmColor, season } from '@/lib/tmdb'
import type { FilmDetail, Kind } from '@/lib/types'
import { Episodes, SeasonTabs } from './Episodes'
import { FilmGrid } from './FilmGrid'
import { Retry } from './Retry'
import { SaveButton } from './SaveButton'
import { Theme } from './Theme'
import { Trailer } from './Trailer'
import { WatchButton } from './WatchButton'

export type DetailProps = { params: Promise<{ id: string }>; searchParams: Promise<Params> }

export async function detailMetadata(kind: Kind, { params }: DetailProps): Promise<Metadata> {
  const film = await detail(kind, (await params).id).catch(() => null)
  return film ? { title: film.title, description: film.overview || undefined } : {}
}

async function SeasonSection({ film, wanted }: { film: FilmDetail; wanted: number }) {
  const n = (film.seasons.find(s => s.number === wanted) ?? film.seasons[0])?.number
  if (n === undefined) return null
  const episodes = await season(film.id, n).catch(() => null)
  return (
    <section className='section'>
      <div className='head'><h2>Các tập</h2><SeasonTabs film={film} season={n} base={`/tv/${film.id}`} /></div>
      {episodes ? <Episodes film={film} season={n} episodes={episodes} /> : <Retry what='danh sách tập' />}
    </section>
  )
}

export async function DetailPage({ kind, params, searchParams }: DetailProps & { kind: Kind }) {
  const film = await detail(kind, (await params).id)
  if (!film) notFound()
  const color = await filmColor(film)
  const length = kind === 'movie' ? duration(film.minutes) : film.seasons.length > 1 ? `${film.seasons.length} mùa` : film.seasons[0] ? `${film.seasons[0].count} tập` : ''
  return (
    <>
      <Theme color={color} />
      <div className='top'>
        <div className='backdrop'>{film.backdrop && <img src={film.backdrop} alt='' fetchPriority='high' />}</div>
        <div className='lead'>
          <h1>{film.title}</h1>
          <div className='meta'>{[film.genres.slice(0, 2).join(' và '), film.year, length, film.rating && `${film.rating} điểm`].filter(Boolean).join(', ')}</div>
          {film.overview && <p>{film.overview}</p>}
          <div className='row'>
            <WatchButton film={film} />
            {film.trailer && <Trailer id={film.trailer} title={film.title} />}
            <SaveButton film={film} />
          </div>
        </div>
      </div>
      {kind === 'tv' && <SeasonSection film={film} wanted={Number((await searchParams).s)} />}
      {film.cast.length > 0 && (
        <section className='section'>
          <h2>Diễn viên</h2>
          <ul className='cast'>
            {film.cast.map((c, i) => <li key={`${c.id}-${i}`}><span>{c.photo ? <img src={c.photo} alt='' loading='lazy' /> : c.name.slice(0, 1)}</span><div><b>{c.name}</b><small>{c.role}</small></div></li>)}
          </ul>
        </section>
      )}
      {film.similar.length > 0 && <section className='section'><h2>Có thể bạn cũng thích</h2><FilmGrid films={film.similar} /></section>}
    </>
  )
}
