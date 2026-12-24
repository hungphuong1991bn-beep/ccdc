# Tự động in sau khi tạo lô: code trước và sau

## public/index.html, dòng 13 (bản cũ)
Trước:
```
<script src="labels.js?v=4.14.0-b2"></script>
```
Sau:
```
<script src="labels.js?v=4.14.0-b3"></script>
```

## public/index.html, dòng 491 (bản cũ)
Trước:
```
// Tạo nhiều lô bằng MỘT lần save(): lưu được tất cả hoặc không lưu tem nào
async function addBatch(n,base){
  if(!confirm(`Tạo ${n} tem?\nSL mỗi tem: ${fmtQty(base.qty)} ${base.unit}\nTổng số lượng: ${fmtQty(base.qty*n)} ${base.unit}`))return;
  const codes=nextCodes(n);if(!codes)return alert('Không đủ số thứ tự mã trong ngày. Chưa tạo tem nào.');
```
Sau:
```
// Lưu mọi lô bằng MỘT lần save(): được tất cả hoặc không lô nào. Lưu xong mới in
async function createAndPrint(n,base){
  if(n>1&&!confirm(`Tạo ${n} tem?\nSL mỗi tem: ${fmtQty(base.qty)} ${base.unit}\nTổng số lượng: ${fmtQty(base.qty*n)} ${base.unit}`))return;
  const codes=n>1?nextCodes(n):[newCode()];if(!codes)return alert('Không đủ số thứ tự mã trong ngày. Chưa tạo tem nào.');
```

## public/index.html, dòng 500 (bản cũ)
Trước:
```
    return alert(`${why} — Đã tạo 0/${n} tem. Chưa lưu các mã: ${codes[0]} đến ${codes[n-1]}.`)}
  lastMade='';render();
  // setTimeout: chờ hộp xem trước cũ đóng xong rồi mới mở hộp in
  setTimeout(()=>{openStudio(codes,null,true);alert(`Đã tạo ${n}/${n} tem: ${codes[0]} đến ${codes[n-1]}`)},0);
```
Sau:
```
    return alert(`${why} — Đã tạo 0/${n} tem, không in. Chưa lưu các mã: ${codes.join(', ')}.`)}
  lastMade=n>1?'':codes[0];render();lockAdd(true);
  // chờ hộp xem trước cũ đóng xong
  await new Promise(r=>setTimeout(r,0));
  if(n>1)openStudio(codes,null,true);
  await autoPrint(codes);
```

## public/index.html, dòng 512 (bản cũ)
Trước:
```
  try{
    if(n>1)return await addBatch(n,{name,unit,qty:q,loc,...(nvl&&{nvl})});
    const code=newCode(),lot={code,name,unit,qty:q,loc};if(nvl)lot.nvl=nvl;
    db.lots[code]=lot;log('Nhập',code,q,0,q,'','',loc);
    if(await save()){lastMade=code;render();return code}
  }finally{lockAdd(false)}
```
Sau:
```
  try{await createAndPrint(n,{name,unit,qty:q,loc,...(nvl&&{nvl})})}
  finally{lockAdd(false)}
```

## public/labels.js, dòng 91 (bản cũ)
Trước:
```
const psOpt=()=>PS?.seq?{...LB,mode:'thermal',size:'50x30',w:50,h:30,per:2,pad:1,qr:22,fs:2.5,copies:1,seq:true}:LB;
```
Sau:
```
const SEQ={mode:'thermal',size:'50x30',w:50,h:30,per:2,pad:1,qr:22,fs:2.5,copies:1,seq:true};
const psOpt=()=>PS?.seq?{...LB,...SEQ}:LB;

// ---------- Tự in ngay sau khi tạo lô ----------
// In trong iframe ẩn: không mở tab hay cửa sổ mới
function framePrint(html){return new Promise((res,rej)=>{
  $('pframe')?.remove();
  const f=document.createElement('iframe');f.id='pframe';f.setAttribute('aria-hidden','true');
  f.style.cssText='position:fixed;right:0;bottom:0;width:0;height:0;border:0;opacity:0';
  const css=[...document.querySelectorAll('style,link[rel=stylesheet]')].map(e=>e.outerHTML).join('');
  const timer=setTimeout(()=>rej(new Error('khung in không tải được')),10000);
  f.onload=async()=>{try{
    const w=f.contentWindow;await w.document.fonts.ready;await new Promise(r=>setTimeout(r,150));
    clearTimeout(timer);w.focus();w.print();res();
  }catch(e){rej(e)}};
  f.srcdoc=`<!doctype html><meta charset="utf-8">${css}<body><div id="print">${html}</div></body>`;
  document.body.append(f);
})}
async function autoPrint(codes){
  const O={...LB,...SEQ},box=$('print');
  try{
    box.innerHTML=printHTML(codes.map(c=>db.lots[c]),O);lbPageStyle(O);
    box.classList.add('measure');fitLabels(box);box.classList.remove('measure');
    // QR là SVG vẽ ngay trong HTML: đủ số hình mới được in
    if(box.querySelectorAll('.tm .tm-r svg').length!==codes.length)throw new Error('mã QR chưa hiện đủ');
    await new Promise(r=>setTimeout(r,150));
    // Bản cài Windows: in thẳng, không hộp thoại
    if(window.ccdcPrint){
      const r=await window.ccdcPrint.label(lbGeom(O).pw,O.h).catch(e=>({ok:false,reason:e.message}));
      if(r?.ok)return toast(`Đã gửi lệnh in ${codes.length} tem tới ${r.name}`);
      alert(`Không in thẳng được: ${r?.reason||'không rõ lý do'}. Đang mở hộp thoại in.`);
    }
    await framePrint(box.innerHTML);
  }catch(e){alert(`Đã lưu ${codes.length} lô nhưng chưa in được: ${e.message}. Đừng tạo lại, hãy in lại từ danh sách kho.`)}
}
```

## public/labels.js, dòng 265 (bản cũ)
Trước:
```
  const c=await addLot();if(c)openStudio([c]);
```
Sau:
```
  await addLot();
```
