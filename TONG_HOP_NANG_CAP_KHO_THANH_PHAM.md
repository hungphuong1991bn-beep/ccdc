# AOMAGA CCDC – Tổng hợp nâng cấp phân hệ Kho thành phẩm (4.14.0 → 4.21.0)
Ngày lập: 26/12/2026

## 1. Các đợt nâng cấp
| Phiên bản | Nội dung |
|---|---|
| 4.15.0 | Nút Kho thành phẩm, nhập kho nhiều sản phẩm, xuất theo lô (chặn vượt tồn), tồn kho, lịch sử, tem QR, xuất Excel |
| 4.16.0 | Duyệt QC, chuyển vị trí cả lô, kiểm kê có duyệt, báo cáo nhập – xuất – tồn |
| 4.17.0 | Tổng quan (KPI, biểu đồ), in phiếu nhập/xuất, in tem hàng loạt 3 khổ |
| 4.18.0 | Danh mục thành phẩm, nhập Excel, chặn nhập lại cùng nội dung file |
| 4.19.0 | Sửa cho chế độ không đăng nhập, ghi tên người thao tác, sao lưu/phục hồi, TV Mode |
| 4.20.0 | Truy xuất lô theo dòng thời gian, QR mở đúng lô, ngày sản xuất, đơn giá, lọc ngày, cảnh báo bất thường |
| 4.21.0 | Giao diện theo màu CCDC, menu bên/thanh vuốt, ảnh đính kèm ở nhánh riêng |

**Lỗi đã gặp:** 4.15.0–4.18.0 không hiện nút Kho thành phẩm khi không đăng nhập (sửa ở 4.19.0). Trước 4.20.0, quét QR không mở đúng lô. Không dùng các bản cũ.

## 2. File thay đổi (so với mã nguồn gốc)
- Mới: `public/fg.js` (toàn bộ phân hệ kho), `rules-kho-tp-khong-dang-nhap.json`.
- Sửa: `public/index.html` (số phiên bản, nạp `fg.js`).
- `database.rules.json`: giữ nội dung rules gốc.
- `index.html` ở thư mục gốc chưa có phân hệ kho; chỉ thư mục `public` có.

## 3. Cấu trúc dữ liệu mới (không đụng `ccdc_shared`)
- `kho_tp/ver`: số phiên bản dữ liệu, chống ghi đè.
- `kho_tp/lots/{MÃ__LÔ}`: mã, tên, quy cách, kích thước, số lượng, kg, lô, đơn, khách, vị trí, QC, ngày sản xuất, đơn giá, ngày nhập.
- `kho_tp/log/{mã-dòng}`: thời gian, số phiếu, loại, mã, lô, số lượng, kg, giao/nhận, ghi chú, người làm.
- `kho_tp/dm/{mã}`: danh mục. `kho_tp/kk/{id}`: phiếu kiểm kê. `kho_tp/imp/{id}`: dấu file Excel đã nhập.
- `kho_tp_anh/{MÃ__LÔ}/{id}`: ảnh, thời gian, người thêm.

## 4. Triển khai
1. Sao lưu Realtime Database (Export JSON trên Firebase Console).
2. Thử trên một project Firebase riêng trước (đổi `databaseURL` trong `public/firebase-config.js`).
3. Console → Realtime Database → Rules: thêm hai khối `kho_tp` và `kho_tp_anh` từ `rules-kho-tp-khong-dang-nhap.json` vào trong `"rules"`, giữ các khối đang có.
4. **Không** chạy `firebase deploy --only database`: file rules trong mã nguồn yêu cầu đăng nhập, có thể khóa ứng dụng.
5. Đẩy lên nhánh `main`; GitHub Pages triển khai thư mục `public`. Nếu secret `FIREBASE_CONFIG_JSON` có giá trị, nó sẽ ghi đè file cấu hình.

## 5. Rủi ro khi không đăng nhập
- Ai có địa chỉ database đều xem, sửa được dữ liệu kho và ảnh.
- Tên người thao tác do người dùng tự nhập, không xác thực.
- Sao lưu trong kho không gồm ảnh. Phục hồi sẽ thay toàn bộ dữ liệu kho.

## 6. Tình trạng kiểm thử
- Đã làm: kiểm tra cú pháp; chạy giả lập (Node) cho các màn hình, mở cửa sổ in, nhập Excel từ dữ liệu giả lập và chặn nhập trùng.
- **Chưa làm:** trình duyệt thật, điện thoại, Firebase, đọc file Excel thật, in tem, quét QR, tải ảnh, sao lưu/phục hồi, TV Mode, đồng bộ nhiều máy, kiểm tra lại các chức năng CCDC cũ.

Kịch bản nên thử: nhập lô Chờ QC kèm ảnh → duyệt QC → in tem, quét → xuất một phần, in phiếu → kiểm kê lệch, duyệt → đối chiếu báo cáo → hai máy cùng xuất một lô.

## 7. Còn thiếu so với lệnh
- Kết nối AOMAGA MES (cần mã nguồn MES).
- Phân quyền 6 vai trò: bỏ theo yêu cầu vì không đăng nhập.
- Mỗi phiếu xuất chỉ một lô; chưa xuất nhiều dòng theo đơn hàng.
- Điều chuyển chỉ cả lô.
- Xem tồn theo khách, đơn, mã mới ở mức tìm kiếm, chưa gộp nhóm.
- Biểu đồ mới có 14 ngày, chưa có theo tháng.
- Chưa có nhật ký đồng bộ riêng.
- Giao diện cần đối chiếu trên máy thật.
