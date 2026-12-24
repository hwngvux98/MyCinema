'use client'
import { useRef, useState } from 'react'

export function Trailer({ id, title }: { id: string; title: string }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [open, setOpen] = useState(false)
  return (
    <>
      <button className='btn glass' onClick={() => { setOpen(true); dialog.current?.showModal() }}>Trailer</button>
      <dialog ref={dialog} aria-label={`Trailer ${title}`} onClose={() => setOpen(false)} onClick={e => e.target === e.currentTarget && e.currentTarget.close()}>
        <button className='btn white' onClick={() => dialog.current?.close()}>Đóng</button>
        {open && <iframe src={`https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}?autoplay=1`} title={`Trailer ${title}`} allow='autoplay; encrypted-media; fullscreen' allowFullScreen />}
      </dialog>
    </>
  )
}
