// TMDB giả cho test trình duyệt: dữ liệu cố định, có đủ các trường hợp thiếu thông tin
import { createReadStream, readdirSync, statSync } from 'node:fs'
import { createServer } from 'node:http'
import { fileURLToPath } from 'node:url'

const IMG = fileURLToPath(new URL('../mock/img/', import.meta.url))
const pics = readdirSync(IMG).filter(f => f.endsWith('.jpg'))
const names = ['Thành phố hoàng hôn', 'Vòm ánh sáng', 'Đảo bay', 'Người nuôi rồng', 'Mùa hoa chuông', 'Cánh tay thép', 'Dưới lòng hang', 'Lửa trong lều']
const film = (id, tv) => ({
  id, [tv ? 'name' : 'title']: id === 3 ? '空の島' : `${names[id % 8]} ${id}`, [tv ? 'original_name' : 'original_title']: id === 3 ? '空の島' : `Film ${id}`,
  original_language: id === 3 ? 'ja' : 'en', overview: id === 3 ? '' : 'Một cô gái trèo lên mái nhà cao nhất thành phố để tìm con rồng đã bay mất.',
  [tv ? 'first_air_date' : 'release_date']: id === 2 ? '' : '2024-03-01', vote_average: 7.4, vote_count: id === 2 ? 0 : 900, genre_ids: [28, 18],
  poster_path: id === 2 ? null : `/${pics[id % pics.length]}`, backdrop_path: id === 2 ? null : `/${pics[(id * 3 + 1) % pics.length]}`,
})
const english = (f, tv) => ({ ...f, [tv ? 'name' : 'title']: `English ${f.id}`, overview: `English overview ${f.id}` })
const page = (n, tv, en, from = 1) => Array.from({ length: 20 }, (_, i) => film(from + (n - 1) * 20 + i, tv)).map(f => (en ? english(f, tv) : f))
let broken = ''

createServer((req, res) => {
  const url = new URL(req.url, 'http://x')
  const path = url.pathname
  const q = url.searchParams
  const send = (body, status = 200) => { res.writeHead(status, { 'content-type': 'application/json' }); res.end(JSON.stringify(body)) }
  if (path === '/break') { broken = q.get('path') ?? ''; return send({}) }
  if (path.startsWith('/img/')) { res.writeHead(200, { 'content-type': 'image/jpeg' }); return createReadStream(IMG + path.split('/').pop()).pipe(res) }
  if (path === '/video.mp4') {
    const size = statSync(IMG + 'p1.mp4').size
    const m = /bytes=(\d+)-(\d*)/.exec(req.headers.range ?? '')
    const [a, z] = m ? [+m[1], m[2] ? +m[2] : size - 1] : [0, size - 1]
    res.writeHead(m ? 206 : 200, { 'content-type': 'video/mp4', 'accept-ranges': 'bytes', 'content-length': z - a + 1, ...(m && { 'content-range': `bytes ${a}-${z}/${size}` }) })
    return createReadStream(IMG + 'p1.mp4', { start: a, end: z }).on('error', () => res.end()).pipe(res)
  }
  if (q.get('api_key') !== 'test-key') return send({}, 401)
  if (broken && path.includes(broken)) return send({}, 500)
  const en = q.get('language') === 'en-US'
  const n = Number(q.get('page') ?? 1)
  let m
  if (path === '/3/trending/all/week') return send({ page: 1, total_pages: 1, results: [...page(1, false, en).slice(0, 7).map(f => ({ ...f, media_type: 'movie' })), { ...film(1, true), media_type: 'tv' }, { id: 99, media_type: 'person', name: 'Ai đó' }] })
  if (path === '/3/search/multi') {
    const text = q.get('query')
    if (text === 'zzz') return send({ page: 1, total_pages: 0, results: [] })
    return send({ page: n, total_pages: 2, results: page(n, false, en).map(f => ({ ...f, title: `${text} ${f.id}`, media_type: 'movie' })) })
  }
  if ((m = /^\/3\/(?:discover\/(movie|tv)|movie\/now_playing)$/.exec(path))) {
    const from = 1 + 100 * Number(q.has('with_genres')) + 200 * Number((q.get('sort_by') ?? '').startsWith('vote'))
    return send({ page: n, total_pages: 3, results: page(n, m[1] === 'tv', en, from) })
  }
  if ((m = /^\/3\/tv\/(\d+)\/season\/(\d+)$/.exec(path)))
    return send({ episodes: Array.from({ length: +m[2] + 1 }, (_, i) => ({ episode_number: i + 1, name: en ? `Pilot ${i + 1}` : `Tập ${i + 1}`, runtime: 46, still_path: null, air_date: +m[2] === 2 && i === 2 ? '2999-01-01' : '2024-01-01' })) })
  if ((m = /^\/3\/(movie|tv)\/(\d+)$/.exec(path)) && +m[2] < 900) {
    const tv = m[1] === 'tv'
    const f = film(+m[2], tv)
    return send({
      ...f, genres: [{ id: 28 }, { id: 18 }], runtime: 112, external_ids: { imdb_id: 'tt0000001' },
      ...(tv && { seasons: [{ season_number: 0, episode_count: 2 }, { season_number: 1, episode_count: 2 }, { season_number: 2, episode_count: 3 }], last_episode_to_air: { season_number: 2, episode_number: 2 } }),
      credits: { cast: f.id === 2 ? [] : [{ id: 1, name: 'Diễn viên Một', character: 'Sintel', profile_path: null }] },
      videos: { results: f.id === 1 ? [{ site: 'YouTube', type: 'Trailer', key: 'abc' }] : [] },
      recommendations: { results: page(1, tv).slice(3, 9) },
      translations: { translations: [{ iso_639_1: 'en', data: { title: `English ${f.id}`, name: `English ${f.id}`, overview: `English overview ${f.id}` } }] },
    })
  }
  send({}, 404)
}).listen(4010, '127.0.0.1')
