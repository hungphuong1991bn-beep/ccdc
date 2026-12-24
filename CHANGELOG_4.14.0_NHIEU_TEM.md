# AOMAGA CCDC 4.14.0: tạo nhiều tem cùng lúc
Chỉ sửa trong `public/`. Cấu trúc dữ liệu giữ nguyên.

## 1. Ô nhập trên form: "SL / tem" và "Số tem"
**Lý do:** field() nhận thêm giá trị mặc định để "Số tem" = 1; nút tạo có id để khóa khi đang xử lý.

`public/index.html`, dòng 191 (bản cũ)

Trước:
```
const field=(id,ph,type='text')=>`<label class="fld"><span>${ph}</span><input id="${id}" type="${type}" autocomplete="off"></label>`;
```
Sau:
```
const field=(id,ph,type='text',v='')=>`<label class="fld"><span>${ph}</span><input id="${id}" type="${type}" value="${v}" autocomplete="off"></label>`;
```

`public/index.html`, dòng 229 (bản cũ)

Trước:
```
()=>`<details class="box newlot" ${SNEW||!allLots().length?'open':''} ontoggle="SNEW=this.open"><summary>＋ Tạo lô CCDC mới</summary><div class="row">${field('name','Tên CCDC')}${field('nvl','Mã NVL')}${field('unit','ĐVT')}${field('qty','Số lượng','number')}${field('loc','Vị trí')}<button onclick="previewNew()"><i data-lucide="eye"></i> Xem trước tem QR</button><button class="go" onclick="addLot()">Tạo lô mới</button></div><small class="mute">Mã NVL lưu dạng chữ nên giữ nguyên số 0 ở đầu. Mã NVL có thể để trống rồi bổ sung sau bằng nút Sửa.</small></details>
```
Sau:
```
()=>`<details class="box newlot" ${SNEW||!allLots().length?'open':''} ontoggle="SNEW=this.open"><summary>＋ Tạo lô CCDC mới</summary><div class="row">${field('name','Tên CCDC')}${field('nvl','Mã NVL')}${field('unit','ĐVT')}${field('qty','SL / tem','number')}${field('ntem','Số tem','number',1)}${field('loc','Vị trí')}<button onclick="previewNew()"><i data-lucide="eye"></i> Xem trước tem QR</button><button id="addbtn" class="go" onclick="addLot()">Tạo lô mới</button></div><small class="mute">Mã NVL lưu dạng chữ nên giữ nguyên số 0 ở đầu. Mã NVL có thể để trống rồi bổ sung sau bằng nút Sửa.</small></details>
```

## 2. Kiểm tra Số tem, tạo nhiều lô, chống bấm đúp
**Lý do:** Dùng lại newCode(), log(), save(). Cả lô lưu bằng một lần save() nên không có trạng thái tạo dở. Số tem = 1 vẫn chạy nhánh cũ.

`public/index.html`, dòng 484 (bản cũ)

Trước:
```
(chưa có)
```
Sau:
```
// Số tem: số nguyên 1..200, trả 0 nếu nhập sai
const tagCount=()=>{const s=clean(val('ntem'));return /^\d+$/.test(s)&&+s>=1&&+s<=200?+s:0};
// n mã liên tiếp bắt đầu từ newCode(); null nếu hết số trong ngày
function nextCodes(n){const first=newCode(),pre=first.slice(0,-4),s=+first.slice(-4);
  return s<1||s+n-1>9999?null:Array.from({length:n},(_,i)=>pre+String(s+i).padStart(4,'0'))}
let making=false;
const lockAdd=on=>{making=on;const b=$('addbtn');if(b)b.disabled=on};
// Tạo nhiều lô bằng MỘT lần save(): lưu được tất cả hoặc không lưu tem nào
async function addBatch(n,base){
  if(!confirm(`Tạo ${n} tem?\nSL mỗi tem: ${fmtQty(base.qty)} ${base.unit}\nTổng số lượng: ${fmtQty(base.qty*n)} ${base.unit}`))return;
  const codes=nextCodes(n);if(!codes)return alert('Không đủ số thứ tự mã trong ngày. Chưa tạo tem nào.');
  const backup=JSON.stringify(db);
  for(const code of codes){db.lots[code]={code,...base};log('Nhập',code,base.qty,0,base.qty,'','',base.loc)}
  let ok=false,why='';
  try{ok=await save()}catch(e){db=JSON.parse(backup);why=e.message}
  if(!ok){why=why||document.querySelector('.msg span')?.textContent||'';
    return alert(`${why} — Đã tạo 0/${n} tem. Chưa lưu các mã: ${codes[0]} đến ${codes[n-1]}.`)}
  lastMade='';render();
  // setTimeout: chờ hộp xem trước cũ đóng xong rồi mới mở hộp in
  setTimeout(()=>{openStudio(codes,null,true);alert(`Đã tạo ${n}/${n} tem: ${codes[0]} đến ${codes[n-1]}`)},0);
}
```

