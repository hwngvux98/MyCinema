import { expect, test, type Page } from '@playwright/test'

const errors = new WeakMap<Page, string[]>()
test.beforeEach(({ page }) => {
  const list: string[] = []
  errors.set(page, list)
  page.on('pageerror', e => list.push(e.message))
  page.on('console', m => { if (m.type() === 'error' && !/404|youtube/i.test(m.text() + m.location().url)) list.push(m.text()) })
})
test.afterEach(({ page }) => expect(errors.get(page)).toEqual([]))

const store = (page: Page) => page.evaluate(() => JSON.parse(localStorage.getItem('mycinema:v1') ?? '{}'))
const hue = (page: Page) => page.evaluate(() => [...document.querySelectorAll('style')].map(s => s.textContent).find(t => t?.startsWith(':root{--h')))

test('không trang nào tràn ngang, kể cả ở 360px', async ({ page }) => {
  for (const width of [page.viewportSize()!.width, 360]) {
    await page.setViewportSize({ width, height: 800 })
    for (const path of ['/', '/movie', '/tv', '/movie/2', '/tv/1', '/tv/1/watch?s=1&e=1', '/movie/9/watch', '/search?q=rong', '/mine', '/khong-co']) {
      await page.goto(path)
      await expect(page.locator('main')).not.toBeEmpty()
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), `${path} ${width}`).toBeLessThanOrEqual(0)
      expect(await page.locator('body').innerText()).not.toMatch(/undefined|NaN|null/)
    }
  }
})

test('trang chủ: đổi phim đổi màu, lưu và nhớ sau khi tải lại', async ({ page }) => {
  await page.goto('/')
  const strip = page.getByRole('group', { name: 'Chọn phim nổi bật' })
  await expect(strip.getByRole('button')).toHaveCount(7) // phim thiếu ảnh nền và người nổi tiếng bị loại
  const before = await hue(page)
  await strip.getByRole('button').nth(1).click()
  await expect(page.locator('h1')).toHaveText('English 3') // chưa dịch nên dùng tên tiếng Anh
  expect(await hue(page)).not.toBe(before)
  await page.keyboard.press('ArrowRight')
  await expect(page.locator('h1')).toHaveText('Mùa hoa chuông 4')
  await page.getByRole('button', { name: 'Lưu lại' }).click()
  await expect(page.getByRole('button', { name: 'Đã lưu' })).toBeVisible()
  await page.goto('/mine')
  await expect(page.getByText('Mùa hoa chuông 4')).toBeVisible()
})

test('danh sách: lọc, sắp xếp, xem thêm, quay lại', async ({ page }) => {
  await page.goto('/movie')
  const cards = page.locator('.grid a')
  await expect(cards).toHaveCount(20)
  await page.getByRole('button', { name: 'Xem thêm' }).click()
  await expect(cards).toHaveCount(40)
  await page.getByRole('link', { name: 'Kinh dị' }).click()
  await expect(page).toHaveURL('/movie?genre=27')
  await expect(cards.first()).toHaveAttribute('href', '/movie/101')
  await page.getByLabel('Sắp xếp').selectOption('rating')
  await expect(page).toHaveURL('/movie?genre=27&sort=rating')
  await expect(cards.first()).toHaveAttribute('href', '/movie/301')
  await page.goBack()
  await expect(cards.first()).toHaveAttribute('href', '/movie/101')
  await page.goto('/movie?genre=abc&sort=x&page=-1')
  await expect(cards.first()).toHaveAttribute('href', '/movie/1')
})

