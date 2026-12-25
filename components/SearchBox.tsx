'use client'
import { useRouter } from 'next/navigation'
import { useEffect, useRef } from 'react'
import css from './SearchBox.module.css'

export function SearchBox({ value, autoFocus = true }: { value: string; autoFocus?: boolean }) {
  const router = useRouter()
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const sent = useRef(value)
  useEffect(() => () => clearTimeout(timer.current), [])

  const go = (text: string) => {
    clearTimeout(timer.current)
    const q = text.trim()
    if (q === sent.current) return
    sent.current = q
    router.replace(q ? `/search?q=${encodeURIComponent(q)}` : '/search', { scroll: false })
  }
  return (
    <form role='search' action='/search' onSubmit={e => { e.preventDefault(); go(new FormData(e.currentTarget).get('q') as string) }}>
      <input className={css.input} type='search' name='q' defaultValue={value} maxLength={100} autoFocus={autoFocus} autoComplete='off' placeholder='Tìm tên phim' aria-label='Tìm tên phim'
        onChange={e => { const text = e.target.value; clearTimeout(timer.current); timer.current = setTimeout(() => go(text), 350) }} />
    </form>
  )
}
