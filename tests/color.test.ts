import sharp from 'sharp'
import { expect, it } from 'vitest'
import { contrastOnWhite, dominant, pageColor, readable } from '@/lib/color'

it('nền trang luôn đủ tối cho chữ trắng', () => {
  for (const c of [[255, 255, 255], [255, 240, 0], [0, 0, 0], [122, 47, 61], [0, 255, 255]] as const)
    expect(contrastOnWhite(pageColor(readable(c)))).toBeGreaterThanOrEqual(4.5)
})
it('nút kính, phần sáng nhất, cũng đủ tối', () => {
  for (const c of [[255, 255, 255], [255, 240, 0], [0, 255, 255]] as const)
    expect(contrastOnWhite(readable(c))).toBeGreaterThanOrEqual(4.5)
})
it('giữ sắc của ảnh, không lấy màu xám trung bình', async () => {
  const red = await sharp({ create: { width: 20, height: 20, channels: 3, background: '#c01818' } }).png().toBuffer()
  const mix = await sharp({ create: { width: 60, height: 20, channels: 3, background: '#808080' } }).composite([{ input: red, left: 0, top: 0 }]).png().toBuffer()
  const [r, g, b] = await dominant(mix)
  expect(r).toBeGreaterThan(g * 2)
  expect(r).toBeGreaterThan(b * 2)
})
