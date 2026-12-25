import { expect, test } from '@playwright/test'

// cả hai cùng bật tắt một máy chủ giả nên phải chạy lần lượt
test.describe.configure({ mode: 'serial' })

test('TMDB lỗi một phần thì phần khác vẫn hiện, bấm thử lại là có', async ({ page, request }) => {
  // tham số chưa từng gọi nên không nằm trong bộ nhớ đệm
  await request.get('http://127.0.0.1:4010/break?path=season')
  await page.goto('/tv/77')
  await expect(page.locator('h1')).toContainText('77')
  await expect(page.getByText('Không tải được danh sách tập')).toBeVisible()
  await request.get('http://127.0.0.1:4010/break?path=')
  await page.getByRole('button', { name: 'Thử lại' }).click()
  await expect(page.locator('.episodes > *')).toHaveCount(2)
})

test('TMDB lỗi hẳn thì có trang báo và nút thử lại', async ({ page, request }) => {
  await request.get('http://127.0.0.1:4010/break?path=movie')
  await page.goto('/movie/78')
  await expect(page.getByText('Không tải được trang này')).toBeVisible()
  await request.get('http://127.0.0.1:4010/break?path=')
  await page.getByRole('button', { name: 'Thử lại' }).click()
  await expect(page.locator('h1')).toContainText('78')
})
