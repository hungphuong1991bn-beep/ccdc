'use strict';
// AOMAGA CCDC ENTERPRISE – Tem QR: Print Studio, xem trước, sửa, xóa (V4.5)
// Dùng các biến toàn cục của index.html: db, ref, role, me, esc, $, val, ready, ask, save, log, refresh,
// render, toast, allLots, lots, nvlOf, picked, openMode, round.

const LBL_KEY='ccdc_label_v4',LBL_OLD='ccdc_label_v3';
const RG=3; // khe 3 mm giữa 2 tem trên cuộn
const SIZES={'50x30':[50,30],'60x40':[60,40],'70x50':[70,50],'100x50':[100,50],'100x70':[100,70],'100x100':[100,100]};
const LB0={mode:'thermal',paper:'portrait',size:'50x30',w:50,h:30,per:2,gap:2,pad:1,margin:8,qr:22,fs:2.5,fw:700,copies:1,border:1,qty:1,loc:1};
// Lần đầu sau khi cập nhật: giữ tùy chọn cũ nhưng đưa về tem nhiệt 50 x 30 mm
const LB=(()=>{try{const cur=localStorage.getItem(LBL_KEY);if(cur)return {...LB0,...JSON.parse(cur)};
  const {mode,size,w,h,qr,fs,pad,tpl,sys,loc,...keep}=JSON.parse(localStorage.getItem(LBL_OLD)||'{}');return {...LB0,...keep}}catch(e){return {...LB0}}})();
const lbSave=()=>{try{localStorage.setItem(LBL_KEY,JSON.stringify(LB))}catch(e){}};
const lbNum=(v,d,min,max)=>{v=parseFloat(String(v).replace(',','.'));return isFinite(v)?Math.min(max,Math.max(min,v)):d};
const MM=96/25.4;
const clean=s=>String(s??'').replace(/\s+/g,' ').trim();
const canEdit=()=>!(ref&&role==='viewer');
// Tài khoản đăng nhập: chỉ admin. Chế độ không đăng nhập hoặc chạy cục bộ: không có vai trò, cho phép nhưng bắt gõ lại mã QR.
const canDelete=()=>!ref||role==='admin'||openMode;
const printable=x=>!!x&&!x.deleted&&x.qty>0;

// Tự tính cỡ QR và chữ theo khổ tem
function lbAuto(){
  LB.qr=Math.max(8,Math.floor(Math.min(LB.h-2*LB.pad-3.1,LB.w*.45)*2)/2);
  LB.fs=+Math.min(4.5,Math.max(1.8,LB.h/12)).toFixed(1);
}

// ---------- QR (vector, không bao giờ bị kéo méo) ----------
const qrCache=new Map();
function qrSvg(text){
  if(qrCache.has(text))return qrCache.get(text);
  const q=qrcode(0,'M');qrcode.stringToBytes=qrcode.stringToBytesFuncs['UTF-8'];q.addData(text);q.make();
  const n=q.getModuleCount(),mg=3,s=n+2*mg;let d='';
  for(let r=0;r<n;r++)for(let c=0;c<n;c++)if(q.isDark(r,c))d+=`M${c+mg} ${r+mg}h1v1h-1z`;
  const svg=`<svg class="qr" viewBox="0 0 ${s} ${s}" preserveAspectRatio="xMidYMid meet" shape-rendering="crispEdges" role="img" aria-label="QR"><rect width="${s}" height="${s}" fill="#fff"/><path d="${d}" fill="#000"/></svg>`;
  if(qrCache.size>400)qrCache.clear();qrCache.set(text,svg);return svg;
}
// Nội dung QR giữ nguyên như các bản trước: mã|số lượng|ĐVT
const qrPayload=x=>`${x.code}|${x.qty}|${x.unit}`;

