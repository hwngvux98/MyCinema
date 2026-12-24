import { describe, expect, it } from 'vitest'
import { duration, nextEpisode, parseBrowse, toFilm } from '@/lib/normalize'

describe('toFilm', () => {
  it('đọc phim lẻ và phim bộ về cùng một kiểu', () => {
    expect(toFilm({ id: 1, title: 'Đảo bay', release_date: '2024-05-01', vote_average: 7.84, vote_count: 9, genre_ids: [28], poster_path: '/p.jpg', backdrop_path: '/b.jpg', overview: 'x' }, 'movie')).toEqual({
      kind: 'movie', id: 1, title: 'Đảo bay', year: '2024', rating: '7.8', genres: ['Hành động'], overview: 'x',
      poster: 'https://image.tmdb.org/t/p/w342/p.jpg', backdrop: 'https://image.tmdb.org/t/p/w1280/b.jpg',
    })
    expect(toFilm({ id: 1, name: 'Phố cũ', first_air_date: '2020-01-01', media_type: 'tv' }, 'movie').kind).toBe('tv')
  })
  it('thiếu ảnh, ngày, điểm vẫn ra phim dùng được', () => {
    expect(toFilm({ id: 2, name: 'Phố cũ', release_date: '', vote_average: 0, vote_count: 0 }, 'tv')).toEqual({
      kind: 'tv', id: 2, title: 'Phố cũ', year: '', rating: '', genres: [], overview: '', poster: null, backdrop: null,
    })
    expect(toFilm({ id: 3 }, 'movie').title).toBe('Chưa có tên')
  })
  it('dùng tiếng Anh khi chưa có bản dịch, giữ tên Việt khi có', () => {
    const en = { id: 4, title: 'Your Name', overview: 'Two strangers' }
    const ja = { id: 4, title: '君の名は。', original_title: '君の名は。', original_language: 'ja', overview: '' }
    expect(toFilm(ja, 'movie', en)).toMatchObject({ title: 'Your Name', overview: 'Two strangers' })
    expect(toFilm({ ...ja, title: 'Tên cậu là gì?', overview: 'Hai người lạ' }, 'movie', en)).toMatchObject({ title: 'Tên cậu là gì?', overview: 'Hai người lạ' })
    const vi = { id: 5, title: 'Mắt biếc', original_title: 'Mắt biếc', original_language: 'vi' }
    expect(toFilm(vi, 'movie', { id: 5, title: 'Dreamy Eyes' }).title).toBe('Mắt biếc')
  })
})

describe('nextEpisode', () => {
  const seasons = [{ number: 0, count: 3 }, { number: 1, count: 2 }, { number: 2, count: 4 }]
  it('sang tập kế, rồi sang mùa kế', () => {
    expect(nextEpisode(seasons, [1, 2], { s: 2, e: 4 }, 1, 1)).toEqual({ s: 1, e: 2 })
    expect(nextEpisode(seasons, [1, 2], { s: 2, e: 4 }, 1, 2)).toEqual({ s: 2, e: 1 })
  })
  it('không mời xem tập chưa chiếu hoặc sau tập cuối', () => {
    expect(nextEpisode(seasons, [1, 2, 3, 4], { s: 2, e: 2 }, 2, 2)).toBeNull()
    expect(nextEpisode(seasons, [1, 2], { s: 1, e: 2 }, 1, 2)).toBeNull()
    expect(nextEpisode(seasons, [1, 2, 3, 4], { s: 2, e: 4 }, 2, 4)).toBeNull()
    expect(nextEpisode(seasons, [1, 2], null, 1, 2)).toBeNull()
  })
  it('đánh số tập không liền vẫn đúng', () => {
    expect(nextEpisode([{ number: 1, count: 3 }], [13, 15, 16], { s: 1, e: 16 }, 1, 13)).toEqual({ s: 1, e: 15 })
  })
})

describe('parseBrowse', () => {
  it('nhận giá trị đúng', () => expect(parseBrowse('movie', { genre: '28', sort: 'rating', page: '3' })).toEqual({ genre: 28, sort: 'rating', page: 3 }))
  it('giá trị lạ về mặc định', () => {
    const d = { genre: 0, sort: 'popular', page: 1 }
    expect(parseBrowse('movie', { genre: 'abc', sort: 'x', page: '-4' })).toEqual(d)
    expect(parseBrowse('movie', { genre: ['28', '1'], sort: undefined, page: '9999' })).toEqual({ ...d, page: 500 })
    expect(parseBrowse('tv', { genre: '27' })).toEqual(d) // Kinh dị chỉ có ở phim lẻ
  })
})

it('đọc thời lượng', () => {
  expect([0, 45, 60, 112].map(duration)).toEqual(['', '45 phút', '1 giờ', '1 giờ 52 phút'])
})
