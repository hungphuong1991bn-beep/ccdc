# AOMAGA CCDC ENTERPRISE V3.1

## Đã sửa
- `public/index.html`:
  - Hai người sửa hai tem khác nhau đều lưu được. Sửa cùng một tem thì người sau được báo CHƯA LƯU.
  - Chỉ báo thành công và cho in tem sau khi Firebase xác nhận.
  - Dữ liệu từ máy khác không làm tắt camera, mất tem đã chọn hay bộ lọc lịch sử.
  - Vá chèn mã HTML ở bảng lịch sử và tồn kho; cập nhật phiên bản tránh cache.
  - Điện thoại: menu dưới đáy, form một cột, nút lớn; bảng cuộn trong khung.
- `public/version.json`, `package.json`: 3.1.0.
- `.github/workflows/pages.yml`: lỗi cú pháp JavaScript sẽ chặn triển khai.

## Đã kiểm thử
Cú pháp JavaScript và logic gộp dữ liệu (chạy bằng Node).

## CHƯA kiểm thử
Trình duyệt thật, các cỡ màn hình, Firebase thật, hai thiết bị, mất mạng, camera, in tem, Excel, build APK/EXE, GitHub Actions.

## Còn tồn tại
- Vẫn transaction trên toàn bộ `ccdc_shared`; chưa chia module (cần migration riêng).
- Phiếu Xuất và Trả đang ghi trống người nhận/người giao (có từ V3.0). Cần bạn xác nhận quy trình trước khi thêm ô nhập.
- Rules hiện cho phép admin/staff xóa dòng lịch sử bằng cách gọi thẳng database.
- Chưa làm: thiết kế lại toàn bộ từng tab, bảng dạng card, phân trang, debounce, trạng thái "đang kết nối lại".

## Triển khai
1. Trong ứng dụng V3.0, tài khoản admin vào Quản trị, tải file sao lưu.
2. Chép các file trong ZIP UPDATE vào repo (giữ đúng thư mục), commit lên `main`.
3. GitHub: Secret `FIREBASE_CONFIG_JSON`; Variables `APP_URL`, `FIREBASE_PROJECT_ID`; Pages chọn nguồn GitHub Actions.
4. Chờ workflow `pages` xanh, rồi mở ứng dụng và bấm "Kiểm tra cập nhật". Mọi máy nên cập nhật cùng lúc.
5. APK/EXE: không cần build lại cho bản này. Nếu muốn build, chạy workflow `release` hoặc tạo tag `v3.1.0`.
6. Không chạy `firebase deploy` khi chưa so sánh `database.rules.json` với rules đang dùng, vì có thể ghi đè rules của ứng dụng khác.
