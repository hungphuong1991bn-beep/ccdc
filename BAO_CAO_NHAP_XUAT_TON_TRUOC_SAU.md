# Màn hình Tổng hợp Nhập - Xuất - Tồn (app 4.6.0): báo cáo TRƯỚC / SAU

## 1. Trước và sau khi sửa
| Hạng mục | TRƯỚC (4.5.x) | SAU (4.6.0) |
|---|---|---|
| Menu | 7 mục + Quản trị (admin) | 8 mục: thêm "Nhập xuất tồn" (nhóm Theo dõi). Quản trị dời từ vị trí 7 sang 8 (đã chỉnh views, icon, nhóm menu, danh sách file cập nhật) |
| File | index.html, labels.js, excel.js | Thêm public/report.js (160 dòng, mới hoàn toàn). index.html +15/−7 dòng. excel.js: 1 dòng (thêm tuỳ chọn `numFmt`, mặc định giữ nguyên định dạng cũ) |
| Dữ liệu | — | Báo cáo CHỈ ĐỌC db.lots và db.log. Không ghi Firebase, không tạo dữ liệu. Test xác nhận db y nguyên sau khi dùng |
| Các màn hình khác | 81/81 kiểm tra đạt | 81/81 kiểm tra đạt (cùng bộ test, không sửa) |
| Màn hình mới | không có | 37 kiểm tra riêng, đạt hết |

Chi tiết sửa trong index.html: thêm thẻ script report.js; thêm tên tab và icon; đổi `TABS.length=7`→8, `views[7]`→`views[8]` (Quản trị); thêm `views[7]=nxtView`; `G` nhóm menu `7`→`8`; thêm CSS bảng và in; thêm report.js vào danh sách file tự cập nhật.

## 2. Cách tính (đúng yêu cầu)
- Tồn đầu kỳ = tổng nhập − tổng xuất của các dòng TRƯỚC "Từ ngày". Tồn cuối = Đầu + Nhập − Xuất.
- Nguồn: nhật ký giao dịch db.log (ngày, loại, tem, số lượng, vị trí). Sắp xếp theo ngày rồi thứ tự ghi sổ.
- Số lượng hiển thị 2 chữ số thập phân (vd 1.234,50). Excel định dạng #,##0.00, số là number.
- Nhóm cây: Mặt hàng (tên) > Model / Mã NVL. Dòng nhóm cộng riêng từng ĐVT (ví dụ Găng tay: bộ 7,00 | đôi 70,00, không cộng thành 77). Nhóm chỉ có 1 dòng con thì hiện thẳng dòng đó.
- Sổ chi tiết: bấm 1 dòng vật tư. Dùng đúng Kho và Từ/Đến ngày đang lọc. Dòng đầu Tồn đầu kỳ, dòng cuối cộng phát sinh và Tồn cuối kỳ. Hệ thống tự đối chiếu với bảng tổng hợp, lệch sẽ cảnh báo. Có nút Đóng, Xuất Excel, In (chỉ in sổ, ẩn menu/nút).

### Quy ước loại giao dịch
| Loại | Tính |
|---|---|
| Nhập, Tồn đầu kỳ (import), Trả | Nhập |
| Xuất, Hỏng, Mất, Thanh lý, Xóa tem còn tồn | Xuất |
| Kiểm kê | Chênh lệch (thực tế − sổ): dương là Nhập, âm là Xuất |
| Tách tem, Sửa | Không tính (tổng không đổi) |
| Điều chuyển | Không tính khi xem "Tất cả kho". Khi chọn một kho: chuyển đi là Xuất, nhận về là Nhập |

Kiểm chứng: không lọc gì thì Tồn cuối của từng vật tư = tổng tồn các tem hiện tại trên màn hình Tồn kho (test đối chiếu tự động, không lệch).

## 3. DỮ LIỆU CÒN THIẾU (đã xử lý tạm, không tạo dữ liệu giả)
1. **Số chứng từ**: dữ liệu không có số phiếu nhập/xuất. Cột "Số chứng từ" đang hiển thị mã QR của tem phát sinh giao dịch. Nếu cần số phiếu thật phải bổ sung trường này khi nhập/xuất.
2. **Mã số vật tư**: không có mã vật tư riêng. Cột "Mã số" lấy Mã NVL; vật tư chưa có Mã NVL hiển thị "—".
3. **Nhóm vật tư**: không có trường nhóm/danh mục. Cây đang nhóm theo Tên CCDC rồi đến Model/Mã NVL. Nếu muốn nhóm thật (ví dụ Dụng cụ cắt, Đồ bảo hộ) cần thêm trường này.
4. **Kho xuất**: lệnh Xuất/Hỏng/Mất không lưu kho nguồn; kho được suy ra từ vị trí gần nhất của tem (Nhập/Trả/Kiểm kê/Điều chuyển). Điều chuyển đọc từ chữ "vị trí cũ → vị trí mới" (phần trước dấu " / "), nên tên kho không nên chứa " / ". Kho = trường Vị trí, nên các kho là các giá trị Vị trí hiện có.
5. Tên/Model/Mã NVL lấy theo giá trị hiện tại của tem, nên nếu từng sửa tên thì lịch sử cũ cũng hiện theo tên mới.
6. Số lượng lẻ quá 2 chữ số thập phân (nếu có) được làm tròn khi hiển thị và có cảnh báo.
