# Tổng hợp Nhập - Xuất - Tồn: đối chiếu và sửa lỗi (23/12/2026)

Màn hình đã có từ bản 4.6.0 (tab "Nhập xuất tồn", `public/report.js`), đủ bộ lọc, cây nhóm, sổ chi tiết, xuất Excel và in. Lần này chỉ sửa 3 lỗi.

## 1. Lọc xong thì nhóm đang mở bị đóng (hoặc mở nhầm nhóm)

TRƯỚC: nhớ nhóm theo thứ tự dòng
```js
groups.forEach((g,i)=>{g.id='g'+i;
```
SAU: nhớ theo tên mặt hàng
```js
groups.forEach(g=>{g.id=g.name;
// data-g="${esc(g.id)}"  data-p="${esc(g.id)}"
```

## 2. "Từ ngày" sau "Đến ngày" mà không báo

TRƯỚC: không có kiểm tra.

SAU
```js
if(NXT.from&&NXT.to&&NXT.from>NXT.to)warn.push('“Từ ngày” đang sau “Đến ngày”, hãy chọn lại.');
```

## 3. Trên điện thoại, sổ chi tiết không phân biệt được Nhập / Xuất / Tồn

TRƯỚC
```js
<td class="r">${r.in?nxtFmt(unth(r.in)):''}</td>
```
SAU: thêm nhãn cho mọi ô của sổ
```js
<td class="r" data-l="Nhập">${r.in?nxtFmt(unth(r.in)):''}</td>
```
```css
@media screen and (max-width:600px){.nxt.led td:empty{display:none}.nxt.led .tot td{border-top:0}.nxt.led .tot{border-top:2px solid var(--ink)}}
```
`index.html`: `report.js?v=4.6.0` thành `report.js?v=4.6.1`.

## Dữ liệu còn thiếu (không tạo dữ liệu giả)

| Thiếu | Đang dùng tạm |
|---|---|
| Số phiếu nhập/xuất | Mã QR của tem ở cột "Số chứng từ" |
| Mã vật tư riêng | Mã NVL; chưa có thì hiện "—" |
| Trường nhóm vật tư | Nhóm theo Tên CCDC |
| Kho nguồn khi xuất, hỏng, mất, thanh lý | Vị trí gần nhất của tem |

Quy ước: "Nhận trả" tính là Nhập. Chênh lệch kiểm kê tính vào Nhập hoặc Xuất. Điều chuyển chỉ tính khi lọc theo một kho.

## Đã kiểm tra (dữ liệu thử, không nối Firebase)

- 27 lượt đối chiếu sổ chi tiết với bảng tổng hợp qua nhiều kho và khoảng ngày: không lệch.
- Tồn cuối khi không lọc (70,25) bằng tổng tồn các tem.
- Nhóm có 2 đơn vị tính được cộng riêng.
- Xuất Excel, in sổ, đóng sổ chạy được trên trình duyệt giả lập.

Chưa thử: Firebase thật, điện thoại thật, máy in thật.