// ---------- Tem ----------
const shortCode=c=>String(c).replace(/^CCDC-/i,''); // chỉ rút gọn phần hiển thị, QR giữ mã đầy đủ
function labelHTML(x,o){
  const nvl=nvlOf(x),cd=shortCode(x.code);
  const cell=(t,c='')=>`<div class="tm-c${c}"><span>${t}</span></div>`;
  const cfs=Math.min(o.fs*.95,o.qr/(cd.length*.62)).toFixed(2);
  return `<div class="tm${o.border?' bd':''}" data-code="${esc(x.code)}"><div class="tm-box"><div class="tm-l">`+
   cell(x.tmp?'MÃ TẠM':'TEM CCDC',' tm-hd')+cell(esc(x.name),' tm-nm')+cell('Mã NVL: '+esc(nvl||'—'))+
   (o.qty?cell(esc(fmtQty(x.qty)+' '+(x.unit||''))):'')+(o.loc?cell('Vị trí: '+esc(x.loc||'—')):'')+
   `</div><div class="tm-r">${qrSvg(qrPayload(x))}<div class="tm-cd" style="font-size:${cfs}mm">${esc(cd)}</div></div></div></div>`;
}
// Co chữ từng ô cho vừa. Trả về danh sách mã tem không thể vừa.
function fitLabels(root){
  const bad=[];
  root.querySelectorAll('.tm').forEach(t=>{
    t.querySelectorAll('.tm-c').forEach(c=>{
      const s=c.firstElementChild,over=()=>s.offsetHeight>c.clientHeight+.5||s.scrollWidth>s.clientWidth+.5;
      let k=1;c.style.setProperty('--k',1);
      while(over()&&k>.45){k=+(k-.05).toFixed(2);c.style.setProperty('--k',k)}
      if(over())bad.push(t.dataset.code);
    });
  });
  return bad;
}
function lbGeom(o){
  const a4=o.mode==='a4',land=o.paper==='landscape',pw=a4?(land?297:210):o.w,ph=a4?(land?210:297):o.h;
  if(!a4)return {a4,pw:o.per*o.w+(o.per-1)*RG,ph,cols:+o.per,rows:1,per:+o.per,ok:true};
  const uw=pw-2*o.margin,uh=ph-2*o.margin-.8,cols=Math.floor((uw+o.gap)/(o.w+o.gap)),rows=Math.floor((uh+o.gap)/(o.h+o.gap));
  return {a4,pw,ph,uw,uh,cols:Math.max(1,cols),rows:Math.max(1,rows),per:Math.max(1,cols)*Math.max(1,rows),ok:cols>=1&&rows>=1};
}
const rootVars=(o,g)=>`--w:${o.w}mm;--h:${o.h}mm;--m:${o.pad}mm;--qr:${o.qr}mm;--fs:${o.fs}mm;--fw:${o.fw};--g:${o.gap}mm;--cols:${g.cols};--pw:${g.pw}mm;--ph:${g.ph}mm;--pm:${o.margin}mm`;
// HTML dùng chung cho cả xem trước và in thật
function printHTML(list,o){
  const g=lbGeom(o);let body;
  // Tem nhiệt: mỗi phần tử của list là 1 hàng riêng, lặp lại cùng một tem trái - phải
  // Lô nhiều tem (o.seq): mỗi hàng chứa các tem KHÁC nhau; hàng lẻ để trống ô còn lại
  const items=o.seq?Array.from({length:Math.ceil(list.length/o.per)},(_,i)=>`<div class="pg duo">${list.slice(i*o.per,(i+1)*o.per).map(x=>labelHTML(x,o)).join('')}</div>`):list.map(x=>g.a4?`<div class="pg">${labelHTML(x,o)}</div>`:`<div class="pg duo">${labelHTML(x,o).repeat(+o.per)}</div>`);
  if(!g.a4)body=items.join('');
  else{body='';for(let i=0;i<items.length;i+=g.per)body+=`<div class="pp"><div class="sheet">${items.slice(i,i+g.per).join('')}</div></div>`}
  return `<div class="lbroot" style="${rootVars(o,g)}">${body}</div>`;
}
function lbPageStyle(o){
  let s=document.getElementById('lbpage');if(!s){s=document.createElement('style');s.id='lbpage';document.head.append(s)}
  s.textContent=o.mode==='a4'?`@page{size:A4 ${o.paper};margin:${o.margin}mm}`:`@page{size:${lbGeom(o).pw}mm ${o.h}mm;margin:0}`;
}

// ---------- Print Studio ----------
let PS=null;
const psLot=c=>PS?.drafts?.[c]||db.lots[c];
// Lô nhiều tem luôn in 50 x 30 mm, 2 tem/hàng, không đụng tùy chọn đã lưu của người dùng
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
// Gửi lệnh in mẫu cuộn 2 tem ngang (2 mã khác nhau mỗi hàng). Lỗi thì ném ra cho nơi gọi xử lý
async function sendSeq(codes){
  const O={...LB,...SEQ},box=$('print');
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
}
async function autoPrint(codes){
  try{await sendSeq(codes)}
  catch(e){return alert(`Đã lưu ${codes.length} lô nhưng chưa in được: ${e.message}. Đừng tạo lại, hãy in lại từ danh sách kho.`)}
  await confirmPrinted(codes);
}

