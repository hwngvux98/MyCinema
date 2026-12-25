import { afterEach, expect, it, vi } from 'vitest'
import { getSource, type Target } from '@/lib/source'

const movie: Target = { tmdbId: 603, imdbId: 'tt0133093', kind: 'movie' }
const tv: Target = { tmdbId: 1396, imdbId: null, kind: 'tv', season: 2, episode: 5 }
const at = async (template: string, target: Target) => {
  vi.stubEnv('VIDEO_SOURCE_URL', template)
  return (await getSource(target))?.src ?? null
}
afterEach(() => vi.unstubAllEnvs())

it('một mẫu dùng cho cả phim lẻ và phim bộ', async () => {
  const t = 'https://phim.example/{kind}/{tmdb}[/{season}/{episode}].mp4'
  expect(await at(t, movie)).toBe('https://phim.example/movie/603.mp4')
  expect(await at(t, tv)).toBe('https://phim.example/tv/1396/2/5.mp4')
})
it('file trong thư mục public', async () => expect(await at(' /phim/{tmdb}.mp4 ', movie)).toBe('/phim/603.mp4'))
it('mã IMDb: có thì điền, phim không có mã thì coi như chưa có nguồn', async () => {
  expect(await at('https://a.example/{imdb}.mp4', movie)).toBe('https://a.example/tt0133093.mp4')
  expect(await at('https://a.example/{imdb}.mp4', tv)).toBeNull()
})
it('để trống, sai dạng hoặc gõ nhầm tên chỗ điền thì chưa có nguồn', async () => {
  for (const t of ['', '  ', 'phim/{tmdb}.mp4', 'javascript:alert(1)', 'https://a.example/{tmbd}.mp4', 'https://a.example/{season}.mp4']) expect(await at(t, movie), t).toBeNull()
})
