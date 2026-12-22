# AOMAGA CCDC: tổng hợp các lần nâng cấp ngày 22/12/2026

| # | Nội dung | File sửa |
|---|---|---|
| 1 | In tem 2 tem giống nhau mỗi hàng, trang 103 × 30 mm | `labels.js`, `index.html` |
| 2 | Máy tính cho ô "Số đếm thực tế" | `index.html` |
| 3 | Số lượng hiển thị và in kiểu vi-VN | `labels.js`, `index.html` |

Cập nhật: chép `public/index.html` và `public/labels.js` vào dự án rồi đẩy lên như thường lệ.

Chưa thử: máy in tem thật, điện thoại thật, Firebase thật.

## 1. In tem 2 tem giống nhau mỗi hàng

Sửa 2 file: `public/labels.js`, `public/index.html`.

### 1. Dựng hàng tem (`labels.js`, hàm `printHTML`)

TRƯỚC: 1 tem / trang
```js
const g=lbGeom(o),items=list.map(x=>`<div class="pg">${labelHTML(x,o)}</div>`);let body;
```
SAU: cùng một tem lặp 2 lần, mỗi mã một hàng
```js
const g=lbGeom(o);let body;
const items=list.map(x=>g.a4?`<div class="pg">${labelHTML(x,o)}</div>`:`<div class="pg duo">${labelHTML(x,o).repeat(PER_ROW)}</div>`);
```

### 2. Khổ trang (`labels.js`)

TRƯỚC
```js
// lbGeom
if(!a4)return {a4,pw,ph,cols:1,rows:1,per:1,ok:true};
// lbPageStyle
:`@page{size:${o.w}mm ${o.h}mm;margin:0}`;
```
SAU (50 × 2 + 3 = 103 mm)
```js
const RG=3,PER_ROW=2;
// lbGeom
if(!a4)return {a4,pw:PER_ROW*o.w+(PER_ROW-1)*RG,ph,cols:PER_ROW,rows:1,per:PER_ROW,ok:true};
// lbPageStyle
:`@page{size:${lbGeom(o).pw}mm ${o.h}mm;margin:0}`;
```

### 3. CSS (`index.html`)

TRƯỚC
```css
.pg{width:var(--w);height:var(--h);overflow:hidden;flex:none}
```
SAU (thêm 1 dòng ngay dưới)
```css
.pg{width:var(--w);height:var(--h);overflow:hidden;flex:none}
.pg.duo{width:calc(2*var(--w) + 3mm);display:flex;gap:3mm}
```

### 4. Cài đặt đã lưu trên máy (`labels.js`)

TRƯỚC
```js
const LBL_KEY='ccdc_label_v2';
const LB=(()=>{try{return {...LB0,...JSON.parse(localStorage.getItem(LBL_KEY)||'{}')}}catch(e){return {...LB0}}})();
```
SAU: lần đầu đưa về tem nhiệt 50 × 30, giữ các tùy chọn khác (mẫu tem, số bản in, viền...)
```js
const LBL_KEY='ccdc_label_v3',LBL_OLD='ccdc_label_v2';
const LB=(()=>{try{const cur=localStorage.getItem(LBL_KEY);if(cur)return {...LB0,...JSON.parse(cur)};
  const {mode,size,w,h,qr,fs,pad,...keep}=JSON.parse(localStorage.getItem(LBL_OLD)||'{}');return {...LB0,...keep}}catch(e){return {...LB0}}})();
```

### 5. Chữ hiển thị và phần phụ của hộp thoại in

| Chỗ | TRƯỚC | SAU |
|---|---|---|
| Ô số lượng | `Số bản in mỗi tem` | `Số bản in mỗi mã` |
| Loại máy in | `Máy in tem nhiệt (1 tem / trang)` | `Máy in tem nhiệt (2 tem giống nhau / hàng)` |
| Cảnh báo khi số bản > 1 | `Mỗi tem sẽ in N bản` | Tem nhiệt: `Mỗi mã sẽ in N hàng = 2N tem` |
| Nút in, tổng nhãn | `In ${n} tem`, `${n} nhãn` | `In ${total} tem`, với `total=g.a4?n:n*PER_ROW` |
| Cỡ xem trước (`psZoom`) | tính theo `LB.w` | tính theo bề rộng cả hàng |
| Danh sách tem tràn chữ | `fitLabels(...)` | `[...new Set(fitLabels(...))]` để không đếm 2 lần |

### 6. Nạp file mới (`index.html`)

TRƯỚC: `<script src="labels.js?v=4.5.0"></script>`
SAU: `<script src="labels.js?v=4.6.1"></script>`

### Đã kiểm tra

In ra PDF bằng Chromium, với 2 mã, cả mẫu Premium và Kẻ ô:

| Số bản in | Số trang | Khổ trang |
|---|---|---|
| 1 | 2 | 103 × 30 mm |
| 2 | 4 | 103 × 30 mm |