// ---------- Ghi nhận đã in tem (printedAt, printedBy) ----------
const BATCH=50;
const isUnprinted=x=>!!x&&!x.deleted&&!x.out&&x.qty>0&&!x.printedAt;
const unprintedCodes=()=>allLots().filter(isUnprinted).map(x=>x.code).sort();
// Tem còn cần ghi nhận. Tem đã có printedAt được bỏ qua nên không bao giờ bị ghi đè
const toMark=codes=>codes.filter(c=>{const x=db.lots[c];return x&&!x.deleted&&!x.printedAt});
// Trả về true nếu đã lưu (hoặc không còn gì để lưu)
async function writePrinted(codes){
  if(!ready())return false;
  const list=toMark(codes);if(!list.length)return true;
  const at=new Date().toISOString();
  list.forEach(c=>{db.lots[c].printedAt=at;db.lots[c].printedBy=me});
  const ok=await save();refresh();return ok;
}
// Hộp hỏi 2 nút. onOk trả false thì giữ hộp lại để bấm lại
function askBox(title,text,okText,onOk){
  return new Promise(res=>{
    const d=dlg(`<h3></h3><p></p><menu><button value="">Hủy</button><button type="button" class="go"></button></menu>`);
    d.querySelector('h3').textContent=title;d.querySelector('p').textContent=text;
    const [no,yes]=d.querySelectorAll('button');let done=false;yes.textContent=okText;
    no.onclick=()=>d.close();
    yes.onclick=async()=>{yes.disabled=true;
      if(onOk&&!await onOk()){yes.disabled=false;return}
      done=true;d.close()};
    d.addEventListener('close',()=>res(done));
  });
}
// Sau khi gửi lệnh in: chỉ bấm "Đủ" mới lưu
async function confirmPrinted(codes,note=''){
  const list=toMark(codes);if(!list.length)return true;
  if(!canEdit()){alert('Tài khoản chỉ có quyền xem nên không ghi nhận đã in. Các tem này vẫn tính là chưa in.');return false}
  return askBox('Tem đã in ra đủ chưa?',`${list.length} tem. Bấm Hủy thì các tem này vẫn là chưa in.${note}`,'Đủ',()=>writePrinted(list));
}
let batching=false;
async function printUnprinted(){
  if(batching)return;
  const all=unprintedCodes();if(!all.length)return alert('Không còn tem nào chưa in');
  batching=true;
  try{
    const m=Math.ceil(all.length/BATCH);
    if(!await askBox('In tem chưa in',`Có ${all.length} tem chưa in.${m>1?` Chia ${m} đợt, mỗi đợt tối đa ${BATCH} tem.`:''}`,'In'))return;
    for(let i=0;i<m;i++){
      // Lọc lại theo dữ liệu mới nhất: máy khác có thể vừa in hoặc xuất một số tem
      const codes=all.slice(i*BATCH,(i+1)*BATCH).filter(c=>isUnprinted(db.lots[c]));
      if(!codes.length)continue;
      const label=m>1?`đợt ${i+1}/${m}`:'';
      try{await sendSeq(codes)}
      catch(e){return alert(`Chưa in được ${label}: ${e.message}. Các tem này vẫn là chưa in.`)}
      const more=i<m-1;
      if(canEdit()){
        if(!await confirmPrinted(codes,more?` Bấm Đủ sẽ in tiếp đợt ${i+2}/${m}.`:''))return;
      }else if(more){
        if(!await askBox(`Đã gửi lệnh in ${label}`,`Tài khoản chỉ xem nên không ghi nhận đã in. In tiếp đợt ${i+2}/${m}?`,'In tiếp'))return;
      }else await confirmPrinted(codes);
    }
  }finally{batching=false}
}
// Đánh dấu các tem đã chọn mà không in (tem đã dán từ trước)
async function markSelected(){
  if(!canEdit())return alert('Tài khoản chỉ có quyền xem');
  const sel=[...picked],list=toMark(sel);
  if(!sel.length)return alert('Chọn ít nhất một tem');
  if(!list.length)return alert('Các tem đã chọn đều đã được ghi nhận in');
  const skip=sel.length-list.length;
  if(await askBox('Đánh dấu đã in',`Đánh dấu ${list.length} tem là đã in?${skip?` Bỏ qua ${skip} tem đã ghi nhận trước đó.`:''}`,'Đánh dấu',()=>writePrinted(list)))
    toast(`Đã đánh dấu ${list.length} tem`);
}
function openStudio(codes,draft,seq){
  if(draft){const ds=[].concat(draft),cs=ds.map(x=>x.code);
    PS={codes:cs,sel:new Set(cs),cur:0,view:seq?'all':'one',draft:ds[0],drafts:Object.fromEntries(ds.map(x=>[x.code,x])),seq,zoom:0}}
  else{
    const want=[...new Set(codes||[])],ok=want.filter(c=>printable(db.lots[c]));
    if(!want.length)return alert('Chọn ít nhất một tem còn trong kho');
    if(!ok.length)return alert('Chỉ in được tem còn trong kho (SL > 0) và chưa bị xóa');
    if(ok.length<want.length)toast(`Bỏ qua ${want.length-ok.length} tem không còn trong kho`);
    PS={codes:ok,sel:new Set(ok),cur:0,view:seq?'all':'one',draft:null,seq,zoom:0};
  }
  $('ps')?.remove();
  const d=document.createElement('dialog');d.id='ps';d.className=seq?'ps seq':'ps';d.innerHTML=psShell();document.body.append(d);
  d.onclose=()=>{PS=null;d.remove()};
  d.addEventListener('click',psClick);d.addEventListener('input',psInput);d.addEventListener('change',psChange);
  d.showModal();d.scrollTop=0;psSync();psRender();d.scrollTop=0;
}
const NUMF=[['w','Chiều rộng tem (mm)',20,210,1],['h','Chiều cao tem (mm)',15,297,1],['gap','Khoảng cách tem (mm)',0,20,.5],['pad','Lề trong tem (mm)',0,10,.5],['margin','Lề in / lề giấy (mm)',0,30,.5],['qr','Kích thước QR (mm)',8,150,.5],['fs','Kích thước chữ (mm)',1.2,8,.1],['copies','Số bản in mỗi mã',1,200,1]];
function psShell(){
  const dr=PS.draft;
  return `<div class="ps-w"><aside class="ps-ctl">
  <div class="ps-h"><h3>In tem QR</h3><button data-p="close" aria-label="Đóng">✕</button></div>
  ${dr?'<p class="ps-note">Bản xem trước <b>trước khi tạo lô</b>. <b>Mã trên tem là MÃ TẠM</b>, chưa lưu. Mã chính thức được cấp khi tạo lô.</p>':''}
  <section><h4><i>1</i> Chọn khổ tem</h4>
   <div class="g2"><label>Loại máy in<select data-k="mode"><option value="thermal">Máy in tem nhiệt</option><option value="a4">Máy in thường (xếp lưới trên A4)</option></select></label>
   <label>Khổ tem<select data-k="size">${Object.keys(SIZES).map(k=>`<option value="${k}">${k.replace('x',' × ')} mm</option>`).join('')}<option value="custom">Tùy chỉnh</option></select></label>
   <label>Cuộn tem nhiệt<select data-k="per"><option value="2">2 tem / hàng (rộng 103 mm)</option><option value="1">1 tem / hàng</option></select></label>
   <label data-only="a4">Giấy A4<select data-k="paper"><option value="portrait">Dọc</option><option value="landscape">Ngang</option></select></label></div></section>
  <section><h4><i>2</i> Chọn tem &amp; số lượng</h4>
   <div class="ps-sel"><button data-p="all">Chọn tất cả</button><button data-p="none">Bỏ chọn tất cả</button></div>
   <div id="ps-list" class="ps-list"></div>
   <label>Số bản in mỗi mã<input type="number" data-n="copies" min="1" max="200" step="1"></label>
   <small id="ps-copy" class="mute"></small></section>
  <section><h4><i>3</i> Tùy chỉnh</h4><div class="g2">
   ${NUMF.filter(f=>f[0]!=='copies').map(f=>`<label data-only="${f[0]==='gap'||f[0]==='margin'?'a4':''}">${f[1]}<input type="number" data-n="${f[0]}" min="${f[2]}" max="${f[3]}" step="${f[4]}"></label>`).join('')}
   <label>Độ đậm chữ<select data-k="fw"><option value="400">Thường</option><option value="600">Vừa</option><option value="700">Đậm</option><option value="800">Rất đậm</option></select></label></div>
   <div class="chk"><label><input type="checkbox" data-c="border"> Viền tem</label><label><input type="checkbox" data-c="qty"> Hiện số lượng</label><label><input type="checkbox" data-c="loc"> Hiện vị trí</label></div>
   <button data-p="auto" class="sm">Tự tính cỡ QR &amp; chữ theo khổ tem</button><small class="mute" id="ps-hint"></small></section>
  </aside><div class="ps-main">
   <div class="ps-bar"><div class="seg"><button data-p="v1">Từng tem</button><button data-p="vall">Trang in</button></div>
    <div class="seg" id="ps-nav"><button data-p="prev" aria-label="Tem trước">‹</button><span id="ps-pos"></span><button data-p="next" aria-label="Tem sau">›</button></div>
    <div class="seg"><button data-p="zm" aria-label="Thu nhỏ">−</button><span id="ps-zv"></span><button data-p="zp" aria-label="Phóng to">+</button><button data-p="zfit">Vừa khung</button></div>
    <label class="chk1"><input type="checkbox" id="ps-white"> Nền trắng</label></div>
   <div id="ps-warn" class="ps-warn" role="status"></div>
   <div id="ps-stage" class="stage"><div id="ps-view"></div></div>
   <div class="ps-ft"><span id="ps-sum"></span><span class="sp"></span>
    ${dr?'<button data-p="close">Quay lại chỉnh sửa</button><button class="go" data-p="create">Tạo lô &amp; in tem</button>':'<button data-p="close">Đóng</button><button data-p="edit">Chỉnh sửa thông tin</button><button class="go" data-p="print" id="ps-print">In</button>'}</div>
  </div></div>`;
}
// đưa giá trị cài đặt lên các ô điều khiển
function psSync(){
  const d=$('ps');if(!d)return;
  d.querySelectorAll('select[data-k]').forEach(s=>s.value=String(LB[s.dataset.k]));
  d.querySelectorAll('input[data-n]').forEach(i=>{if(document.activeElement!==i)i.value=LB[i.dataset.n]});
  d.querySelectorAll('input[data-c]').forEach(c=>c.checked=!!LB[c.dataset.c]);
  d.querySelectorAll('[data-only]').forEach(e=>{const a4=LB.mode==='a4';if(e.dataset.only==='a4'){e.style.display=a4?'':'none'}});
}
function psInput(e){
  const t=e.target;
  if(t.dataset.n){const f=NUMF.find(f=>f[0]===t.dataset.n),v=parseFloat(String(t.value).replace(',','.'));
    if(!isFinite(v))return;LB[f[0]]=Math.min(f[3],Math.max(f[2],v));
    if(f[0]==='w'||f[0]==='h'){LB.size='custom';psSync()}lbSave();psRender()}
  if(t.id==='ps-white')psRender(true);
}
function psChange(e){
  const t=e.target;
  if(t.dataset.k){
    LB[t.dataset.k]=['fw','per'].includes(t.dataset.k)?+t.value:t.value;
    if(t.dataset.k==='size'&&SIZES[t.value]){[LB.w,LB.h]=SIZES[t.value];lbAuto()}
  }else if(t.dataset.c){LB[t.dataset.c]=t.checked?1:0}
  else if(t.dataset.n){const f=NUMF.find(f=>f[0]===t.dataset.n);t.value=LB[f[0]]=lbNum(t.value,LB[f[0]],f[2],f[3])}
  else if(t.dataset.pc){t.checked?PS.sel.add(t.dataset.pc):PS.sel.delete(t.dataset.pc)}
  else return;
  lbSave();psSync();psRender();
}
function psClick(e){
  const row=e.target.closest('.pr');
  const b=e.target.closest('[data-p]');
  if(!b){if(row&&!e.target.closest('input')){PS.cur=+row.dataset.i;PS.view='one';psRender()}return}
  const p=b.dataset.p;
  if(p==='close')$('ps').close();
  else if(p==='all'){PS.codes.forEach(c=>PS.sel.add(c));psRender()}
  else if(p==='none'){PS.sel.clear();psRender()}
  else if(p==='auto'){lbAuto();lbSave();psSync();psRender()}
  else if(p==='v1'){PS.view='one';psRender()}
  else if(p==='vall'){PS.view='all';psRender()}
  else if(p==='prev'||p==='next'){PS.cur=(PS.cur+(p==='next'?1:-1)+PS.codes.length)%PS.codes.length;psRender()}
  else if(p==='zm'||p==='zp'){PS.zoom=Math.min(8,Math.max(.25,+(psZoom()*(p==='zp'?1.25:.8)).toFixed(3)));psRender(true)}
  else if(p==='zfit'){PS.zoom=0;psRender(true)}
  else if(p==='edit'){const c=PS.codes[PS.cur];if(c)openEdit(c)}
  else if(p==='print')psPrint();
  else if(p==='create')psCreate();
  else if(p==='rowedit')openEdit(b.dataset.c);
}
function psExpanded(){
  const O=psOpt();
  const n=Math.max(1,Math.round(O.copies)),out=[];
  PS.codes.forEach(c=>{if(PS.sel.has(c)){const x=psLot(c);if(x)for(let i=0;i<n;i++)out.push(x)}});return out;
}
function psZoom(){
  const O=psOpt();
  if(PS.zoom)return PS.zoom;
  const st=$('ps-stage'),g=lbGeom(O),w=(!g.a4?g.pw:PS.view==='all'?g.pw:O.per*O.w+(O.per-1)*RG)*MM,avail=Math.max(120,(st?.clientWidth||600)-44);
  return +Math.min(6,Math.max(.5,avail/w)).toFixed(3);
}
function psRender(zoomOnly){
  const O=psOpt();
  const d=$('ps');if(!d||!PS)return;
  const stage=$('ps-stage');stage.classList.toggle('white',$('ps-white').checked);
  const view=$('ps-view');
  if(!zoomOnly){
    // danh sách tem
    $('ps-list').innerHTML=PS.codes.map((c,i)=>{const x=psLot(c);if(!x)return '';
      return `<div class="pr${i===PS.cur?' cur':''}" data-i="${i}"><input type="checkbox" data-pc="${esc(c)}" ${PS.sel.has(c)?'checked':''} aria-label="Chọn tem ${esc(c)}"><div><b>${esc(x.name)}</b><small>${esc(c)} · ${nvlOf(x)?esc(nvlOf(x)):'<u>chưa có Mã NVL</u>'}</small></div>${PS.draft?'':`<button class="sm" data-p="rowedit" data-c="${esc(c)}">Sửa</button>`}</div>`}).join('');
    const list=psExpanded(),g=lbGeom(O),cur=psLot(PS.codes[PS.cur]);
    lbPageStyle(O);
    let html;
    if(PS.view==='one')html=cur?printHTML([cur],{...O,mode:'thermal'}):'';
    else{const cap=60;html=printHTML(list.slice(0,cap),O)+(list.length>cap?`<p class="mute">… còn ${list.length-cap} tem nữa (đủ khi in)</p>`:'')}
    view.innerHTML=html||'<p class="empty">Chưa chọn tem nào</p>';
    const bad=[...new Set(fitLabels(view))];
    // cảnh báo
    const w=[],left=O.w-1.3-2*O.pad-O.qr-1.2;
    if(bad.length)w.push(`Nội dung quá dài cho khổ tem (${bad.slice(0,3).join(', ')}${bad.length>3?'…':''}): hãy tăng khổ tem hoặc giảm cỡ QR/chữ.`);
    if(left<12)w.push('QR quá lớn so với khổ tem, phần chữ bên trái còn quá hẹp.');
    if(O.qr+1.3+2*O.pad+2.6>O.h)w.push('QR + mã chữ cao hơn tem, sẽ bị cắt. Giảm kích thước QR.');
    if(g.a4&&(O.w>g.uw||O.h>g.uh))w.push('Tem lớn hơn vùng in của trang A4.');
    const noN=PS.codes.filter(c=>PS.sel.has(c)&&psLot(c)&&!nvlOf(psLot(c))).length;
    if(noN)w.push(`${noN} tem được chọn chưa có Mã NVL (tem sẽ in dấu “—”). Bấm “Sửa” để bổ sung.`);
    if(O.copies>1)w.push(g.a4?`Mỗi tem sẽ in ${O.copies} bản giống hệt nhau (cùng một mã QR).`:`Mỗi mã sẽ in ${O.copies} hàng = ${O.copies*O.per} tem giống hệt nhau (cùng một mã QR).`);
    $('ps-warn').innerHTML=w.map(t=>`<div>⚠ ${esc(t)}</div>`).join('');
    $('ps-warn').style.display=w.length?'':'none';
    const n=list.length,pages=g.a4?Math.ceil(n/g.per):n,total=g.a4?n:n*O.per;
    $('ps-sum').textContent=n?`${PS.codes.filter(c=>PS.sel.has(c)).length} tem × ${Math.max(1,Math.round(O.copies))} bản = ${total} nhãn, ${pages} trang${g.a4?` (${g.cols}×${g.rows} tem/trang)`:''}`:'Chưa chọn tem nào';
    const pb=$('ps-print');if(pb){pb.disabled=!n||!!bad.length&&false;pb.textContent=`In ${total} tem`}
    $('ps-pos').textContent=PS.view==='one'?`Tem ${PS.cur+1}/${PS.codes.length}`:`${total} nhãn`;
    $('ps-nav').style.visibility=PS.view==='one'&&PS.codes.length>1?'visible':'hidden';
    d.querySelectorAll('[data-p=v1]').forEach(b=>b.classList.toggle('on',PS.view==='one'));d.querySelectorAll('[data-p=vall]').forEach(b=>b.classList.toggle('on',PS.view==='all'));
    $('ps-copy').textContent=`Mã QR giữ nguyên khi in lại, không tạo mã mới.`;
    $('ps-hint').textContent=O.mode==='thermal'?'Máy in tem nhiệt: chọn đúng khổ giấy trong hộp thoại in, tắt “Headers and footers”, đặt Margins = None, Scale = 100%.':'Máy in thường: đặt Scale = 100% (không chọn “Fit to page”).';
  }
  const root=view.querySelector('.lbroot'),z=psZoom();
  if(root){root.style.transform='none';const w=root.offsetWidth,h=root.offsetHeight;root.style.transformOrigin='0 0';root.style.transform=`scale(${z})`;view.style.width=Math.ceil(w*z)+'px';view.style.height=Math.ceil(h*z)+'px'}
  $('ps-zv').textContent=Math.round(z*100)+'%';
}
// Gọi khi dữ liệu thay đổi từ thiết bị khác
function psRefresh(){
  if(!PS||!$('ps'))return;
  if(!PS.draft){
    const keep=PS.codes.filter(c=>db.lots[c]&&!db.lots[c].deleted);
    if(keep.length!==PS.codes.length){const gone=PS.codes.length-keep.length;PS.codes=keep;if(!keep.length){$('ps').close();toast('Các tem đang xem đã bị xóa ở thiết bị khác');return}toast(`${gone} tem đã bị xóa ở thiết bị khác`)}
    PS.cur=Math.min(PS.cur,PS.codes.length-1);
  }
  psRender();
}
// In thật: dựng lại HTML in từ cùng hàm với xem trước, co chữ rồi mới gọi hộp thoại in
async function psPrint(){
  const O=psOpt();
  const list=psExpanded();if(!list.length)return;
  const box=$('print');box.innerHTML=printHTML(list,O);lbPageStyle(O);
  box.classList.add('measure');const bad=[...new Set(fitLabels(box))];box.classList.remove('measure');
  if(bad.length&&!confirm(`${bad.length} tem có nội dung quá dài, đã co chữ tối đa nhưng vẫn có thể bị cắt. Vẫn in?`))return;
  const codes=[...new Set(list.map(x=>x.code))];
  setTimeout(async()=>{
    // Bản cài Windows: in thẳng khổ 103 x 30 mm. Không có máy Zebra hoặc in lỗi thì mở hộp thoại in như cũ.
    if(window.ccdcPrint&&O.mode==='thermal'){
      const r=await window.ccdcPrint.label(lbGeom(O).pw,O.h).catch(e=>({ok:false,reason:e.message}));
      if(r?.ok){toast(`Đã gửi lệnh in tới ${r.name}`);return confirmPrinted(codes)}
      alert(`Không in thẳng được: ${r?.reason||'không rõ lý do'}. Đang mở hộp thoại in.`);
    }
    window.print();
    await confirmPrinted(codes);
  },150);
}
async function psCreate(){
  const d=$('ps');d?.close();
  await addLot();
}
// Xem trước từ form tạo mới (QR thật của mã sắp được cấp)
function previewNew(){
  const name=clean(val('name')),unit=clean(val('unit')),q=+val('qty');
  if(!name||!unit||!(q>0))return alert('Nhập tên, ĐVT và số lượng lớn hơn 0 để xem trước tem');
  const count=tagCount();if(!count)return alert('Số tem phải là số nguyên từ 1 đến 200');
  const codes=count>1?nextCodes(count):[newCode()];if(!codes)return alert('Không đủ số thứ tự mã trong ngày');
  const x={name,unit,qty:q,loc:clean(val('loc')),tmp:true},n=clean(val('nvl'));
  if(n)x.nvl=n;openStudio([],codes.map(code=>({...x,code})),count>1);
}
function previewSel(){sel?openStudio([sel]):alert('Hãy quét tem trước')}
function editSel(){sel?openEdit(sel):alert('Hãy quét tem trước')}
function delSel(){sel?openDelete(sel):alert('Hãy quét tem trước')}

