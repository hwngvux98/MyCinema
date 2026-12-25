# MyCinema "Đêm chiếu": thiết kế bản dựng lại

Trạng thái: đã duyệt 24/12/2026. Giao diện mẫu: `mock/index.html` (đã được duyệt).

## Mục đích

Web xem phim dùng cá nhân. Thay web cũ (template Watcho, Next.js 12) bằng giao diện Đêm chiếu, thêm tính năng cá nhân thật sự hoạt động và bỏ phần code trùng lặp.

**Làm được khi xong**
- Đủ các màn như mock, chạy bằng dữ liệu TMDB thật.
- Lưu phim, xem tiếp, đã xem, chấm sao đều được nhớ sau khi đóng trình duyệt.
- Dùng tốt trên điện thoại từ 360px và chỉ bằng bàn phím.

**Không làm**
- Không có tài khoản, không đồng bộ giữa các máy. Dữ liệu cá nhân nằm trong trình duyệt.
- Không kèm nguồn phim nào. Nguồn phát để trống cho chủ web tự gắn.
- Không có thông báo, bình luận, gợi ý bằng AI.

**Hỏng nếu**: trông như template cũ, trang danh sách lại bị nhân bản, hoặc khóa TMDB lộ ra trình duyệt.

## Cách làm đã cân nhắc

| Cách | Được | Mất |
|---|---|---|
| **Dựng lại từ đầu (đã chọn)** | Nền mới, gộp trang trùng, dễ thêm tính năng | Làm lại toàn bộ trang |
| Nâng cấp dần code cũ | Web cũ vẫn chạy trong lúc sửa | Giữ thư viện cũ và code trùng, sau vẫn phải nâng cấp |

Chọn dựng lại vì giao diện mới thay gần hết các trang cũ.

## Nền tảng

- Next.js 16 (App Router), React 19, TypeScript strict. CSS Modules cùng một file biến chung, chuyển từ CSS của mock.
- Bỏ Recoil, SWR, Tailwind, nprogress, react-icons, react-rating, uuid. Ngoài Next và React chỉ thêm `sharp` để tính màu.
- Làm trong repo hiện tại, trên nhánh `claude/beautiful-albattani-719pw5`. Code cũ được gỡ trong nhánh này; nhánh chính không đổi cho tới khi chủ web gộp.
- Chỉ dùng npm: giữ `package-lock.json`, bỏ `yarn.lock`.
- Giữ tên biến `TMDB_API_KEY` và `TMDB_ENDPOINT` nên cấu hình cũ dùng tiếp được. Khóa chỉ đọc ở máy chủ.

## Các trang

| Đường dẫn | Nội dung |
|---|---|
| `/` | Phim nổi bật (10 phim thịnh hành trong tuần), Xem tiếp, Mới lên, Dưới 100 phút |
| `/movie`, `/tv` | Một trang danh sách dùng chung: thể loại, sắp xếp, nút "Xem thêm" |
| `/movie/[id]`, `/tv/[id]` | Chi tiết, diễn viên, trailer, phim tương tự; phim bộ có mùa và tập |
| `/movie/[id]/watch` | Trình phát |
| `/tv/[id]/watch?s=1&e=1` | Trình phát, danh sách tập, Tập sau |
| `/search?q=` | Tìm cả phim lẻ và phim bộ |
| `/mine` | Xem tiếp, Đã lưu, Đã xem kèm chấm sao |

- Bộ lọc nằm trên URL, ví dụ `/movie?genre=28&sort=rating`, nên nút quay lại và chia sẻ link đều đúng.
- Link cũ dạng `/movie/popular/1`, `/tv/top/1`, `/search/<từ>`, `/movie/watch/<id>`, `/bookmark` được chuyển sang trang mới tương ứng.

## Khác với mock vì dữ liệu thật

1. **Video tự chạy ở trang chủ: bỏ.** TMDB không có file video. Thay bằng nút Trailer ở trang chi tiết, bấm mới mở trailer YouTube; phim không có trailer thì ẩn nút.
2. **Thẻ phim hiện năm và điểm TMDB** thay cho thời lượng, vì danh sách của TMDB không kèm thời lượng. Trang chi tiết vẫn có thời lượng hoặc số mùa.
3. **Sắp xếp:** Phổ biến, Mới nhất, Điểm cao. Không có "Ngắn nhất" và "Tên A đến Z". "Điểm cao" chỉ tính phim có ít nhất 200 lượt chấm.
4. **Phụ đề** chỉ hiện nút khi nguồn phát có kèm file phụ đề.

## Dữ liệu