`public/index.html`, dòng 485 (bản cũ)

Trước:
```
  if(!ready())return;
```
Sau:
```
  if(making||!ready())return;
```

`public/index.html`, dòng 489 (bản cũ)

Trước:
```
  const code=newCode(),lot={code,name,unit,qty:q,loc};if(nvl)lot.nvl=nvl;
  db.lots[code]=lot;log('Nhập',code,q,0,q,'','',loc);
  if(await save()){lastMade=code;render();return code}
```
Sau:
```
  const n=tagCount();if(!n)return alert('Số tem phải là số nguyên từ 1 đến 200');
  lockAdd(true);
  try{
    if(n>1)return await addBatch(n,{name,unit,qty:q,loc,...(nvl&&{nvl})});
    const code=newCode(),lot={code,name,unit,qty:q,loc};if(nvl)lot.nvl=nvl;
    db.lots[code]=lot;log('Nhập',code,q,0,q,'','',loc);
    if(await save()){lastMade=code;render();return code}
  }finally{lockAdd(false)}
```

## 3. Báo lỗi tại ô nhập
**Lý do:** Chặn 0, số âm, để trống, số lẻ, trên 200.

`public/ui.js`, dòng 35 (bản cũ)

Trước:
```
const LOT=[['name',has,'Nhập tên CCDC'],['unit',has,'Nhập đơn vị tính'],['qty',pos,'Số lượng phải lớn hơn 0']];
```
Sau:
```
const LOT=[['name',has,'Nhập tên CCDC'],['unit',has,'Nhập đơn vị tính'],['qty',pos,'SL / tem phải lớn hơn 0'],['ntem',v=>/^\d+$/.test(v)&&+v>=1&&+v<=200,'Số tem: số nguyên từ 1 đến 200']];
```

## 4. Xem trước đủ tem, ghi "MÃ TẠM"
**Lý do:** Xem trước chỉ tạo đối tượng tạm trong bộ nhớ, không gọi save().

`public/labels.js`, dòng 48 (bản cũ)

Trước:
```
   cell('TEM CCDC',' tm-hd')+cell(esc(x.name),' tm-nm')+cell('Mã NVL: '+esc(nvl||'—'))+
```
Sau:
```
   cell(x.tmp?'MÃ TẠM':'TEM CCDC',' tm-hd')+cell(esc(x.name),' tm-nm')+cell('Mã NVL: '+esc(nvl||'—'))+
```

`public/labels.js`, dòng 262 (bản cũ)

Trước:
```
  const x={code:newCode(),name,unit,qty:q,loc:clean(val('loc'))},n=clean(val('nvl'));
  if(n)x.nvl=n;openStudio([],x);
```
Sau:
```
  const count=tagCount();if(!count)return alert('Số tem phải là số nguyên từ 1 đến 200');
  const codes=count>1?nextCodes(count):[newCode()];if(!codes)return alert('Không đủ số thứ tự mã trong ngày');
  const x={name,unit,qty:q,loc:clean(val('loc')),tmp:true},n=clean(val('nvl'));
  if(n)x.nvl=n;openStudio([],codes.map(code=>({...x,code})),count>1);
```

`public/labels.js`, dòng 109 (bản cũ)

Trước:
```
  ${dr?'<p class="ps-note">Bản xem trước <b>trước khi tạo lô</b>. QR là mã thật sẽ được cấp khi bấm “Tạo lô &amp; in tem”.</p>':''}
```
Sau:
```
  ${dr?'<p class="ps-note">Bản xem trước <b>trước khi tạo lô</b>. <b>Mã trên tem là MÃ TẠM</b>, chưa lưu. Mã chính thức được cấp khi tạo lô.</p>':''}
```

