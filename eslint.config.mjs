import next from 'eslint-config-next/core-web-vitals'
import ts from 'eslint-config-next/typescript'

const config = [
  ...next,
  ...ts,
  // TMDB đã có sẵn ảnh đúng cỡ nên không cần next/image nén lại
  { rules: { '@next/next/no-img-element': 'off' } },
  { ignores: ['.next/**', '.next-e2e/**', 'mock/**', 'next-env.d.ts', 'test-results/**', 'playwright-report/**'] },
]
export default config
