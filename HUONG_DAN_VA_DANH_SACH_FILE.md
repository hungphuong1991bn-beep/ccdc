# AOMAGA CCDC – Bản nâng cấp tem QR (app version 4.5.0)

Lưu ý đặt tên: source bạn gửi đã ở version 4.4.0 nên app được nâng lên 4.5.0 (không hạ số). Tên file zip giữ "V4.2" theo yêu cầu.

## File sửa / thêm
| File | Trạng thái | Nội dung |
|---|---|---|
| public/labels.js | THÊM | Print Studio, xem trước, mẫu tem, sửa, xóa |
| public/index.html | SỬA | Trường Model/Mã NVL, tìm/lọc, danh sách, import, CSS in mới |
| public/excel.js | SỬA | Cột Model, Mã NVL trong Excel |
| public/version.json | SỬA | 4.5.0 (build do CI tự gán) |
| database.rules.json | SỬA | Validate nvl/model/deleted |
| package.json | SỬA | version 4.5.0 |

## Triển khai GitHub
1. Giải nén AOMAGA_CCDC_V4.2_UPDATE.zip đè lên repo (giữ nguyên cấu trúc thư mục).
2. `git add public database.rules.json package.json && git commit -m "V4.5: Mã NVL, preview, sửa/xóa, in tem" && git push`
3. Firebase: dán `database.rules.json` mới vào Realtime Database > Rules (hoặc `firebase deploy --only database`). Nên thử trong Rules Playground trước.
4. Hosting cập nhật theo cách hiện tại của bạn. Các máy đang mở sẽ nhận thông báo cập nhật (CI tự gán build = số lần chạy).
5. Lần phát hành sau: đổi số `?v=` của excel.js và labels.js trong index.html trùng với version.json.
6. Sau khi chạy thật: Ctrl+F5 một lần, in thử 1 tem, quét bằng máy quét thật.

## Cách dùng nhanh
- Tạo CCDC: nhập Tên, Model, Mã NVL (có thể để trống) > "Xem trước tem QR" > "Tạo lô & in tem".
- Tồn kho: tìm theo mã/tên/Model/Mã NVL, lọc theo NVL, tick tem > "In tem đã chọn".
- Print Studio: chọn mẫu, khổ (50x30, 60x40, 70x50, 100x50, 100x70, 100x100, tùy chỉnh), máy in nhiệt hoặc A4, QR/chữ/lề/độ đậm. Khi in: Margins = None, Scale = 100%, tắt Headers and footers.
- Sửa/Xóa: nút ở mỗi dòng. Xóa cần gõ lại mã QR.

## Quy tắc xóa
- Đang bàn giao hoặc có số đếm kiểm kê: KHÔNG cho xóa.
- Chưa có giao dịch (chỉ có dòng Nhập/Tồn đầu kỳ/Sửa): xóa hẳn, ghi log "Xóa". Mã QR không bao giờ cấp lại.
- Đã có giao dịch hoặc tem con: đánh dấu "Đã xóa" (qty=0), vẫn tra cứu lịch sử.

## Hạn chế cần biết
- Phân quyền xóa: tài khoản đăng nhập chỉ admin được xóa. Bản đang chạy của bạn dùng chế độ không đăng nhập (apiKey rỗng) nên không có vai trò; ở chế độ này ai cũng xóa được nhưng phải gõ lại mã QR. Firebase Rules không phân biệt được quyền xóa từng tem nên phần này khóa ở client.
- Model là trường mới (trước đó chưa có). Tem cũ để trống Model/Mã NVL, hiển thị "—", không tạo giá trị giả.
- Tem mới giữ dòng SL (mặc định bật) và có thể bật Vị trí; tắt trong Print Studio nếu muốn đúng 4 dòng.
- Đổi ĐVT làm nội dung kèm trong QR (mã|SL|ĐVT) đổi khi in lại; mã tem không đổi.
- Chưa thử Firebase thật và máy in nhiệt thật (xem báo cáo kiểm thử).

## Cấu trúc repo (quan trọng cho CI)
Workflow `pages.yml` chạy `test -f public/index.html` nên thư mục `public/`, `.github/`, `database.rules.json` phải nằm Ở GỐC repo. Zip tải từ GitHub có thêm thư mục bọc `ccdc-main/`: hãy giải nén rồi copy NỘI DUNG bên trong (không phải cả thư mục `ccdc-main`) vào gốc repo. Giữ `APP_BUILD=0` trong index.html, CI tự thay bằng số lần chạy.

## Sửa lỗi camera (bản bổ sung)
Viết lại hàm quét camera trong index.html: tự thoát trạng thái kẹt sau lỗi, thông báo rõ nguyên nhân (bị chặn quyền, không có camera, camera đang bận, trình duyệt trong Zalo/Facebook), nút "Tắt camera", và nút "Quét từ ảnh" (chụp tem bằng app camera của máy rồi đọc QR) dùng được cả khi trình duyệt chặn camera trực tiếp.

## Bản 4.6.0: Nhập - Xuất - Tồn
Thêm public/report.js (mới), sửa public/index.html, public/excel.js, public/version.json, package.json. Xem BAO_CAO_NHAP_XUAT_TON_TRUOC_SAU.md. Số `?v=` của report.js trong index.html là 4.6.0 (khớp version.json).