## 5. In 2 tem khác nhau một hàng
**Lý do:** Trước đây mỗi hàng lặp 2 lần cùng một tem. Lô nhiều tem cần 2 tem khác nhau, khổ cố định 50×30; tùy chọn in đã lưu không bị đổi.

`public/labels.js`, dòng 76 (bản cũ)

Trước:
```
  const items=list.map(x=>g.a4?`<div class="pg">${labelHTML(x,o)}</div>`:`<div class="pg duo">${labelHTML(x,o).repeat(+o.per)}</div>`);
```
Sau:
```
  // Lô nhiều tem (o.seq): mỗi hàng chứa các tem KHÁC nhau; hàng lẻ để trống ô còn lại
  const items=o.seq?Array.from({length:Math.ceil(list.length/o.per)},(_,i)=>`<div class="pg duo">${list.slice(i*o.per,(i+1)*o.per).map(x=>labelHTML(x,o)).join('')}</div>`):list.map(x=>g.a4?`<div class="pg">${labelHTML(x,o)}</div>`:`<div class="pg duo">${labelHTML(x,o).repeat(+o.per)}</div>`);
```

`public/labels.js`, dòng 88 (bản cũ)

Trước:
```
const psLot=c=>PS?.draft&&PS.draft.code===c?PS.draft:db.lots[c];
function openStudio(codes,draft){
  if(draft)PS={codes:[draft.code],sel:new Set([draft.code]),cur:0,view:'one',draft,zoom:0};
```
Sau:
```
const psLot=c=>PS?.drafts?.[c]||db.lots[c];
// Lô nhiều tem luôn in 50 x 30 mm, 2 tem/hàng, không đụng tùy chọn đã lưu của người dùng
const psOpt=()=>PS?.seq?{...LB,mode:'thermal',size:'50x30',w:50,h:30,per:2,pad:1,qr:22,fs:2.5,copies:1,seq:true}:LB;
function openStudio(codes,draft,seq){
  if(draft){const ds=[].concat(draft),cs=ds.map(x=>x.code);
    PS={codes:cs,sel:new Set(cs),cur:0,view:seq?'all':'one',draft:ds[0],drafts:Object.fromEntries(ds.map(x=>[x.code,x])),seq,zoom:0}}
```

`public/labels.js`, dòng 96 (bản cũ)

Trước:
```
    PS={codes:ok,sel:new Set(ok),cur:0,view:'one',draft:null,zoom:0};
```
Sau:
```
    PS={codes:ok,sel:new Set(ok),cur:0,view:seq?'all':'one',draft:null,seq,zoom:0};
```

`public/labels.js`, dòng 99 (bản cũ)

Trước:
```
  const d=document.createElement('dialog');d.id='ps';d.className='ps';d.innerHTML=psShell();document.body.append(d);
```
Sau:
```
  const d=document.createElement('dialog');d.id='ps';d.className=seq?'ps seq':'ps';d.innerHTML=psShell();document.body.append(d);
```

`public/ui.css`, dòng 122 (bản cũ)

Trước:
```
(chưa có)
```
Sau:
```
/* Lô nhiều tem: khổ in cố định 50x30, ẩn tùy chỉnh khổ và số bản */
.ps.seq .ps-ctl section:first-of-type,.ps.seq .ps-ctl section:last-of-type,.ps.seq .ps-ctl label:has([data-n=copies]){display:none!important}

```

## 6. Print Studio đọc khổ in qua psOpt()
**Lý do:** Chỉ thay LB bằng O trong xem trước, phóng to và in. Khi không phải lô nhiều tem, O chính là LB.

`public/labels.js`, dòng 182 (bản cũ)

Trước:
```
  const n=Math.max(1,Math.round(LB.copies)),out=[];
```
Sau:
```
  const O=psOpt();
  const n=Math.max(1,Math.round(O.copies)),out=[];
```

`public/labels.js`, dòng 186 (bản cũ)

Trước:
```
(chưa có)
```
Sau:
```
  const O=psOpt();
```

`public/labels.js`, dòng 187 (bản cũ)

