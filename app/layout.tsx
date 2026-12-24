import type { Metadata, Viewport } from 'next'
import { Manrope } from 'next/font/google'
import { connection } from 'next/server'
import type { ReactNode } from 'react'
import { Footer } from '@/components/Footer'
import { Header } from '@/components/Header'
import { hasKey } from '@/lib/tmdb'
import './globals.css'

const font = Manrope({ subsets: ['latin', 'vietnamese'], variable: '--font', display: 'swap' })

export const metadata: Metadata = {
  title: { default: 'MyCinema', template: '%s | MyCinema' },
  description: 'Tìm phim, lưu phim và xem tiếp chỗ đang dừng.',
}
export const viewport: Viewport = { themeColor: '#000000' }

export default async function Layout({ children }: { children: ReactNode }) {
  await connection() // đọc khóa TMDB lúc chạy, không phải lúc build
  return (
    <html lang='vi' className={font.variable} suppressHydrationWarning>
      <body>
        <Header />
        <main>
          {hasKey() ? children : (
            <div className='page'>
              <div className='note'>
                <h1>Chưa có khóa TMDB</h1>
                <p>Web lấy thông tin phim từ TMDB nên cần một khóa miễn phí, tạo ở themoviedb.org, mục Settings, API.</p>
                <p>Chép file <code>.env.example</code> thành <code>.env.local</code>, điền <code>TMDB_API_KEY</code> rồi chạy lại web.</p>
              </div>
            </div>
          )}
        </main>
        <Footer />
      </body>
    </html>
  )
}
