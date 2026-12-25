import type { Metadata } from 'next'
import { BrowsePage } from '@/components/BrowsePage'
import type { Params } from '@/lib/normalize'

export const metadata: Metadata = { title: 'Phim bộ' }

export default function Series({ searchParams }: { searchParams: Promise<Params> }) {
  return <BrowsePage kind='tv' title='Phim bộ' color='#6b2f1c' params={searchParams} />
}
