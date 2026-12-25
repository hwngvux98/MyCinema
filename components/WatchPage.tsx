import { notFound, redirect } from 'next/navigation'
import { watchHref } from '@/lib/links'
import { snap } from '@/lib/library'
import { getSource } from '@/lib/source'
import { detail, filmColor, next, season } from '@/lib/tmdb'
import type { Kind } from '@/lib/types'
import type { DetailProps } from './DetailPage'
import { Episodes, SeasonTabs } from './Episodes'
import { Player } from './Player'
import { Theme } from './Theme'

export async function WatchPage({ kind, params, searchParams }: DetailProps & { kind: Kind }) {
  const film = await detail(kind, (await params).id)
  if (!film) notFound()
  const q = await searchParams
  const color = await filmColor(film)
  const target = { tmdbId: film.id, imdbId: film.imdbId, kind }

  if (kind === 'movie')
    return <><Theme color={color} /><Player film={snap(film)} source={await getSource(target)} next={null} /></>

  const s = q.s === undefined ? film.seasons[0]?.number : Number(q.s)
  if (s === undefined || !film.seasons.some(x => x.number === s)) notFound()
  const episodes = await season(film.id, s)
  // chỉ chọn mùa mà chưa chọn tập thì mở tập đầu
  if (q.e === undefined && episodes[0]) redirect(watchHref(film, { s, e: episodes[0].number }))
  const episode = episodes.find(e => e.number === Number(q.e))
  if (!episode) notFound()
  const at = { s, e: episode.number }
  return (
    <>
      <Theme color={color} />
      <Player key={`${s}-${at.e}`} film={snap(film)} source={await getSource({ ...target, season: s, episode: at.e })} at={at} episodeTitle={episode.title} next={next(film, episodes, at)} />
      <section className='section'>
        <div className='head'><h2>Mùa {s}</h2><SeasonTabs film={film} season={s} base={`/tv/${film.id}/watch`} /></div>
        <Episodes film={film} season={s} episodes={episodes} current={at.e} />
      </section>
    </>
  )
}