// ---------- Hộp thoại chung ----------
function dlg(html){
  const d=document.createElement('dialog');d.className='dlg';d.innerHTML=html;
  d.onclose=()=>d.remove();document.body.append(d);d.showModal();return d;
}
const FIELD_LABEL={name:'Tên',unit:'ĐVT',nvl:'Mã NVL',loc:'Vị trí',dept:'Bộ phận'};
const diffText=(keys,from,to)=>keys.map(k=>`${FIELD_LABEL[k]}: ${from[k]||'(trống)'} → ${to[k]||'(trống)'}`).join('; ');

// ---------- SỬA ----------
function openEdit(code){
  const x=db.lots[code];
  if(!x||x.deleted)return alert('Tem không tồn tại hoặc đã bị xóa');
  if(!canEdit())return alert('Tài khoản chỉ có quyền xem');
  const get=l=>({name:l.name||'',unit:l.unit||'',nvl:nvlOf(l),loc:l.loc||'',dept:l.dept||''});
  const orig=get(x),famN=lots().filter(l=>l.code!==code&&l.name===orig.name&&l.unit===orig.unit).length;
  const inp=(k,label,extra='')=>`<label>${label}<input id="ed-${k}" value="${esc(orig[k])}" autocomplete="off" ${extra}></label>`;
  const d=dlg(`<h3>Sửa thông tin tem</h3><p class="mute">Mã QR: <b>${esc(code)}</b> (không thay đổi)</p>
   <div class="form">${inp('name','Tên CCDC','maxlength="150"')}${inp('nvl','Mã NVL (lưu dạng chữ, giữ số 0 đầu)','maxlength="60" inputmode="text"')}${inp('unit','ĐVT','maxlength="30"')}${inp('loc','Vị trí','maxlength="80"')}${inp('dept','Bộ phận','maxlength="80"')}</div>
   <p class="mute" id="ed-note">Đổi ĐVT sẽ làm nội dung ghi kèm trong QR (mã|SL|ĐVT) thay đổi khi in lại; mã tem vẫn giữ nguyên và vẫn quét được.</p>
   ${famN?`<label class="chk1"><input type="checkbox" id="ed-all"> Áp dụng Tên, ĐVT, Mã NVL đã đổi cho ${famN} tem khác cùng tên &amp; ĐVT</label>`:''}
   <menu><button value="">Hủy</button><button class="go" id="ed-ok">Lưu thay đổi</button></menu>`);
  d.querySelector('menu button[value=""]').onclick=()=>d.close();
  d.querySelector('#ed-ok').onclick=async()=>{
    if(!ready())return;
    const f={};Object.keys(orig).forEach(k=>f[k]=clean(d.querySelector('#ed-'+k).value));
    if(!f.name||!f.unit)return alert('Tên CCDC và ĐVT không được để trống');
    const ch=Object.keys(orig).filter(k=>f[k]!==orig[k]);
    if(!ch.length)return alert('Chưa có gì thay đổi');
    const cur=db.lots[code];
    if(!cur||cur.deleted){d.close();return alert('Tem vừa bị xóa ở thiết bị khác. Chưa lưu gì.')}
    const now=get(cur),clash=ch.filter(k=>now[k]!==orig[k]);
    if(clash.length){d.close();return alert(`Trường ${clash.map(k=>FIELD_LABEL[k]).join(', ')} vừa được sửa ở thiết bị khác. Thay đổi của bạn CHƯA được lưu, hãy mở lại để xem giá trị mới.`)}
    const keysAll=ch.filter(k=>['name','unit','nvl'].includes(k));
    const prop=d.querySelector('#ed-all')?.checked&&keysAll.length?lots().filter(l=>l.code!==code&&l.name===now.name&&l.unit===now.unit):[];
    if(prop.length&&!await ask(`Lưu thay đổi cho ${code} và ${prop.length} tem khác cùng tên & ĐVT?\n${diffText(keysAll,now,f)}`))return;
    const cur2=db.lots[code];if(!cur2)return;
    const apply=(l,keys)=>keys.forEach(k=>{if(f[k]==='')delete l[k];else l[k]=f[k]});
    const before=get(cur2);
    apply(cur2,ch);log('Sửa',code,0,cur2.qty,cur2.qty,'','',diffText(ch,before,f));
    prop.forEach(l=>{const b=get(l);apply(l,keysAll);log('Sửa',l.code,0,l.qty,l.qty,'','',diffText(keysAll,b,f)+` (áp dụng hàng loạt từ ${code})`)});
    if(!await save()){refresh();return}
    d.close();render();if(tab===1&&sel)pick(sel);refresh();toast('Đã lưu thay đổi');
    const reprint=[cur2,...prop].filter(printable).map(l=>l.code);
    if(reprint.length&&ch.some(k=>['name','unit','nvl'].includes(k))&&!$('ps')&&confirm(`Đã lưu. Tem in trước đây đã cũ. Xem trước và in lại ${reprint.length} tem?`))openStudio(reprint);
  };
  d.querySelector('#ed-name').focus();
}

