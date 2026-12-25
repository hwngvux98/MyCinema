import type { Kind } from './types'

/** ID thể loại của TMDB. Bản tiếng Việt của họ thiếu nhiều tên nên đặt tại đây. */
export const GENRES: Record<Kind, Record<number, string>> = {
  movie: {
    28: 'Hành động', 12: 'Phiêu lưu', 16: 'Hoạt hình', 35: 'Hài', 80: 'Tội phạm', 99: 'Tài liệu',
    18: 'Chính kịch', 10751: 'Gia đình', 14: 'Kỳ ảo', 36: 'Lịch sử', 27: 'Kinh dị', 10402: 'Âm nhạc',
    9648: 'Bí ẩn', 10749: 'Lãng mạn', 878: 'Viễn tưởng', 53: 'Giật gân', 10752: 'Chiến tranh', 37: 'Miền Tây',
  },
  tv: {
    10759: 'Hành động, phiêu lưu', 16: 'Hoạt hình', 35: 'Hài', 80: 'Tội phạm', 99: 'Tài liệu',
    18: 'Chính kịch', 10751: 'Gia đình', 10762: 'Thiếu nhi', 9648: 'Bí ẩn', 10765: 'Viễn tưởng, kỳ ảo',
    10764: 'Truyền hình thực tế', 10766: 'Phim dài tập', 10767: 'Trò chuyện', 10768: 'Chiến tranh, chính trị',
    10763: 'Tin tức', 37: 'Miền Tây',
  },
}

export const genreName = (id: number) => GENRES.movie[id] ?? GENRES.tv[id]