Ở mục 6, bản cuối dùng `labels.js?v=4.6.2` (tăng thêm khi làm phần 3).

## 2. Máy tính cho ô "Số đếm thực tế"

Chỉ sửa `public/index.html`. Hàm `count()` và `closeKK()` giữ nguyên.

### TRƯỚC

```js
${field('kqty','Số đếm thực tế','number')}<button class="go" onclick="count()">Ghi số đếm</button>
```

Ô nhập số trực tiếp, không có máy tính.

### SAU

```js
${calcField()}<button class="go" onclick="count()">Ghi số đếm</button>
```

Ô chuyển sang chỉ đọc, bấm vào ô hoặc nút 🧮 để mở máy tính.

#### CSS thêm mới (trước đó chưa có)

```css
/* ===== Máy tính ô Số đếm thực tế ===== */
.kqwrap{display:flex;gap:6px;min-width:0}.kqwrap input{flex:1 1 auto;min-width:0;cursor:pointer}.kqwrap button{flex:none;min-width:48px;min-height:44px;font-size:20px}
dialog.calc{width:min(360px,100%);padding:14px;max-height:96dvh;overflow:auto}
.calc h3{margin:0 0 8px;font-size:16px}.calc input{width:100%;box-sizing:border-box;font-size:22px;text-align:right;min-height:48px}
.calc-out{min-height:58px;text-align:right;padding:6px 2px;overflow-wrap:anywhere}.calc-out small{display:block;color:var(--mute)}.calc-out b{font-size:26px}.calc-out.err{color:var(--bad)}
.calc-keys{display:grid;grid-template-columns:repeat(4,1fr);gap:6px}.calc-keys button{min-height:52px;font-size:22px;touch-action:manipulation}.calc-keys button:not(.go){color:var(--ink)}
.calc menu{margin:10px 0 0}.calc menu button{min-height:48px;flex:1}
```

#### JavaScript thêm mới (trước đó chưa có)

