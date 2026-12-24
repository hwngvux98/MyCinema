'use client'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react'
import { watchHref } from '@/lib/links'
import { finish, keyOf, setProgress, type Snap } from '@/lib/library'
import type { Source } from '@/lib/source'
import type { EpisodeRef } from '@/lib/types'
import { readLibrary, updateLibrary } from '@/lib/useLibrary'
import css from './Player.module.css'
import { SaveButton } from './SaveButton'

const SPEEDS = [1, 1.25, 1.5, 2]
const DONE = 0.95

const clock = (s: number) => {
  const [h, m, r] = [Math.floor(s / 3600), Math.floor(s / 60) % 60, Math.floor(s) % 60]
  return (h ? `${h}:${String(m).padStart(2, '0')}` : m) + ':' + String(r).padStart(2, '0')
}

/** Bật phụ đề đầu tiên, tắt các phụ đề còn lại */
function showSubtitles(v: HTMLVideoElement | null, on: boolean) {
  Array.from(v?.textTracks ?? []).forEach((t, i) => { t.mode = on && i === 0 ? 'showing' : 'hidden' })
}

type Props = { film: Snap; source: Source | null; at?: EpisodeRef; episodeTitle?: string; next: EpisodeRef | null }

export function Player({ film, source, at, episodeTitle, next }: Props) {
  const router = useRouter()
  const wrap = useRef<HTMLDivElement>(null)
  const video = useRef<HTMLVideoElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const saved = useRef(0)
  const done = useRef(false)
  const [time, setTime] = useState({ t: 0, d: 0 })
  const [playing, setPlaying] = useState(false)
  const [muted, setMuted] = useState(false)
  const [speed, setSpeed] = useState(1)
  const [subs, setSubs] = useState(true)
  const [glow, setGlow] = useState(true)
  const [failed, setFailed] = useState(false)
  const ready = Boolean(source) && !failed
  const art = film.backdrop ?? film.poster
  const back = `/${film.kind}/${film.id}`

  const remember = useCallback(() => {
    const v = video.current
    if (!v?.duration || !Number.isFinite(v.duration) || done.current) return
    saved.current = v.currentTime
    if (v.currentTime / v.duration > DONE) {
      done.current = true
      updateLibrary(l => finish(l, film, next))
    } else if (v.currentTime > 1) updateLibrary(l => setProgress(l, film, { t: v.currentTime, d: v.duration, ...at }))
  }, [film, next, at])

  const onLoaded = () => {
    const v = video.current!
    const p = readLibrary().progress[keyOf(film)]
    if (p && p.s === at?.s && p.e === at?.e && p.t < v.duration * DONE) v.currentTime = p.t
    setTime({ t: v.currentTime, d: v.duration })
    v.play().catch(() => {}) // trình duyệt chặn tự phát thì người xem bấm Phát
  }
  const onTime = () => {
    const v = video.current!
    setTime({ t: v.currentTime, d: v.duration || 0 })
    if (Math.abs(v.currentTime - saved.current) > 5 || v.currentTime / v.duration > DONE) remember()
  }

  // metadata có thể đã tải xong trước khi React gắn sự kiện
  useEffect(() => {
    if ((video.current?.readyState ?? 0) >= 1) onLoaded()
    if (video.current?.error) setFailed(true)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    addEventListener('pagehide', remember)
    return () => removeEventListener('pagehide', remember)
  }, [remember])

  const draw = useCallback(() => {
    const c = canvas.current?.getContext('2d')
    const v = video.current
    if (c && v && v.readyState > 1) try { c.drawImage(v, 0, 0, 32, 18) } catch {}
  }, [])

  useEffect(() => {
    if (!art) return
    const img = new Image()
    img.onload = () => { if (!video.current?.currentTime) canvas.current?.getContext('2d')?.drawImage(img, 0, 0, 32, 18) }
    img.src = art
  }, [art])

  useEffect(() => {
    if (!playing || !glow) return
    draw()
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const timer = setInterval(draw, 125)
    return () => clearInterval(timer)
  }, [playing, glow, draw])

  useEffect(() => {
    showSubtitles(video.current, subs)
  }, [subs])

  const toggle = () => { const v = video.current; if (v) void (v.paused ? v.play().catch(() => {}) : v.pause()) }
  const skip = (by: number) => { const v = video.current; if (v) v.currentTime = Math.min(v.duration || 0, Math.max(0, v.currentTime + by)) }
  const mute = () => { const v = video.current; if (v) { v.muted = !v.muted; setMuted(v.muted) } }
  const faster = () => { const s = SPEEDS[(SPEEDS.indexOf(speed) + 1) % SPEEDS.length]!; setSpeed(s); if (video.current) video.current.playbackRate = s }
  const full = () => { void (document.fullscreenElement ? document.exitFullscreen() : wrap.current?.requestFullscreen?.())?.catch(() => {}) }

  const keys = useRef<(e: KeyboardEvent) => void>(() => {})
  useEffect(() => {
    keys.current = e => {
      const el = e.target as Element
      if (!ready || e.ctrlKey || e.metaKey || e.altKey || el.matches('input, select, textarea')) return
      if (e.key === ' ' && el.closest('button, a')) return
      const run = { ' ': toggle, ArrowLeft: () => skip(-10), ArrowRight: () => skip(10), m: mute, f: full, c: () => setSubs(v => !v) }[e.key.length > 1 ? e.key : e.key.toLowerCase()]
      if (!run) return
      e.preventDefault()
      run()
    }
  })
  useEffect(() => {
    const on = (e: KeyboardEvent) => keys.current(e)
    addEventListener('keydown', on)
    return () => removeEventListener('keydown', on)
  }, [])

  const markSeen = () => {
    video.current?.pause()
    // đã tự chuyển tập ở mốc 95% thì không ghi thêm lần nữa
    if (!done.current) updateLibrary(l => finish(l, film, next))
    done.current = true
    router.push(next ? watchHref(film, next) : '/mine')
  }

  return (
    <>
      <div ref={wrap} className={`${css.wrap} ${glow ? '' : css.dark}`}>
        <canvas ref={canvas} className={css.glow} width={32} height={18} aria-hidden='true' />
        <div className={css.head}>
          <Link href={back} className='btn glass'>Quay lại</Link>
          <h1>{film.title}{at && <small>Mùa {at.s}, tập {at.e}{episodeTitle && `: ${episodeTitle}`}</small>}</h1>
        </div>
        <div className={css.stage}>
          <div className={css.screen}>
            {ready ? (
              <video ref={video} src={source!.src} poster={art ?? undefined} playsInline onClick={toggle} onLoadedMetadata={onLoaded} onTimeUpdate={onTime} onSeeked={draw}
                onPlay={() => setPlaying(true)} onPause={() => { setPlaying(false); remember() }} onError={() => setFailed(true)}>
                {source!.subtitles?.map(s => <track key={s.src} kind='subtitles' src={s.src} label={s.label} srcLang={s.lang} />)}
              </video>
            ) : (
              <>
                {art && <img src={art} alt='' />}
                <div className={css.empty} role='status'>
                  <p>{source ? 'Không phát được video này' : 'Phim này chưa có nguồn phát'}</p>
                  <Link href={back} className='btn glass' style={{ fontSize: 16 }}>Về trang phim</Link>
                </div>
              </>
            )}
          </div>
        </div>
        <div className={css.controls}>
          <input className={css.seek} type='range' min={0} max={Math.max(1, time.d)} step={1} value={time.t} disabled={!ready} aria-label='Tua phim' aria-valuetext={`${clock(time.t)} trên ${clock(time.d)}`}
            style={{ '--v': `${time.d ? (time.t / time.d) * 100 : 0}%` } as CSSProperties} onChange={e => { if (video.current) video.current.currentTime = +e.target.value }} />
          <div>
            <button className='btn white' disabled={!ready} onClick={toggle}>{playing ? 'Dừng' : 'Phát'}</button>
            <button className='btn glass' disabled={!ready} onClick={() => skip(-10)} aria-label='Lùi 10 giây'>-10</button>
            <button className='btn glass' disabled={!ready} onClick={() => skip(10)} aria-label='Tiến 10 giây'>+10</button>
            <output>{clock(time.t)} / {clock(time.d)}</output>
            {source?.subtitles?.length ? <button className='btn glass' disabled={!ready} aria-pressed={subs} onClick={() => setSubs(!subs)}>Phụ đề</button> : null}
            <button className='btn glass' disabled={!ready} aria-pressed={!muted} onClick={mute}>Âm thanh</button>
            <button className='btn glass' disabled={!ready} onClick={faster}>Tốc độ {speed}x</button>
            <button className='btn glass' disabled={!ready} aria-pressed={glow} onClick={() => setGlow(!glow)}>Ánh sáng nền</button>
            <button className='btn glass' disabled={!ready} onClick={full}>Toàn màn hình</button>
            {next && <Link className='btn white' href={watchHref(film, next)}>Tập sau</Link>}
          </div>
        </div>
      </div>
      <div className={css.after}>
        <div className='row'>
          <button className='btn white' onClick={markSeen}>{at ? 'Đánh dấu đã xem tập này' : 'Đánh dấu đã xem'}</button>
          <SaveButton film={film} />
        </div>
        {ready && <p className='soft'>Phím tắt: cách để dừng, mũi tên để tua, C phụ đề, M âm thanh, F toàn màn hình.</p>}
      </div>
    </>
  )
}
