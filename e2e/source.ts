import type { Source } from '../lib/source'

/** Chỉ dùng khi chạy test: đoạn trích Sintel (© Blender Foundation, CC BY 3.0). Phim 9 không có nguồn. */
export async function getSource({ tmdbId }: { tmdbId: number }): Promise<Source | null> {
  if (tmdbId === 9) return null
  return {
    src: 'http://127.0.0.1:4010/video.mp4',
    subtitles: [{ src: `data:text/vtt,${encodeURIComponent('WEBVTT\n\n00:00.000 --> 00:40.000\nCâu phụ đề thử')}`, label: 'Tiếng Việt', lang: 'vi' }],
  }
}
