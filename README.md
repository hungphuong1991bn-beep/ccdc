# AOMAGA CCDC V3.0

## Cấu hình (làm theo thứ tự)
1. Sao lưu: Firebase Console > Realtime Database > Export JSON.
2. CẢNH BÁO: project `chitieu-7c4e8` có thể đang chạy ứng dụng khác. Gộp `database.rules.json` vào rules hiện có, đừng ghi đè. Nếu project đã có Hosting, tạo site riêng và thêm `"site"` vào firebase.json.
3. Bật Authentication (Email/Password), tạo mỗi người một tài khoản.
4. Trong Database thêm `roles/<UID>` = `admin`, `staff` hoặc `viewer`. Xóa để khóa.
5. GitHub Secrets: `FIREBASE_CONFIG_JSON` (object firebaseConfig dạng JSON), `FIREBASE_SERVICE_ACCOUNT`. Variables: `FIREBASE_PROJECT_ID`, `APP_URL`.

## Vận hành
- Push lên `main`: web được triển khai; APK/EXE nhận bản mới khi mở lại hoặc bấm kiểm tra cập nhật.
- Phát hành APK/EXE: tạo tag `v3.0.0` hoặc chạy workflow `release`.
- Cài đặt: APK bật "cài từ nguồn không xác định"; EXE chạy file cài.
- Người dùng có dữ liệu cũ: admin đăng nhập trước, xác nhận chuyển dữ liệu. Mỗi tài khoản cũ có kho riêng, chỉ kho của admin được chuyển.

## Chưa làm
Biểu đồ biến động tồn kho, icon Lucide, header đầy đủ, tách database theo module, logo chính thức (đang dùng logo tạm trong assets/logo.png), thông báo đẩy.
APK: in tem và tải Excel/backup trong WebView cần plugin native. APK là bản debug, chưa ký phát hành.

## Chưa kiểm thử
Mới kiểm tra cú pháp JavaScript. Firebase thật, rules, hai thiết bị, camera, in, GitHub Actions, APK, EXE đều chưa chạy.

## Quản trị
Admin đầu tiên vẫn thêm `roles/<UID>` bằng Console; các tài khoản sau tạo ở tab Quản trị. Cập nhật lại rules cho bản này. Khôi phục chỉ được Firebase chấp nhận khi lịch sử trong file không mâu thuẫn với lịch sử hiện tại.

## GitHub Pages
Settings > Pages > Source: GitHub Actions. Thêm github.io vào Firebase Authentication > Authorized domains. APP_URL = https://hungphuong1991bn-beep.github.io/ccdc/
Workflow `pages` thay cho `deploy` (Firebase Hosting).
