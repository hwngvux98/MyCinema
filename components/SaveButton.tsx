'use client'
import { keyOf, toggleSaved, type Snap } from '@/lib/library'
import { updateLibrary, useLibrary } from '@/lib/useLibrary'

export function SaveButton({ film }: { film: Snap }) {
  const saved = Boolean(useLibrary()?.saved[keyOf(film)])
  return <button className='btn glass' aria-pressed={saved} onClick={() => updateLibrary(l => toggleSaved(l, film))}>{saved ? 'Đã lưu' : 'Lưu lại'}</button>
}
