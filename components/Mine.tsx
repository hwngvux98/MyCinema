'use client'
import Link from 'next/link'
import { useState, type ChangeEvent } from 'react'
import { isEmpty, keyOf, merge, parse, rate, removeItem } from '@/lib/library'
import { readLibrary, updateLibrary, useLibrary } from '@/lib/useLibrary'
import { ContinueList } from './Continue'
import { FilmGrid } from './FilmGrid'
import css from './Mine.module.css'
import { Poster } from './Poster'

const Star = () => <svg viewBox='0 0 24 24' aria-hidden='true'><path fill='currentColor' d='M12 2.600l2.900 6.100 6.700.900-4.900 4.600 1.200 6.600L12 17.600l-5.900 3.200 1.200-6.600L2.400 9.600l6.700-.900z' /></svg>
const newest = <T extends { at: number }>(group: Record<string, T>) => Object.values(group).sort((a, b) => b.at - a.at)

function download() {
  const url = URL.createObjectURL(new Blob([JSON.stringify(readLibrary(), null, 2)], { type: 'application/json' }))
  const a = Object.assign(document.createElement('a'), { href: url, download: 'mycinema.json' })
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export function Mine() {
  const lib = useLibrary()
  const [note, setNote] = useState('')

  const load = async (e: ChangeEvent<HTMLInputElement>) => {
    const input = e.target
    const file = input.files?.[0]
    if (!file) return
    const added = parse(await file.text())
    input.value = ''
    if (isEmpty(added)) return setNote('File này không có dữ liệu MyCinema.')
    updateLibrary(l => merge(l, added))
    setNote('Đã nạp dữ liệu từ file.')
  }

  if (!lib) return <div className='page'><h1>Của tôi</h1></div>
  const saved = newest(lib.saved)
  const seen = newest(lib.seen)
  return (
    <>
      <div className='page' style={{ paddingBottom: 20 }}>
        <h1>Của tôi</h1>
        <h2>Xem tiếp</h2>
        <ContinueList empty={<p className='soft'>Phim bạn dừng giữa chừng sẽ nằm ở đây.</p>} />
      </div>
      <section className='section'>
        <h2>Đã lưu</h2>
        {saved.length ? <FilmGrid films={saved} /> : <div className='note'><p className='soft'>Chưa lưu phim nào. Bấm &quot;Lưu lại&quot; ở trang phim để cất vào đây.</p><Link className='btn white' href='/movie'>Xem danh sách phim</Link></div>}
      </section>
      <section className='section'>
        <h2>Đã xem</h2>
        {!seen.length && <p className='soft'>Phim xem xong sẽ nằm ở đây để bạn chấm điểm.</p>}
        <ul className={css.log}>
          {seen.map(f => {
            const key = keyOf(f)
            return (
              <li key={key}>
                <div className={css.pic}><Poster title={f.title} src={f.backdrop ?? f.poster} /></div>
                <Link href={`/${f.kind}/${f.id}`}><b>{f.title}</b><small>Xem ngày {new Date(f.at).toLocaleDateString('vi-VN')}</small></Link>
                <span className={css.stars} role='group' aria-label={`Chấm điểm ${f.title}`}>
                  {[1, 2, 3, 4, 5].map(n => (
                    <button key={n} className={n <= f.rating ? css.on : ''} aria-label={`${n} sao`} aria-pressed={n === f.rating} onClick={() => updateLibrary(l => rate(l, key, n === f.rating ? 0 : n))}><Star /></button>
                  ))}
                </span>
                <button className={css.drop} aria-label={`Gỡ ${f.title} khỏi Đã xem`} onClick={() => updateLibrary(l => removeItem(l, 'seen', key))}>Gỡ</button>
              </li>
            )
          })}
        </ul>
      </section>
      <section className='section'>
        <h2>Sao lưu</h2>
        <div className='note'>
          <p className='soft'>Danh sách của bạn chỉ nằm trong trình duyệt này. Tải ra file để giữ lại hoặc chuyển sang máy khác.</p>
          <div className='row'>
            <button className='btn glass' disabled={isEmpty(lib)} onClick={download}>Tải ra file</button>
            <label className={`btn glass ${css.pick}`} style={{ cursor: 'pointer' }}>Nạp từ file<input className={css.file} type='file' accept='application/json,.json' onChange={load} /></label>
          </div>
          <p role='status'>{note}</p>
        </div>
      </section>
    </>
  )
}
