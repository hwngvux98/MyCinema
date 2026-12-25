import type { Metadata } from 'next'
import { BrowsePage } from '@/components/BrowsePage'
import type { Params } from '@/lib/normalize'

export const metadata: Metadata = { title: 'Phim lẻ' }

export default function Movies({ searchParams }: { searchParams: Promise<Params> }) {
  return <BrowsePage kind='movie' title='Phim lẻ' color='#35566b' params={searchParams} />
}