test('tìm phim: lấy từ khóa cuối, bỏ qua khoảng trắng, báo khi trống', async ({ page }) => {
  await page.goto('/')
  // phím tắt chỉ có tác dụng khi trang đã chạy xong JavaScript
  await expect(async () => {
    await page.keyboard.press('/')
    await expect(page).toHaveURL('/search', { timeout: 1500 })
  }).toPass()
  const box = page.getByRole('searchbox')
  await expect(box).toBeFocused()
  await box.fill('   ')
  await page.waitForTimeout(500)
  await expect(page).toHaveURL('/search')
  await box.pressSequentially('con rong', { delay: 30 })
  await expect(page).toHaveURL('/search?q=con%20rong')
  await expect(page.locator('.grid a').first()).toContainText('con rong 1')
  await page.getByRole('button', { name: 'Xem thêm' }).click()
  await expect(page.locator('.grid a')).toHaveCount(40)
  await box.fill('zzz')
  await expect(page.getByText('Không tìm thấy phim nào')).toBeVisible()
})

test('chi tiết: trailer, mùa, tập chưa chiếu', async ({ page }) => {
  await page.route(/youtube/, r => r.fulfill({ body: '' }))
  await page.goto('/movie/1')
  await expect(page.locator('.meta')).toContainText('1 giờ 52 phút')
  await page.getByRole('button', { name: 'Trailer' }).click()
  await expect(page.locator('dialog iframe')).toHaveAttribute('src', /nocookie.*abc/)
  await page.keyboard.press('Escape')
  await expect(page.locator('iframe')).toHaveCount(0)
  await page.goto('/tv/1')
  await expect(page.getByRole('button', { name: 'Trailer' })).toHaveCount(1)
  await expect(page.locator('.episodes > *')).toHaveCount(2)
  await page.getByRole('link', { name: 'Mùa 2' }).click()
  await expect(page.locator('.episodes > *')).toHaveCount(3)
  await expect(page.locator('.episodes .soon')).toContainText('Chưa chiếu')
  await expect(page.locator('.episodes a')).toHaveCount(2)
})

test('chưa có nguồn: báo rõ, khóa nút, vẫn đánh dấu đã xem được', async ({ page }) => {
  await page.goto('/movie/9/watch')
  await expect(page.getByText('Phim này chưa có nguồn phát')).toBeVisible()
  await expect(page.locator('video')).toHaveCount(0)
  await expect(page.getByRole('button', { name: 'Phát', exact: true })).toBeDisabled()
  await expect(page.getByLabel('Tua phim')).toBeDisabled()
  await page.keyboard.press('ArrowRight')
  await page.getByRole('button', { name: 'Đánh dấu đã xem' }).click()
  await expect(page).toHaveURL('/mine')
  await page.getByRole('button', { name: '4 sao' }).click()
  await page.reload()
  await expect(page.getByRole('button', { name: '4 sao' })).toHaveAttribute('aria-pressed', 'true')
})

test('trình phát: phát, tua, phím tắt, phụ đề, nhớ chỗ xem', async ({ page }) => {
  await page.goto('/movie/1/watch')
  const v = page.locator('video')
  const at = () => v.evaluate((e: HTMLVideoElement) => e.currentTime)
  await expect.poll(() => v.evaluate((e: HTMLVideoElement) => e.duration)).toBeGreaterThan(40)
  if (await v.evaluate((e: HTMLVideoElement) => e.paused)) await page.getByRole('button', { name: 'Phát', exact: true }).click()
  await expect.poll(at).toBeGreaterThan(0.3)
  await expect.poll(() => v.evaluate((e: HTMLVideoElement) => (e.textTracks[0]?.activeCues?.[0] as VTTCue | undefined)?.text)).toBe('Câu phụ đề thử')
  await page.keyboard.press('c')
  await expect(page.getByRole('button', { name: 'Phụ đề' })).toHaveAttribute('aria-pressed', 'false')
  expect(await v.evaluate((e: HTMLVideoElement) => e.textTracks[0]?.mode)).toBe('hidden')
  await page.getByRole('button', { name: 'Tốc độ 1x' }).click()
  expect(await v.evaluate((e: HTMLVideoElement) => e.playbackRate)).toBe(1.25)
  await page.locator('h1').click()
  await page.keyboard.press('ArrowRight')
  await page.keyboard.press('ArrowRight')
  await expect.poll(at).toBeGreaterThan(20)
  await page.getByRole('button', { name: 'Dừng' }).click()
  const stopped = await at()
  await page.goto('/')
  await page.getByRole('link', { name: /Còn 1 phút/ }).click()
  await expect.poll(at).toBeGreaterThanOrEqual(stopped - 0.5)
})

