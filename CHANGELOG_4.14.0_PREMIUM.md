# Nâng cấp giao diện (đợt 1: khung chung)
Sửa: public/index.html (thêm 2 dòng nạp file). Mới: public/ui-premium.css, public/ui-premium.js.
- Bảng màu Navy, sidebar, card, KPI, bảng (tiêu đề cố định, hover).
- Header: trạng thái đồng bộ, nút đồng bộ, kiểm tra cập nhật, tài khoản. Banner phiên bản.
- Responsive điện thoại và màn hình lớn (TV).
## Đã kiểm thử
Chỉ kiểm tra cú pháp JS. CHƯA chạy trên trình duyệt, Firebase, QR, in tem, Excel, Electron.
## Chưa làm
Thiết kế lại riêng từng tab.
## Triển khai
Chép 3 file vào public/ rồi push lên GitHub.

## Đợt 2: Tổng quan
- Biểu đồ nhập – xuất – tồn (7/30/90 ngày) và phân bổ trạng thái. Bộ lọc thời gian chỉ áp dụng cho biểu đồ đường.
- Đường tồn kho tính ngược từ lịch sử giao dịch: cần đối chiếu với tab Nhập xuất tồn.
- Chưa chạy thử trên trình duyệt.

## Đợt 3: Tồn kho, Danh mục
- Tồn kho: 4 chỉ số tổng hợp.
- Danh mục: tìm không dấu, lọc còn/hết tồn, nhãn trạng thái, nút Xem tồn.
- Chưa chạy thử trên trình duyệt.

## Đợt 4: Sửa số lượng ở Tồn kho
- Nút "Sửa SL" (người có quyền sửa; tem còn trong kho). Bắt buộc lý do.
- Ghi giao dịch "Điều chỉnh" (số cũ, số mới, lý do); report.js tính chênh lệch vào Nhập xuất tồn.
- Chưa chạy thử trên trình duyệt và Firebase.

## Đợt 5: Xử lý tem, Kiểm kê, Nhập xuất tồn
- Xử lý tem: hai cột trên màn hình rộng.
- Kiểm kê: thẻ Tất cả/OK/NG/Chưa đếm (bấm để lọc), nhãn trạng thái.
- Nhập xuất tồn: chọn nhanh kỳ, tô màu cột. Công thức không đổi.
- Chưa chạy thử trên trình duyệt.

## Đợt 6: Làm lại Dashboard
- Bố cục mới: 4 chỉ số chính, dải chỉ số phụ, 2 biểu đồ, tồn theo tên/bộ phận, giao dịch gần nhất, đang bàn giao.
- Biểu đồ cột nhập/xuất theo tháng và số giao dịch theo loại cũ được thay bằng biểu đồ đường.
- Chưa chạy thử trên trình duyệt.

## Đợt 7: Vẽ lại biểu đồ nhập – xuất – tồn
- Tồn (đường) và Nhập/Xuất (cột) tách hai trục; tổng kỳ; chạm/di chuột xem số từng ngày.
- Chỉ xem thử bằng dữ liệu mẫu, chưa chạy với Firebase.
