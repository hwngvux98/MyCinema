'use client'

export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <div className='page'>
      <div className='note'>
        <h1>Không tải được trang này</h1>
        <p className='soft'>TMDB đang không trả lời. Kiểm tra mạng hoặc khóa TMDB rồi thử lại.</p>
        <button className='btn white' onClick={() => { reset(); location.reload() }}>Thử lại</button>
      </div>
    </div>
  )
}
