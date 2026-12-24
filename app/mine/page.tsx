import type { Metadata } from 'next'
import { Mine } from '@/components/Mine'
import { Theme } from '@/components/Theme'

export const metadata: Metadata = { title: 'Của tôi' }

export default function MinePage() {
  return <><Theme color='#5b4a2e' /><Mine /></>
}