Trước:
```
  const st=$('ps-stage'),g=lbGeom(LB),w=(!g.a4?g.pw:PS.view==='all'?g.pw:LB.per*LB.w+(LB.per-1)*RG)*MM,avail=Math.max(120,(st?.clientWidth||600)-44);
```
Sau:
```
  const st=$('ps-stage'),g=lbGeom(O),w=(!g.a4?g.pw:PS.view==='all'?g.pw:O.per*O.w+(O.per-1)*RG)*MM,avail=Math.max(120,(st?.clientWidth||600)-44);
```

`public/labels.js`, dòng 191 (bản cũ)

Trước:
```
(chưa có)
```
Sau:
```
  const O=psOpt();
```

`public/labels.js`, dòng 198 (bản cũ)

Trước:
```
    const list=psExpanded(),g=lbGeom(LB),cur=psLot(PS.codes[PS.cur]);
    lbPageStyle(LB);
```
Sau:
```
    const list=psExpanded(),g=lbGeom(O),cur=psLot(PS.codes[PS.cur]);
    lbPageStyle(O);
```

`public/labels.js`, dòng 201 (bản cũ)

Trước:
```
    if(PS.view==='one')html=cur?printHTML([cur],{...LB,mode:'thermal'}):'';
    else{const cap=60;html=printHTML(list.slice(0,cap),LB)+(list.length>cap?`<p class="mute">… còn ${list.length-cap} tem nữa (đủ khi in)</p>`:'')}
```
Sau:
```
    if(PS.view==='one')html=cur?printHTML([cur],{...O,mode:'thermal'}):'';
    else{const cap=60;html=printHTML(list.slice(0,cap),O)+(list.length>cap?`<p class="mute">… còn ${list.length-cap} tem nữa (đủ khi in)</p>`:'')}
```

`public/labels.js`, dòng 206 (bản cũ)

Trước:
```
    const w=[],left=LB.w-1.3-2*LB.pad-LB.qr-1.2;
```
Sau:
```
    const w=[],left=O.w-1.3-2*O.pad-O.qr-1.2;
```

`public/labels.js`, dòng 209 (bản cũ)

Trước:
```
    if(LB.qr+1.3+2*LB.pad+2.6>LB.h)w.push('QR + mã chữ cao hơn tem, sẽ bị cắt. Giảm kích thước QR.');
    if(g.a4&&(LB.w>g.uw||LB.h>g.uh))w.push('Tem lớn hơn vùng in của trang A4.');
```
Sau:
```
    if(O.qr+1.3+2*O.pad+2.6>O.h)w.push('QR + mã chữ cao hơn tem, sẽ bị cắt. Giảm kích thước QR.');
    if(g.a4&&(O.w>g.uw||O.h>g.uh))w.push('Tem lớn hơn vùng in của trang A4.');
```

`public/labels.js`, dòng 213 (bản cũ)

Trước:
```
    if(LB.copies>1)w.push(g.a4?`Mỗi tem sẽ in ${LB.copies} bản giống hệt nhau (cùng một mã QR).`:`Mỗi mã sẽ in ${LB.copies} hàng = ${LB.copies*LB.per} tem giống hệt nhau (cùng một mã QR).`);
```
Sau:
```
    if(O.copies>1)w.push(g.a4?`Mỗi tem sẽ in ${O.copies} bản giống hệt nhau (cùng một mã QR).`:`Mỗi mã sẽ in ${O.copies} hàng = ${O.copies*O.per} tem giống hệt nhau (cùng một mã QR).`);
```

`public/labels.js`, dòng 216 (bản cũ)

Trước:
```
    const n=list.length,pages=g.a4?Math.ceil(n/g.per):n,total=g.a4?n:n*LB.per;
    $('ps-sum').textContent=n?`${PS.codes.filter(c=>PS.sel.has(c)).length} tem × ${Math.max(1,Math.round(LB.copies))} bản = ${total} nhãn, ${pages} trang${g.a4?` (${g.cols}×${g.rows} tem/trang)`:''}`:'Chưa chọn tem nào';
```
Sau:
```
    const n=list.length,pages=g.a4?Math.ceil(n/g.per):n,total=g.a4?n:n*O.per;
    $('ps-sum').textContent=n?`${PS.codes.filter(c=>PS.sel.has(c)).length} tem × ${Math.max(1,Math.round(O.copies))} bản = ${total} nhãn, ${pages} trang${g.a4?` (${g.cols}×${g.rows} tem/trang)`:''}`:'Chưa chọn tem nào';
```

