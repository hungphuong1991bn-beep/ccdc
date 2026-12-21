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

## Bổ sung đợt 2 (thay cho mục "Chưa làm" ở trên)
- Bảng thành dạng thẻ trên điện thoại, phân trang 50 dòng, logo trên header, bố cục 2 cột cho Xử lý tem.
- Lịch sử lọc theo thời gian, tìm kiếm có độ trễ; xuất Excel theo đúng bộ lọc.
- Hỏi xác nhận khi xuất, trả, tách, điều chuyển. Import có dòng lỗi sẽ hỏi trước khi nhập phần hợp lệ.
- Trạng thái kết nối có màu, thông báo đã lưu, trạng thái đang tải.
- Phiếu Xuất/Trả giữ nguyên, không ghi người nhận/người trả (theo xác nhận của bạn).
- `database.rules.json`: thêm kiểm tra dữ liệu lô. CHƯA thử với Firebase; thử trên Rules Playground trước, chỉ gộp phần `ccdc_shared` vào rules đang dùng.
- `public/logo.png` là file mới.

## Kiểm thử đợt 2
Chế độ cục bộ (không Firebase, thư viện CDN bị chặn) trên Chromium: không tràn ngang trang và không lỗi JavaScript khi mở 7 tab ở 12 chiều rộng từ 320 đến 1920px.
Chưa thử: từng nút thao tác, icon, camera, in tem, Excel, Firebase, APK/EXE, Actions.

## Vẫn chưa làm
Chia nhỏ cấu trúc Firebase theo module (cần migration và môi trường thử); chặn xóa lịch sử bằng rules.

## Đợt 3: bấm thử chức năng
- **Đã sửa lỗi có từ V3.0:** Điều chuyển không chạy vì trùng `id="who"`.
- Thêm biểu tượng cho thẻ số liệu Dashboard.
- Đạt ở chế độ cục bộ trên Chromium: tạo lô, xuất, trả một phần, tách, điều chuyển, sửa, hỏng/mất/thanh lý, đếm và chốt kiểm kê, 3 nút xuất Excel, import có dòng lỗi, lọc lịch sử, trang in 50×30mm.
- Chưa thử: camera quét thật, máy in thật, đăng nhập và phân quyền, Quản trị, sao lưu/khôi phục, Firebase, APK/EXE, Actions.

## Rủi ro đã rà soát
| Rủi ro | Tình trạng |
|---|---|
| Người thao tác đồng thời bị từ chối lẫn nhau | Đã giảm: gộp theo từng tem |
| In tem trước khi máy chủ xác nhận | Đã sửa |
| Chèn mã HTML qua dữ liệu lịch sử | Đã sửa |
| Điều chuyển bị lỗi | Đã sửa |
| Ghi cả khối `ccdc_shared`, tải lại toàn bộ lịch sử | Còn, cần chia module và migration |
| Admin/staff xóa được lịch sử qua truy cập trực tiếp | Còn, cần đổi cấu trúc và rules |
