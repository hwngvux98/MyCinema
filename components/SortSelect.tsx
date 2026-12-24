'use client'
import { useRouter } from 'next/navigation'
import { SORTS } from '@/lib/normalize'
import type { Sort } from '@/lib/types'

export function SortSelect({ value, hrefs }: { value: Sort; hrefs: Record<Sort, string> }) {
  const router = useRouter()
  return (
    <select aria-label='Sắp xếp' value={value} onChange={e => router.push(hrefs[e.target.value as Sort], { scroll: false })}>
      {Object.entries(SORTS).map(([k, name]) => <option key={k} value={k}>{name}</option>)}
    </select>
  )
}
