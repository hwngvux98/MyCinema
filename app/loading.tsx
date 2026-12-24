import { GridWait } from '@/components/FilmGrid'

export default function Loading() {
  return <div className='page' role='status' aria-label='Đang tải'><GridWait n={12} /></div>
}
