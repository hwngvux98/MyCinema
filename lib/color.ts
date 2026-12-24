import sharp from 'sharp'

type RGB = readonly [number, number, number]

export const DEFAULT_COLOR = '#7a2f3d'

const lin = (v: number) => (v / 255 <= 0.04045 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4)
const hex = (c: RGB) => '#' + c.map(v => Math.round(v).toString(16).padStart(2, '0')).join('')
const rgb = (h: string): RGB => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)) as unknown as RGB

/** Độ tương phản của chữ trắng trên màu này */
export function contrastOnWhite(color: string) {
  const [r, g, b] = rgb(color)
  return 1.05 / (0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b) + 0.05)
}

/** Làm tối dần tới khi chữ trắng đọc rõ (4.5:1) */
export function readable(c: RGB): string {
  let k = 1
  while (contrastOnWhite(hex(c.map(v => v * k) as unknown as RGB)) < 4.5) k -= 0.02
  return hex(c.map(v => v * k) as unknown as RGB)
}

/** Màu nền trang: 38% màu phim trên nền đen, giống globals.css */
export const pageColor = (h: string) => hex(rgb(h).map(v => v * 0.38) as unknown as RGB)

/** Gom điểm ảnh theo sắc, chọn nhóm vừa nhiều vừa rực */
export async function dominant(image: Buffer): Promise<RGB> {
  const px = await sharp(image).resize(24, 24, { fit: 'fill' }).removeAlpha().toColourspace('srgb').raw().toBuffer()
  const bins = Array.from({ length: 13 }, () => [0, 0, 0, 0] as [number, number, number, number])
  for (let i = 0; i + 2 < px.length; i += 3) {
    const [r, g, b] = [px[i]!, px[i + 1]!, px[i + 2]!]
    const max = Math.max(r, g, b)
    const d = max - Math.min(r, g, b)
    const hue = d === 0 ? 0 : max === r ? ((g - b) / d + 6) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4
    const w = d < 18 ? 0.02 : (d / 255) * (max / 255)
    const bin = bins[d < 18 ? 12 : Math.floor(hue * 2) % 12]!
    bin[0] += r * w
    bin[1] += g * w
    bin[2] += b * w
    bin[3] += w
  }
  const best = bins.reduce((a, b) => (b[3] > a[3] ? b : a))
  return best[3] ? [best[0] / best[3], best[1] / best[3], best[2] / best[3]] : [0, 0, 0]
}