test('phim bộ: gần hết tập thì chuyển tập kế, hết tập đã chiếu thì tính đã xem', async ({ page }) => {
  await page.goto('/tv/1/watch')
  await expect(page).toHaveURL('/tv/1/watch?s=1&e=1')
  const v = page.locator('video')
  const nearEnd = async () => {
    await expect.poll(() => v.evaluate((e: HTMLVideoElement) => e.duration)).toBeGreaterThan(40)
    await v.evaluate((e: HTMLVideoElement) => { e.currentTime = e.duration - 1.5 })
  }
  await nearEnd()
  await expect.poll(async () => (await store(page)).progress?.['tv:1']).toMatchObject({ s: 1, e: 2, t: 0 })
  await page.getByRole('link', { name: 'Tập sau' }).click()
  await expect(page).toHaveURL('/tv/1/watch?s=1&e=2')
  await page.getByRole('link', { name: 'Tập sau' }).click()
  await expect(page).toHaveURL('/tv/1/watch?s=2&e=1')
  await page.goto('/tv/1/watch?s=2&e=2')
  await expect(page.getByRole('link', { name: 'Tập sau' })).toHaveCount(0)
  await nearEnd()
  await expect.poll(async () => Boolean((await store(page)).seen?.['tv:1'])).toBe(true)
  expect((await store(page)).progress).toEqual({})
})

test('địa chỉ sai ra trang 404 có ô tìm', async ({ page }) => {
  for (const path of ['/movie/999', '/movie/abc', '/tv/1/watch?s=99&e=1', '/tv/1/watch?s=1&e=0', '/khong-co']) {
    await page.goto(path)
    await expect(page.getByText('Không có trang này'), path).toBeVisible()
    await expect(page.getByRole('searchbox')).toBeVisible()
  }
})

test('link web cũ vẫn tới đúng chỗ', async ({ page }) => {
  for (const [old, now] of [
    ['/movie/popular/1', '/movie'], ['/movie/upcoming', '/movie?sort=new'], ['/tv/top/2', '/tv?sort=rating'], ['/tv/airing/1', '/tv?sort=new'],
    ['/movie/genre/28?name=Action&page=2', '/movie?genre=28'], ['/movie/watch/1', '/movie/1/watch'], ['/search/tv/con%20rong?page=1', '/search?q=con'], ['/bookmark', '/mine'],
  ] as const) {
    await page.goto(old)
    const url = new URL(page.url())
    const want = new URL(now, url)
    expect(url.pathname, old).toBe(want.pathname)
    for (const [k, val] of want.searchParams) expect(url.searchParams.get(k), old).toContain(val)
  }
})

test('dữ liệu hỏng không làm hỏng web, tải ra và nạp lại được', async ({ page }) => {
  await page.goto('/mine')
  await page.evaluate(() => localStorage.setItem('mycinema:v1', '{hỏng'))
  await page.reload()
  await expect(page.getByText('Chưa lưu phim nào')).toBeVisible()
  const input = page.locator('input[type=file]')
  await input.setInputFiles({ name: 'x.json', mimeType: 'application/json', buffer: Buffer.from('[]') })
  await expect(page.getByText('File này không có dữ liệu MyCinema.')).toBeVisible()
  const lib = { saved: { 'movie:5': { kind: 'movie', id: 5, title: 'Phim từ file', year: '', poster: null, backdrop: null, at: 1 } } }
  await input.setInputFiles({ name: 'x.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(lib)) })
  await expect(page.locator('.card b', { hasText: 'Phim từ file' })).toBeVisible()
  const file = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Tải ra file' }).click()
  expect((await file).suggestedFilename()).toBe('mycinema.json')
})