```js
// ---------- Máy tính cho ô "Số đếm thực tế" (không dùng eval) ----------
const calcField=()=>`<span class="kqwrap"><input id="kqty" type="number" placeholder="Số đếm thực tế" readonly autocomplete="off"><button type="button" data-calc aria-label="Mở máy tính" title="Máy tính">🧮</button></span>`;
const calcFmt=n=>n.toLocaleString('vi-VN',{maximumFractionDigits:6});
// Kiểu vi-VN: "," là thập phân, "." phân cách hàng nghìn. Trả về {value,text,rounded} hoặc ném lỗi.
function calcEval(src){
  const s=String(src).replace(/[x×]/gi,'*').replace(/[÷:]/g,'/').replace(/−/g,'-');
  const tk=s.match(/[0-9.,]+|\S/g)||[];let i=0;const shown=[];
  if(!tk.length)throw new Error('Chưa nhập phép tính');
  const bad=()=>{throw new Error('Phép tính sai')};
  const op=t=>shown.push({'*':'×','/':'÷','-':'−'}[t]||t);
  const factor=depth=>{
    const t=tk[i++];if(depth>100||t===undefined)bad();
    if(t==='+'||t==='-'){op(t);const v=factor(depth+1);return t==='-'?-v:v}
    if(t==='('){op(t);const v=sum(depth+1);if(tk[i++]!==')')bad();op(')');return v}
    if(!/^[0-9.,]+$/.test(t))bad();
    if(!/^(([1-9]\d{0,2}(\.\d{3})+|\d+)(,\d+)?|,\d+)$/.test(t))throw new Error(`Số "${t}" không đúng: thập phân dùng dấu phẩy, dấu chấm chỉ để phân cách hàng nghìn`);
    const v=Number(t.replace(/\./g,'').replace(',','.'));shown.push(calcFmt(v));return v;
  };
  const term=depth=>{let v=factor(depth);
    while(tk[i]==='*'||tk[i]==='/'){const o=tk[i++];op(o);const r=factor(depth);
      if(o==='/'&&r===0)throw new Error('Không chia được cho 0');v=o==='*'?v*r:v/r}
    return v};
  const sum=depth=>{let v=term(depth);
    while(tk[i]==='+'||tk[i]==='-'){const o=tk[i++];op(o);const r=term(depth);v=o==='+'?v+r:v-r}
    return v};
  const raw=sum(0);
  if(i<tk.length)bad();
  if(!Number.isFinite(raw)||Math.abs(raw)>1e12)throw new Error('Số quá lớn');
  const value=round(raw)||0; // làm tròn 3 số lẻ như số lượng trong app
  if(value<0)throw new Error(`Kết quả âm (${calcFmt(value)}), không dùng được cho số đếm`);
  return {value,text:shown.join(' ').replace(/\( /g,'(').replace(/ \)/g,')'),rounded:Math.abs(raw-value)>1e-9};
}
function openCalc(first=''){
  if(document.querySelector('dialog.calc'))return;
  const keys=['C','⌫','(',')','7','8','9','÷','4','5','6','×','1','2','3','−','0',',','=','+'];
  const d=dlg(`<h3>Máy tính – Số đếm thực tế</h3><input id="calc-in" type="text" autocomplete="off" spellcheck="false" aria-label="Phép tính" placeholder="Ví dụ: 12*40+5">
   <div class="calc-out" role="status"></div>
   <div class="calc-keys">${keys.map(k=>`<button type="button" data-k="${k}"${k==='='?' class="go"':''} aria-label="${k==='⌫'?'Xóa 1 ký tự':k==='C'?'Xóa hết':k}">${k}</button>`).join('')}</div>
   <menu><button type="button" id="calc-no">Đóng</button><button type="button" class="go" id="calc-use" disabled>Dùng kết quả</button></menu>`);
  d.classList.add('calc');
  const inp=d.querySelector('#calc-in'),out=d.querySelector('.calc-out'),use=d.querySelector('#calc-use');
  let result=null;
  if(matchMedia('(pointer:coarse)').matches)inp.inputMode='none'; // điện thoại: không bật bàn phím đè lên máy tính
  const reset=()=>{result=null;use.disabled=true;out.className='calc-out';out.textContent=''};
  const run=()=>{reset();
    try{const r=calcEval(inp.value);result=r.value;use.disabled=false;
      out.innerHTML=`<small>${esc(r.text)} ${r.rounded?'≈ (làm tròn 3 số lẻ)':'='}</small><b>${esc(calcFmt(r.value))}</b>`}
    catch(e){out.className='calc-out err';out.textContent=e.message}};
  inp.oninput=reset;
  inp.onkeydown=e=>{if(e.key==='Enter'||e.key==='='){e.preventDefault();run()}};
  const keypad=d.querySelector('.calc-keys');
  keypad.onmousedown=e=>e.preventDefault(); // giữ con trỏ trong ô phép tính
  keypad.onclick=e=>{const k=e.target.closest('[data-k]')?.dataset.k;if(!k)return;
    if(k==='=')return run();
    let a=inp.selectionStart,b=inp.selectionEnd,t=k;
    if(k==='C'){a=0;b=inp.value.length;t=''}
    else if(k==='⌫'){if(a===b)a=Math.max(0,a-1);t=''}
    inp.setRangeText(t,a,b,'end');reset()};
  d.querySelector('#calc-no').onclick=()=>d.close();
  use.onclick=()=>{if(result===null)return;const f=$('kqty');d.close();if(f)f.value=String(result)};
  inp.value=first;inp.focus();
}
document.addEventListener('click',e=>{if(e.target.closest('#kqty,[data-calc]'))openCalc()});
document.addEventListener('keydown',e=>{if(e.target.id!=='kqty'||e.ctrlKey||e.metaKey||e.altKey)return;
  if(e.key==='Enter'||e.key===' '){e.preventDefault();openCalc()}else if(/^[0-9,.(]$/.test(e.key)){e.preventDefault();openCalc(e.key)}});
```

### Đã kiểm tra

Chạy trang trong Chromium, giả lập điện thoại 390 px và màn hình máy tính, không nối Firebase (hàm lưu được giả lập).

| Thử | Kết quả |
|---|---|
| 12*40+5 | 485 |
| 2+3*4 | 14 |
| (2+3)*4 | 20 |
| 1.234,5+0,5 | 1.235 |
| 1/3 | 0,333 (làm tròn) |
| 5/0, 3-10, 2+, 12.5+1 | Báo lỗi |
| Bấm "Dùng kết quả" | Chỉ điền vào ô, chưa lưu |
| Bấm "Ghi số đếm" | Lưu đúng số |

Chưa thử: điện thoại thật, Firebase thật.

## 3. Số lượng kiểu vi-VN

Sửa `public/index.html` và `public/labels.js`. Giá trị lưu và nội dung QR (`mã|số lượng|ĐVT`) giữ nguyên.

TRƯỚC
```js
kv('SL',x.qty+' '+(x.unit||''))      // 40000 Cái
```
SAU
```js
const fmtQty=v=>typeof v==='number'?v.toLocaleString('vi-VN',{maximumFractionDigits:3}):v;
kv('SL',fmtQty(x.qty)+' '+(x.unit||''))   // 40.000 Cái
```

Áp dụng cho: tem in và xem trước; Dashboard, Tồn kho, Danh mục, Lịch sử, Kiểm kê; thông tin tem khi quét; các hộp xác nhận xuất, trả, tách, báo hỏng/mất/thanh lý, xóa.

Không đổi: file Excel (ô vẫn là số), ô nhập số lượng. Báo cáo Nhập - Xuất - Tồn vốn đã theo vi-VN.

Đã thử: `40000` hiện `40.000`, `1234.5` hiện `1.234,5`, QR vẫn là `CC1|40000|Cái`.
