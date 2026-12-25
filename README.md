# MyCinema

Web xem phim dùng cá nhân: tìm phim, lưu phim, xem tiếp chỗ đang dừng, chấm điểm phim đã xem. Thông tin phim lấy từ [TMDB](https://www.themoviedb.org).

## Chạy web

Cần Node.js 22 trở lên và một khóa TMDB miễn phí (themoviedb.org, mục Settings, API).

```bash
npm install
cp .env.example .env.local
npm run dev
```

Điền `TMDB_API_KEY` trong `.env.local`, rồi mở http://localhost:3000.

## Gắn nguồn phát

Repo không kèm nguồn phim. Điền biến `VIDEO_SOURCE_URL` trong `.env.local` rồi chạy lại web. Để trống thì trang xem hiện "Phim này chưa có nguồn phát".

```
VIDEO_SOURCE_URL=https://may-cua-toi/{kind}/{tmdb}[/{season}/{episode}].mp4
```

| Chỗ điền | Giá trị |
|---|---|
| `{kind}` | `movie` hoặc `tv` |
| `{tmdb}` | ID TMDB, ví dụ `603` |
| `{imdb}` | mã IMDb, ví dụ `tt0133093` (phim không có mã thì coi như chưa có nguồn) |
| `{season}`, `{episode}` | số mùa, số tập |
| `[ ... ]` | phần chỉ dùng cho phim bộ |

Với mẫu trên, phim lẻ 603 phát từ `/movie/603.mp4`, còn mùa 2 tập 5 của phim bộ 1396 phát từ `/tv/1396/2/5.mp4`. Để file trong thư mục `public/phim` của repo thì dùng `/phim/{tmdb}.mp4`.

Địa chỉ phải trỏ thẳng tới file video trình duyệt đọc được (như `.mp4`, `.webm`), không phải trang nhúng. Địa chỉ này hiện trong trình duyệt nên đừng để mật khẩu trong đó. Muốn kèm phụ đề `.vtt` hoặc xử lý phức tạp hơn thì sửa `lib/source.ts`.

## Cấu trúc

- `app/`: các trang
- `components/`: giao diện, mỗi phần có CSS riêng; phần dùng chung ở `app/globals.css`
- `lib/tmdb.ts`: nơi duy nhất gọi TMDB
- `lib/library.ts`: phim đã lưu, đang xem, đã xem (nằm trong trình duyệt)
- `mock/`: bản mẫu giao diện, kèm hình dùng cho test
- `docs/`: bản thiết kế và kế hoạch

## Kiểm tra

```bash
npm run lint && npm run typecheck && npm test && npm run e2e
```

`npm run e2e` dùng TMDB giả nên không cần khóa. Lần đầu chạy trên máy mới cần `npx playwright install chromium`.

## Nguồn

Dựng lại từ template [Watcho](https://github.com/Sayan-Maity/Watcho). Hình và đoạn trích trong `mock/`: Sintel, Tears of Steel, Big Buck Bunny © Blender Foundation, CC BY 3.0.
