import { describe, expect, it } from 'vitest'
import { EMPTY, finish, isEmpty, keyOf, merge, parse, rate, removeItem, setProgress, toggleSaved, type Snap } from '@/lib/library'

const movie: Snap = { kind: 'movie', id: 7, title: 'Đảo bay', year: '2024', poster: null, backdrop: null }
const show: Snap = { ...movie, kind: 'tv', title: 'Phố cũ' }

it('phim lẻ và phim bộ trùng ID không lẫn nhau', () => {
  const l = toggleSaved(toggleSaved(EMPTY, movie, 1), show, 2)
  expect(Object.keys(l.saved)).toEqual(['movie:7', 'tv:7'])
  expect(Object.keys(toggleSaved(l, movie, 3).saved)).toEqual(['tv:7'])
  expect(EMPTY.saved).toEqual({})
})
it('xem xong phim lẻ thì sang Đã xem và giữ số sao cũ', () => {
  let l = rate(finish(EMPTY, movie, null, 1), 'movie:7', 4)
  l = finish(setProgress(l, movie, { t: 50, d: 100 }, 2), movie, null, 3)
  expect(l.progress).toEqual({})
  expect(l.seen['movie:7']).toMatchObject({ at: 3, rating: 4 })
})
it('phim bộ sang tập kế, hết tập cuối mới tính đã xem', () => {
  const l = finish(setProgress(EMPTY, show, { t: 99, d: 100, s: 1, e: 1 }, 1), show, { s: 1, e: 2 }, 2)
  expect(l.progress['tv:7']).toMatchObject({ s: 1, e: 2, t: 0 })
  expect(l.seen).toEqual({})
  const end = finish(l, show, null, 3)
  expect(end.progress).toEqual({})
  expect(end.seen['tv:7']?.rating).toBe(0)
})
it('gỡ một mục', () => expect(removeItem(toggleSaved(EMPTY, movie, 1), 'saved', keyOf(movie)).saved).toEqual({}))

describe('parse', () => {
  it('đọc lại đúng thứ đã lưu', () => {
    const l = setProgress(toggleSaved(EMPTY, movie, 1), show, { t: 5, d: 10, s: 1, e: 2 }, 2)
    expect(parse(JSON.stringify(l))).toEqual(l)
  })
  it('dữ liệu hỏng thành danh sách trống, mục hỏng bị bỏ', () => {
    for (const bad of [null, '', '{', '[]', 'null', '3', '{"saved":[1],"seen":"x"}']) expect(parse(bad)).toEqual(EMPTY)
    const l = toggleSaved(EMPTY, movie, 1)
    expect(parse(JSON.stringify({ ...l, saved: { ...l.saved, 'movie:8': { title: 5 }, 'movie:9': { ...movie, at: 1 } }, progress: { 'movie:7': { ...movie, at: 1, t: 'a', d: 1 } } }))).toEqual(l)
  })
  it('không nhận link ảnh lạ từ file nhập', () => {
    const l = parse(JSON.stringify({ saved: { 'movie:7': { ...movie, at: 1, poster: 'javascript:alert(1)' } } }))
    expect(l.saved['movie:7']?.poster).toBeNull()
  })
})

it('gộp file nhập vào, giữ mục mới hơn', () => {
  const a = setProgress(toggleSaved(EMPTY, movie, 1), movie, { t: 50, d: 100 }, 5)
  const b = setProgress(toggleSaved(EMPTY, show, 1), movie, { t: 10, d: 100 }, 2)
  const m = merge(a, b)
  expect(m.progress['movie:7']?.t).toBe(50)
  expect(Object.keys(m.saved)).toEqual(['movie:7', 'tv:7'])
  expect([isEmpty(m), isEmpty(EMPTY)]).toEqual([false, true])
})