// ---------- XÓA ----------
function delInfo(code){
  const x=db.lots[code],logs=db.log.filter(l=>l.code===code),tx=logs.filter(l=>!['Nhập','Tồn đầu kỳ','Sửa'].includes(l.type));
  const kinds={};tx.forEach(l=>kinds[l.type]=(kinds[l.type]||0)+1);
  return {x,logs,tx,kinds,used:x.out?x.out.left:0,kk:!!db.kk[code]&&db.dot?.s?.tt!=='duyet',kids:allLots().filter(l=>l.parent===code),
    ret:logs.filter(l=>l.type==='Trả').length,mov:logs.filter(l=>l.type==='Điều chuyển').length};
}
function openDelete(code){
  const x=db.lots[code];
  if(!x)return alert('Tem không tồn tại');
  if(x.deleted)return alert('Tem này đã được đánh dấu xóa');
  if(!canDelete())return alert('Chỉ tài khoản admin được xóa tem');
  const i=delInfo(code),block=[];
  if(i.used)block.push(`CCDC đang được bàn giao/sử dụng (còn ${fmtQty(i.used)} ${x.unit} chưa trả). Hãy nhận trả trước.`);
  if(i.kk)block.push('Tem đang có số đếm trong đợt kiểm kê. Hãy chốt hoặc hoàn tất kiểm kê trước.');
  const soft=i.tx.length>0||i.kids.length>0,line=(ok,t)=>`<li class="${ok?'okl':'wl'}">${ok?'✓':'⚠'} ${t}</li>`;
  const d=dlg(`<h3>Xóa CCDC / tem</h3>
   <div class="delbox"><div class="delq">${esc(code)}</div><div class="deln">${esc(x.name)}</div><small>Mã NVL: ${esc(nvlOf(x)||'—')} · Tồn: ${esc(fmtQty(x.qty))} ${esc(x.unit)}</small></div>
   <ul class="chk">${line(!i.used,i.used?`Đang sử dụng: CÒN ${fmtQty(i.used)} ${esc(x.unit)} chưa trả`:'Không có hàng đang bàn giao')}
   ${line(!i.tx.length,i.tx.length?`Có ${i.tx.length} giao dịch liên quan (${Object.entries(i.kinds).map(([k,v])=>esc(k)+' '+v).join(', ')})`:'Chưa phát sinh giao dịch xuất/tách/điều chuyển')}
   ${line(!i.ret&&!i.mov,`Lịch sử trả: ${i.ret}, điều chuyển: ${i.mov}`)}
   ${line(!i.kids.length,i.kids.length?`Có ${i.kids.length} tem con sinh ra từ tem này`:'Không có tem con')}
   ${line(!i.kk,i.kk?'Đang có số đếm kiểm kê':'Không có dữ liệu kiểm kê liên quan')}</ul>
   ${block.length?`<div class="blocked"><b>Không thể xóa lúc này:</b><br>${block.map(esc).join('<br>')}</div><menu><button value="">Đóng</button></menu>`:
   `<p class="${soft?'':'dangerp'}">${soft?'Tem đã có lịch sử nên <b>không xóa cứng</b>. Tem sẽ được <b>ngừng sử dụng và đánh dấu đã xóa</b>; lịch sử vẫn tra cứu được.':'Tem chưa có giao dịch nên sẽ được <b>xóa hẳn</b>. Mã QR này sẽ không bao giờ được cấp lại.'}</p>
   <label>Xác nhận lần cuối: gõ lại mã QR <b>${esc(code)}</b><input id="del-c" autocomplete="off" placeholder="${esc(code)}"></label>
   <menu><button value="">Hủy</button><button class="bad" id="del-ok" disabled>${soft?'Ngừng sử dụng &amp; đánh dấu xóa':'Xóa tem'}</button></menu>`}`);
  d.querySelector('menu button[value=""]').onclick=()=>d.close();
  const c=d.querySelector('#del-c'),ok=d.querySelector('#del-ok');
  if(c){c.oninput=()=>ok.disabled=c.value.trim().toUpperCase()!==code;c.focus()}
  if(ok)ok.onclick=async()=>{
    if(!ready())return;
    if(!canDelete())return alert('Chỉ tài khoản admin được xóa tem');
    const cur=db.lots[code];if(!cur||cur.deleted)return d.close();
    const j=delInfo(code);
    if(j.used||j.kk){d.close();return alert('Dữ liệu vừa thay đổi ở thiết bị khác, tem không còn đủ điều kiện xóa. Chưa xóa gì.')}
    const hard=!(j.tx.length||j.kids.length),q=cur.qty;
    log('Xóa',code,q,q,0,'','',hard?'Xóa hẳn (chưa có giao dịch)':'Ngừng sử dụng, giữ lịch sử');
    db.log[db.log.length-1].x={name:cur.name,model:cur.model||'',nvl:nvlOf(cur),unit:cur.unit};
    if(hard)delete db.lots[code];else{cur.qty=0;cur.deleted=true;cur.delAt=new Date().toISOString();cur.delBy=me}
    picked.delete(code);
    if(!await save()){refresh();return}
    d.close();if(sel===code)sel='';render();toast(hard?'Đã xóa tem':'Đã ngừng sử dụng tem');psRefresh();
  };
}
