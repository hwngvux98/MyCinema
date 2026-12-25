'use client'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useEffect } from 'react'
import css from './Header.module.css'

const LINKS = [['/', 'Trang chủ'], ['/movie', 'Phim lẻ'], ['/tv', 'Phim bộ'], ['/mine', 'Của tôi']] as const

export function Header() {
  const path = usePathname()
  const router = useRouter()

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== '/' || e.ctrlKey || e.metaKey || e.altKey || (e.target as Element).matches('input, select, textarea')) return
      e.preventDefault()
      router.push('/search')
    }
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  }, [router])

  if (path.endsWith('/watch')) return null
  return (
    <header className={css.header}>
      <Link href='/' className={css.logo}>MyCinema</Link>
      <nav className={`${css.nav} glass`} aria-label='Chính'>
        {LINKS.map(([href, name]) => <Link key={href} href={href} aria-current={path === href ? 'page' : undefined}>{name}</Link>)}
      </nav>
      <span className={css.end}><Link href='/search' className='btn glass'>Tìm phim</Link></span>
    </header>
  )
}
