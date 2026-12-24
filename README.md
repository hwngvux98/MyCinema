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

Repo không kèm nguồn phim. Trang xem hỏi hàm `getSource` trong `lib/source.ts`, mặc định trả về `null` nên hiện "Phim này chưa có nguồn phát". Hàm nhận ID TMDB, mã IMDb (nếu có), mùa và tập; trả về link file video và phụ đề `.vtt`.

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
