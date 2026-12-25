import { SearchBox } from '@/components/SearchBox'

export default function NotFound() {
  return (
    <div className='page'>
      <div className='note' style={{ marginBottom: 40 }}>
        <h1>Không có trang này</h1>
        <p className='soft'>Phim có thể đã bị gỡ khỏi TMDB, hoặc đường dẫn bị sai. Thử tìm lại theo tên.</p>
      </div>
      <SearchBox value='' autoFocus={false} />
    </div>
  )
}