`public/labels.js`, dòng 223 (bản cũ)

Trước:
```
    $('ps-hint').textContent=LB.mode==='thermal'?'Máy in tem nhiệt: chọn đúng khổ giấy trong hộp thoại in, tắt “Headers and footers”, đặt Margins = None, Scale = 100%.':'Máy in thường: đặt Scale = 100% (không chọn “Fit to page”).';
```
Sau:
```
    $('ps-hint').textContent=O.mode==='thermal'?'Máy in tem nhiệt: chọn đúng khổ giấy trong hộp thoại in, tắt “Headers and footers”, đặt Margins = None, Scale = 100%.':'Máy in thường: đặt Scale = 100% (không chọn “Fit to page”).';
```

`public/labels.js`, dòng 241 (bản cũ)

Trước:
```
(chưa có)
```
Sau:
```
  const O=psOpt();
```

`public/labels.js`, dòng 242 (bản cũ)

Trước:
```
  const box=$('print');box.innerHTML=printHTML(list,LB);lbPageStyle(LB);
```
Sau:
```
  const box=$('print');box.innerHTML=printHTML(list,O);lbPageStyle(O);
```

`public/labels.js`, dòng 247 (bản cũ)

Trước:
```
    if(window.ccdcPrint&&LB.mode==='thermal'){
      const r=await window.ccdcPrint.label(lbGeom(LB).pw,LB.h).catch(()=>null);
```
Sau:
```
    if(window.ccdcPrint&&O.mode==='thermal'){
      const r=await window.ccdcPrint.label(lbGeom(O).pw,O.h).catch(()=>null);
```

## 7. Đổi số phiên bản tải file
**Lý do:** Tránh trình duyệt dùng file cũ.

`public/index.html`, dòng 13 (bản cũ)

Trước:
```
<script src="labels.js?v=4.14.0"></script>
```
Sau:
```
<script src="labels.js?v=4.14.0-b1"></script>
```

`public/index.html`, dòng 136 (bản cũ)

Trước:
```
<link rel="stylesheet" href="ui.css?v=4.14.0"><link rel="stylesheet" href="ui-premium.css?v=4.14.0-p7">
```
Sau:
```
<link rel="stylesheet" href="ui.css?v=4.14.0-b1"><link rel="stylesheet" href="ui-premium.css?v=4.14.0-p7">
```

`public/index.html`, dòng 664 (bản cũ)

Trước:
```
</script><script src="ui.js?v=4.14.0"></script><script src="ui-premium.js?v=4.14.0-p7"></script></body></html>
```
Sau:
```
</script><script src="ui.js?v=4.14.0-b1"></script><script src="ui-premium.js?v=4.14.0-p7"></script></body></html>
```

## Các bước kiểm tra
Mỗi lần nhập: Tên, Mã NVL `00123`, ĐVT `cái`, SL / tem `5`, Vị trí `Kho A`.

| Số tem | Xem trước | Bấm "Tạo lô mới" | In |
|---|---|---|---|
| 1 | 1 mã, ghi MÃ TẠM, không lưu | Không hỏi xác nhận, tạo 1 lô như cũ | Như cũ: 2 tem giống nhau một hàng |
| 3 | 3 tem, không lưu | Hỏi: 3 tem, 5 cái, tổng 15 cái; tạo 3 mã liên tiếp | 2 hàng, ô phải hàng cuối trống |
| 20 | 20 tem, không lưu | Tổng 100 cái; 20 mã không trùng | 10 hàng |

- Nhập 0, -1, để trống, 1.5, 201: hiện lỗi dưới ô "Số tem", không tạo gì.
- Bấm Hủy ở hộp xác nhận: không tạo gì.
- Bấm đúp "Tạo lô mới": chỉ tạo một đợt.
- Quét thử 2 QR trên cùng một hàng: phải ra 2 mã khác nhau, SL 5, Mã NVL vẫn là 00123.
- In thử trên Zebra: trang 103 × 30 mm, Scale 100%, không lề.
