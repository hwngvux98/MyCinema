'use client'
import { useRouter } from 'next/navigation'
import { useTransition } from 'react'

export function Retry({ what = 'phần này' }: { what?: string }) {
  const router = useRouter()
  const [busy, start] = useTransition()
  return (
    <div className='note' role='alert'>
      <p className='soft'>Không tải được {what} từ TMDB. Kiểm tra mạng rồi thử lại.</p>
      <button className='btn glass' disabled={busy} onClick={() => start(() => router.refresh())}>{busy ? 'Đang tải' : 'Thử lại'}</button>
    </div>
  )
}
