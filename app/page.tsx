import { Suspense } from 'react'
import { ContinueSection } from '@/components/Continue'
import { FilmGrid, GridWait } from '@/components/FilmGrid'
import { Hero } from '@/components/Hero'
import { Retry } from '@/components/Retry'
import { filmColor, nowPlaying, trending, under100 } from '@/lib/tmdb'
import type { Film } from '@/lib/types'

async function Featured() {
  const films = await trending().catch(() => null)
  if (!films?.length) return <div className='page'><Retry what='phim nổi bật' /></div>
  const colors = await Promise.all(films.map(filmColor))
  return <Hero films={films.map((f, i) => ({ ...f, color: colors[i]! }))} />
}

async function Shelf({ load }: { load: () => Promise<Film[]> }) {
  const films = await load().catch(() => null)
  return films ? <FilmGrid films={films} /> : <Retry />
}

export default function Home() {
  return (
    <>
      <Suspense fallback={<div style={{ minHeight: '100svh' }} />}><Featured /></Suspense>
      <ContinueSection />
      <section className='section'><h2>Mới lên</h2><Suspense fallback={<GridWait />}><Shelf load={nowPlaying} /></Suspense></section>
      <section className='section'><h2>Dưới 100 phút</h2><Suspense fallback={<GridWait />}><Shelf load={under100} /></Suspense></section>
    </>
  )
}