- `lib/tmdb.ts` là nơi duy nhất gọi TMDB và trả về một kiểu `Film` chung cho phim lẻ và phim bộ. Component không dùng dữ liệu thô.
- Ngôn ngữ `vi-VN`. Thiếu mô tả tiếng Việt thì dùng bản tiếng Anh; thiếu cả hai thì ẩn đoạn mô tả.
- Bộ nhớ đệm ở máy chủ: danh sách 1 giờ, chi tiết 1 ngày, tìm kiếm 10 phút.
- Tên thể loại đặt sẵn bằng tiếng Việt trong `lib/genres.ts`, vì ID thể loại của TMDB cố định.
- ID chính là ID TMDB như hiện nay. Chi tiết lấy thêm `imdb_id` (qua `external_ids`), có thể không có.
- Ảnh lấy đúng cỡ: poster `w342`, ảnh tập `w300`, nền `w1280`. Không dùng `original`. Phim thiếu ảnh hiện ô màu kèm tên phim.
- **Màu trang:** máy chủ tải poster cỡ `w92`, dùng `sharp` lấy màu nổi trội, giới hạn độ sáng để chữ trắng đạt tương phản 4.5:1, rồi lưu đệm. Lỗi thì dùng màu mặc định `#7a2f3d`.

## Trình phát

- `lib/source.ts` có một hàm duy nhất, đọc mẫu địa chỉ từ biến `VIDEO_SOURCE_URL` (cách điền ở README). Biến để trống thì trả về rỗng:

```ts
type Source = { src: string; subtitles?: { src: string; label: string; lang: string }[] }
type Target = { tmdbId: number; imdbId?: string; kind: 'movie' | 'tv'; season?: number; episode?: number }
export async function getSource(target: Target): Promise<Source | null>
```

- `src` là file video đưa vào thẻ `<video>`. Khi rỗng, trang xem vẫn hiện đủ khung với ảnh nền và dòng "Phim này chưa có nguồn phát", kèm nút về trang chi tiết; các nút điều khiển bị khóa.
- Khi có `src`: tua, tốc độ, âm thanh, toàn màn hình, nhớ chỗ xem, Tập sau, phím tắt như mock.
- Ánh sáng nền vẽ từ khung hình 8 lần mỗi giây. Nguồn khác tên miền không cho đọc hình vẫn vẽ lên canvas được; nếu lỗi thì dùng ảnh nền tĩnh.
- Nút "Đánh dấu đã xem" dùng được cả khi chưa có nguồn.

## Dữ liệu cá nhân

- Một file `lib/library.ts` đọc ghi `localStorage`, khóa `mycinema:v1`, gồm `saved`, `progress`, `seen`. Mỗi mục lưu sẵn tên và ảnh để trang Của tôi không phải gọi lại TMDB.
- Khóa mỗi mục là `movie:123` hoặc `tv:123`, vì ID phim lẻ và phim bộ có thể trùng nhau.
- Xem quá 95% thì chuyển từ Xem tiếp sang Đã xem; phim bộ thì chuyển sang tập kế tiếp, hết tập cuối mới tính là đã xem.
- Trang Của tôi có nút tải dữ liệu ra file và nạp lại, vì xóa dữ liệu trình duyệt là mất hết.
- Dữ liệu hỏng hoặc trình duyệt chặn lưu trữ: web vẫn chạy, bắt đầu với danh sách trống.

## Khi có lỗi

- TMDB lỗi hoặc quá 8 giây: báo rõ tại phần bị lỗi và có nút Thử lại, các phần khác vẫn hiện.
- Thiếu khóa TMDB: hiện hướng dẫn thêm khóa, không hiện trang trắng.
- ID không tồn tại: trang 404 có ô tìm phim.

## Kiểm tra

- Vitest: chuyển đổi dữ liệu TMDB, chọn màu, lưu trữ cá nhân, chuyển link cũ. Viết test trước.
- Playwright ở 1360px và 390px với máy chủ TMDB giả (đổi `TMDB_ENDPOINT`): duyệt, lọc, tìm, lưu, xem, đổi tập, Của tôi. Không tràn ngang, không lỗi console.
- Một lượt chạy với TMDB thật để kiểm tra tìm không dấu và phần tiếng Việt bị thiếu.
- `next build`, kiểm tra kiểu và lint đều sạch.

## Bắt buộc

- Chân trang ghi nguồn TMDB: "This product uses the TMDB API but is not endorsed or certified by TMDB."
- Giữ `LICENSE` của template gốc.

## Để người làm tự quyết

Cách chia component, tên class, bố cục khung chờ tải, câu chữ nhỏ (theo giọng của mock).
