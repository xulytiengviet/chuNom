# Nôm Học
Trang tĩnh tiếng Việt cho người mới học. Mở index.html hoặc chạy `python -m http.server 8080`. GitHub Pages có thể phục vụ trực tiếp từ main, thư mục gốc.

## Nội dung
Ba bài đầu giới thiệu các cách ghi tiếng Việt trong [văn khắc thời Lý Trần](https://www.daitangkinhvietnam.org/node/1751). Một tiếng Việt có thể có nhiều cách ghi. Hai bài cuối luyện từ Hán Việt thường gặp trong văn bản Nôm. Ví dụ Quốc ngữ được viết cho bài tập. Đây là bộ nhập môn riêng, chưa tích hợp toàn bộ từ điển Chunom.org.

## Phát triển
- data.js chứa từng chủ đề, lời dẫn và các thẻ [chữ, cách đọc, nghĩa, câu ví dụ]. Mỗi chữ là một khóa duy nhất. Khi bổ sung chữ hãy cập nhật cả phông.
- nom.woff là tập con của Noto Serif CJK TC (SIL OFL, xem OFL.txt). Tranh minh họa tạo bằng AI.
- app.js xử lý thẻ học, tra cứu, tự kiểm tra và bảng tập viết tự do. Không chấm nét tự động. localStorage lưu chữ đã học và đánh dấu tại thiết bị.
