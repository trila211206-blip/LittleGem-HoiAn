# Little Gem — React static
Mở START.cmd trên Windows có Node.js 24. Không cần tải lại nội dung hoặc chạy npm để xem. Cửa sổ terminal hiển thị URL cục bộ. Đóng cửa sổ để dừng.
Triển khai riêng nội dung dist ở gốc tên miền trên hosting có hỗ trợ index.html trong từng thư mục. Không cần PHP, database, API hoặc Node trên hosting.
Chỉnh mã React trong App.js, bố cục và nội dung từng trang trong pages/*.json, tài nguyên trong public, CSS bổ sung trong app.css và mobile.css. config.json nhận số WhatsApp quốc tế. Để trống thì ẩn nút. Sau khi chỉnh chạy npm ci, npm run build, npm test và node http-test.mjs. Khởi động lại START.cmd.
Dữ liệu 48 trang độc lập. Build không truy cập website cũ. 15 trang JA dự phòng còn có tiếng Anh, tạm noindex. Chỉ sau khi đối chiếu ngôn ngữ từng trang mới đặt verified thành true trong JSON của trang đó rồi build lại.
Đặt phòng chuyển sang Swiftbook. Vimeo và Google Maps cần mạng. Đăng ký nhận tin dùng email do khách tự gửi. Không có hệ thống lưu email. Không có tracking của website thật. Kiểm tra trải nghiệm mobile và desktop, tên miền, chính sách dữ liệu và thông tin phòng trước khi phát hành.

## Bản SEO
Chạy node audit.mjs sau khi build. 34 URL trong sitemap, 14 trang tiếng Nhật chờ xác minh. Không bật index cho bản xem thử trên hosting công khai.
Nút WhatsApp chỉ bật khi có số quốc tế trong config.json và build lại. Xác nhận số với khách sạn trước. Xác minh giường và sức chứa Family Suite trước khi phát hành.
Các sự kiện open_booking, swiftbook_click và whatsapp_click được đẩy vào dataLayer trong trình duyệt. Chưa kết nối GA4 hay gửi dữ liệu phân tích. Lượt chuyển sang Swiftbook không xác nhận khách đã đặt thành công.
Nếu đổi ảnh JPG, chạy python optimize.py với Pillow rồi build lại. Ảnh WebP tạo sẵn đã kèm theo.
