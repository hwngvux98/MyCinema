import type { NextConfig } from 'next'

const config: NextConfig = {
  poweredByHeader: false,
  distDir: process.env.E2E ? '.next-e2e' : '.next',
  // Test trình duyệt cần một video để thử trình phát; bản thật luôn dùng lib/source.ts
  turbopack: process.env.E2E ? { resolveAlias: { '@/lib/source': './e2e/source.ts' } } : {},
  // Link của web cũ
  redirects: async () => {
    const to = (source: string, destination: string) => ({ source, destination, permanent: false })
    return [
      to('/:kind(movie|tv)/top/:page*', '/:kind?sort=rating'),
      to('/:kind(movie|tv)/:list(now|upcoming|airing|onair)/:page*', '/:kind?sort=new'),
      to('/:kind(movie|tv)/:list(popular|trending)/:page*', '/:kind'),
      to('/:kind(movie|tv)/genre/:id', '/:kind?genre=:id'),
      to('/:kind(movie|tv)/watch/:id', '/:kind/:id/watch'),
      to('/search/:kind(movie|tv)/:q', '/search?q=:q'),
      to('/search/:q', '/search?q=:q'),
      to('/bookmark', '/mine'),
    ]
  },
}
export default config
