/* Kho thành phẩm: dữ liệu riêng tại nút kho_tp, không đụng ccdc_shared */
(()=>{
let D={},R=null,view='dash',q='',pend=uid();
function uid(){return Date.now().toString(36)+Math.random().toString(36).slice(2,7)}
const $$=s=>[...box.querySelectorAll(s)],num=v=>Math.round((+v||0)*1000)/1000;
const key=(c,l)=>(c+'__'+l).toUpperCase().replace(/[.#$\[\]\/\s]+/g,'-');
const age=t=>Math.floor((Date.now()-t)/864e5);
const F=[['code','Mã TP *'],['name','Tên sản phẩm *'],['spec','Quy cách'],['w','Rộng'],['t','Dày'],['len','Dài'],['qty','Số lượng *','number'],['kg','Trọng lượng kg','number'],['lot','Số lô *'],['order','Mã đơn hàng'],['cus','Khách hàng'],['loc','Vị trí kho'],['nsx','Ngày sản xuất','date'],['price','Đơn giá','number']];
const st=document.createElement('style');
st.textContent=`#fg{position:fixed;inset:0;z-index:900;display:grid;grid-template-columns:220px 1fr;background:var(--bg);color:var(--ink)}#fg[hidden]{display:none}.toast{z-index:999!important}
#fg nav{background:var(--navy);padding:12px 8px;display:flex;flex-direction:column;gap:4px;overflow:auto}#fg nav b{color:#fff;padding:8px 10px}#fg nav button{background:none;border:0;color:#c9d4e8;text-align:left;justify-content:flex-start;display:flex;gap:10px;align-items:center;white-space:nowrap;flex:none}#fg nav button.on{background:var(--cu);color:#fff}
#fg main{overflow:auto;padding:0 16px 40px;min-width:0}#fg .top{position:sticky;top:0;z-index:2;background:var(--bg);display:flex;flex-wrap:wrap;gap:8px;align-items:center;padding:10px 0}#fg .top h2{margin:0 auto 0 0;font-size:20px}
#fg button{padding:8px 12px;border:1px solid var(--line);border-radius:8px;background:var(--card);color:var(--ink);cursor:pointer;transition:.15s}#fg button.on{background:var(--cu);border-color:var(--cu);color:#fff}#fg svg{width:18px;height:18px}
#fg .g,#fg .kpis{display:grid;grid-template-columns:repeat(auto-fill,minmax(160px,1fr));gap:10px;margin-bottom:12px}#fg .g,#fg .kpis>div,#fg .tb{background:var(--card);border:1px solid var(--line);border-radius:var(--r,14px);box-shadow:var(--sh)}#fg .g,#fg .kpis>div{padding:12px}#fg .kpis>div{color:var(--mute)}#fg .kpis b{display:block;font-size:26px;color:var(--ink)}
#fg input,#fg select{width:100%;box-sizing:border-box;padding:8px;background:var(--card);color:var(--ink);border:1px solid var(--line);border-radius:8px}#fg label{font-size:13px;color:var(--mute)}
#fg .tb{overflow:auto;max-height:70vh}#fg table{width:100%;border-collapse:collapse;white-space:nowrap}#fg td,#fg th{padding:9px 10px;border-bottom:1px solid var(--line);text-align:left}#fg th{position:sticky;top:0;background:var(--head)}#fg .old{color:var(--warn)}
#fg .anh{display:flex;flex-wrap:wrap;gap:10px}#fg .anh img{width:180px;height:135px;object-fit:cover;border-radius:8px;display:block;margin-bottom:4px}
@media(max-width:800px){#fg{grid-template-columns:minmax(0,1fr);grid-template-rows:auto minmax(0,1fr)}#fg nav{flex-direction:row;padding:6px}#fg nav b{display:none}#fg main{padding:0 10px 40px}#fg input,#fg select{font-size:16px}}`;
document.head.append(st);
const box=document.createElement('div');box.id='fg';box.hidden=true;document.body.append(box);
const lots=()=>Object.entries(D.lots||{}),logs=()=>Object.values(D.log||{}).sort((a,b)=>b.at-a.at);
const table=(h,rows)=>`<div class="tb"><table><tr>${h.map(x=>`<th>${x}</th>`).join('')}</tr>${rows.join('')||`<tr><td colspan="${h.length}">Chưa có dữ liệu</td></tr>`}</table></div>`;
const inp=(k,l,type='text')=>`<label>${l}<input data-k="${k}" type="${type}" ${k==='code'?'list="codes"':''} ${type==='number'?'min="0" step="any"':''}></label>`;
const line=()=>`<div class="g ln">${F.map(f=>inp(...f)).join('')}<label>QC<select data-k="qc"><option>Chờ QC</option><option>Đạt</option><option>Không đạt</option></select></label><label>Ảnh đính kèm<input type="file" class="ph" accept="image/*" multiple></label></div>`;
const match=v=>Object.values(v).join(' ').toLowerCase().includes(q.toLowerCase());
function stock(){const r=lots().filter(([,x])=>match(x)&&(!tf||day(x.at)>=tf)&&(!tt||day(x.at)<=tt));return `<p>Nhập từ <input type="date" id="tf" value="${tf}" style="width:auto"> đến <input type="date" id="tt" value="${tt}" style="width:auto">. ${r.filter(([,x])=>state(x)==='Bất thường').length} lô bất thường</p><p>Khổ tem <select id="size" style="width:auto">${['50x30','80x50','100x70'].map(v=>`<option ${v===size?'selected':''}>${v}</option>`).join('')}</select> <button data-a="bulk">In tem đã chọn</button></p>`+table(['Mã','Tên','Quy cách','Lô','SL','Kg','Ngày nhập','Vị trí','Khách','Đơn','QC','Trạng thái',''],r.map(([k,x])=>`<tr>${[x.code,x.name,x.spec,x.lot,x.qty,x.kg].map(v=>`<td>${esc(v)}</td>`).join('')}<td class="${x.qty&&age(x.at)>90?'old':''}">${new Date(x.at).toLocaleDateString('vi-VN')}${x.qty&&age(x.at)>90?' (tồn lâu)':''}</td>${[x.loc,x.cus,x.order,x.qc,state(x)].map(v=>`<td>${esc(v)}</td>`).join('')}<td><input type="checkbox" style="width:auto" data-s="${esc(k)}" ${sel.has(k)?'checked':''}> <button data-a="qr" data-id="${esc(k)}">Tem QR</button> <button data-a="ct" data-id="${esc(k)}">Truy xuất</button> <button data-a="qc" data-id="${esc(k)}">Duyệt QC</button> <button data-a="move" data-id="${esc(k)}">Chuyển vị trí</button></td></tr>`))}
function hist(){return table(['Thời gian','Phiếu','Loại','Mã','Lô','SL','Kg','Người giao/nhận','Người làm','Ghi chú',''],logs().filter(match).map(x=>`<tr>${[new Date(x.at).toLocaleString('vi-VN'),x.no,x.type,x.code,x.lot,x.qty,x.kg,x.party,x.by,x.note].map(v=>`<td>${esc(v)}</td>`).join('')}<td>${x.type==='Nhập'||x.type==='Xuất'?`<button data-a="slip" data-id="${esc(x.no)}">In phiếu</button>`:''}</td></tr>`))}
const opts=()=>lots().map(([k,x])=>`<option value="${esc(k)}">${esc(x.code+' | '+x.lot)} (sổ ${x.qty})</option>`).join('');
function stocktake(){return `<div class="g" id="kf"><label>Lô kiểm kê<select data-k="id">${opts()}</select></label>${inp('real','Số thực tế','number')}${inp('note','Lý do chênh lệch')}</div><button class="on" data-a="kk">Gửi duyệt</button>`+table(['Ngày','Mã','Lô','Tồn sổ','Thực tế','Chênh lệch','Lý do','Người kiểm','Trạng thái',''],Object.entries(D.kk||{}).sort((a,b)=>b[1].at-a[1].at).map(([id,x])=>`<tr>${[new Date(x.at).toLocaleDateString('vi-VN'),x.code,x.lot,x.book,x.real,num(x.real-x.book),x.note,x.by,x.status].map(v=>`<td>${esc(v)}</td>`).join('')}<td>${x.status==='Chờ duyệt'&&boss()?`<button data-a="ok" data-id="${id}">Duyệt</button> <button data-a="no" data-id="${id}">Từ chối</button>`:''}</td></tr>`))}
const day=t=>new Date(t).toLocaleDateString('sv-SE');
let from=day(Date.now()).slice(0,8)+'01',to=day(Date.now());
function rows(){const m={},at=c=>m[c]||(m[c]={code:c,dau:0,nhap:0,xuat:0,dc:0,cuoi:0});
 lots().forEach(([,x])=>at(x.code.toUpperCase()).cuoi+=x.qty);
 const L=logs(),sign=x=>x.type==='Xuất'?-x.qty:x.type==='Nhập'||x.type==='Điều chỉnh'?+x.qty:0;
 L.forEach(x=>{const r=at(x.code.toUpperCase()),d=day(x.at);if(d>to)r.cuoi-=sign(x);else if(d>=from){if(x.type==='Nhập')r.nhap+=x.qty;else if(x.type==='Xuất')r.xuat+=x.qty;else r.dc+=sign(x)}});
 return Object.values(m).map(r=>({...r,cuoi:num(r.cuoi),dau:num(r.cuoi-r.nhap+r.xuat-r.dc)}))}
function report(){return `<div class="g"><label>Từ ngày<input type="date" id="from" value="${from}"></label><label>Đến ngày<input type="date" id="to" value="${to}"></label><button data-a="xbc">Xuất Excel</button></div>`+table(['Mã','Tồn đầu','Nhập','Xuất','Điều chỉnh','Tồn cuối'],rows().map(r=>`<tr>${[r.code,r.dau,num(r.nhap),num(r.xuat),num(r.dc),r.cuoi].map(v=>`<td>${esc(v)}</td>`).join('')}</tr>`))}
function change(a,id){
 const x=D.lots[id];let v;
 if(a==='qc'){if(!boss())return alert('Chỉ quản trị viên được duyệt QC');v=prompt('Kết quả QC: nhập 1 = Đạt, 2 = Không đạt');v={1:'Đạt',2:'Không đạt'}[v]}
 else v=prompt('Vị trí kho mới cho cả lô',x.loc||'')?.trim();
 const f=a==='qc'?'qc':'loc';if(!v||v===x[f])return;
 commit(d=>{const l=d.lots[id];if(!l)return 'Không còn lô này';const note=(l[f]||'(trống)')+' → '+v;l[f]=v;entry(d,0,a==='qc'?'Duyệt QC':'Điều chuyển',l,0,0,{note})})
}
function propose(){const h=read(box.querySelector('#kf'));
 if(!h.id||h.real===''||!(+h.real>=0))return alert('Chọn lô và nhập số thực tế từ 0 trở lên');
 commit(d=>{const x=d.lots[h.id];if(!x)return 'Không còn lô này';d.kk=d.kk||{};d.kk[pend]={id:h.id,code:x.code,lot:x.lot,book:x.qty,real:num(h.real),note:h.note,by:openMode?who:me,at:Date.now(),status:'Chờ duyệt'};entry(d,0,'Đề nghị kiểm kê',x,0,0,h)})}
function decide(id,ok){if(!boss()||!confirm(ok?'Duyệt và điều chỉnh tồn?':'Từ chối phiếu này?'))return;
 commit(d=>{const k=d.kk?.[id];if(k?.status!=='Chờ duyệt')return 'Phiếu đã được xử lý';const x=d.lots[k.id];
  if(ok&&x?.qty!==k.book)return 'Tồn đã thay đổi sau khi kiểm. Hãy từ chối và kiểm lại';
  k.status=ok?'Đã duyệt':'Từ chối';k.approver=openMode?who:me;const diff=ok?num(k.real-k.book):0,kg=ok&&x.qty?num(x.kg*diff/x.qty):0;
  if(ok){x.qty=k.real;x.kg=num(x.kg+kg)}entry(d,0,ok?'Điều chỉnh':'Từ chối kiểm kê',x||k,diff,kg,{note:'Trước '+k.book+', thực tế '+k.real+'. '+k.note})})}
let cur='',tf='',tt='';
const state=x=>x.qty<0||x.kg<0||(x.qty===0&&x.kg)?'Bất thường':x.qty?'Còn hàng':'Đã xuất hết';
let P={},PR=null;
const imgRef=k=>firebase.database().ref('kho_tp_anh/'+k);
function watch(k){PR?.off();P={};PR=imgRef(k);PR.on('value',s=>{P=s.val()||{};if(view==='ct')draw()},e=>alert('Không đọc được ảnh: '+e.message))}
async function shrink(file){const b=await createImageBitmap(file,{imageOrientation:'from-image'}),r=Math.min(1,1280/Math.max(b.width,b.height)),c=document.createElement('canvas');c.width=b.width*r;c.height=b.height*r;c.getContext('2d').drawImage(b,0,0,c.width,c.height);const d=c.toDataURL('image/jpeg',.7);if(d.length>600000)throw Error('ảnh quá lớn');return d}
async function upload(k,files){if(!files.length)return;if(!online)return alert('Mất kết nối, ảnh chưa được lưu');
 for(const f of files)try{await imgRef(k).push({data:await shrink(f),at:Date.now(),by:openMode?who:me})}catch(e){alert('Chưa lưu được ảnh '+f.name+': '+e.message+'. Thêm lại ở màn Truy xuất lô.')}}
const gallery=()=>`<h3>Ảnh đính kèm</h3><p><input type="file" id="them" accept="image/*" multiple style="width:auto"></p><div class="anh">${Object.entries(P).filter(([,x])=>x.data).map(([id,x])=>`<div><img src="${esc(x.data)}" alt="Ảnh lô" data-a="zoom"><button data-a="del" data-id="${esc(id)}">Xóa ảnh</button></div>`).join('')||'Chưa có ảnh'}</div>`;
function detail(){const x=D.lots?.[cur];if(!x)return '<p>Đang tải hoặc không tìm thấy lô này</p>';
 const info=[...F.map(f=>[head(f),x[f[0]]]),['Ngày nhập kho',new Date(x.at).toLocaleDateString('vi-VN')],['QC',x.qc],['Trạng thái tồn',state(x)]];
 return gallery()+`<div class="g">${info.map(([l,v])=>`<div>${l}<br><b>${esc(v||'Chưa ghi')}</b></div>`).join('')}</div><h3>Dòng thời gian</h3>${table(['Thời gian','Việc','Phiếu','SL','Kg','Giao/nhận','Người làm','Ghi chú'],logs().filter(l=>key(l.code,l.lot)===cur).reverse().map(l=>`<tr>${[new Date(l.at).toLocaleString('vi-VN'),l.type,l.no,l.qty,l.kg,l.party,l.by,l.note].map(v=>`<td>${esc(v)}</td>`).join('')}</tr>`))}`}
function draw(){
 const all=lots().map(x=>x[1]).filter(x=>x.qty>0);
 const body=view==='ct'?detail():view==='dm'?catalog():view==='dash'?dash():view==='kk'?stocktake():view==='bc'?report():view==='nhap'?`<datalist id="codes">${Object.values(D.dm||{}).map(x=>`<option value="${esc(x.code)}">${esc(x.name)}</option>`).join('')}</datalist><div id="ls">${line()}</div><div class="g">${inp('party','Người giao')}${inp('note','Ghi chú')}</div><p id="sum"></p><button data-a="add">Thêm sản phẩm</button> <button class="on" data-a="in">Xác nhận nhập</button>`
 :view==='xuat'?`<div class="g"><label>Lọc theo mã, khách, đơn<input id="lf"></label><label>Lô xuất (chỉ lô QC Đạt)<select data-k="id">${lots().filter(([,x])=>x.qty>0&&x.qc==='Đạt').map(([k,x])=>`<option value="${esc(k)}">${esc([x.code,x.lot,x.cus,x.order].join(' | '))} (tồn ${x.qty})</option>`).join('')}</select></label>${inp('qty','Số lượng xuất','number')}${inp('party','Người nhận')}${inp('note','Chứng từ / ghi chú')}</div><button class="on" data-a="out">Xác nhận xuất</button>`
 :`<div class="g"><label>Tìm mã, lô, khách, đơn<input id="q" value="${esc(q)}"></label><p>${new Set(all.map(x=>x.code)).size} mã, SL ${num(all.reduce((s,x)=>s+x.qty,0))}, ${num(all.reduce((s,x)=>s+x.kg,0))} kg</p><button data-a="xls">Xuất Excel</button></div><div id="res">${view==='ton'?stock():hist()}</div>`;
 const tabs=[['dash','Tổng quan','layout-dashboard'],['dm','Danh mục','book-open'],['ton','Tồn kho','boxes'],['nhap','Nhập kho','package-plus'],['xuat','Xuất kho','package-minus'],['ls','Lịch sử','history'],['kk','Kiểm kê','clipboard-check'],['bc','Nhập xuất tồn','chart-column']];
 box.innerHTML=`<nav><b>Kho thành phẩm</b>${tabs.map(([v,l,i])=>`<button class="${view===v?'on':''}" data-a="v" data-id="${v}"><i data-lucide="${i}"></i>${l}</button>`).join('')}</nav><main><div class="top"><h2>${tabs.find(t=>t[0]===view)?.[1]||'Truy xuất lô'}</h2>${openMode?`<button data-a="who">Người làm: ${esc(who||'chưa ghi')}</button>`:''}<button data-a="tv">TV Mode</button><button data-a="bk">Sao lưu</button><label>Phục hồi <input type="file" id="bkf" accept=".json" style="width:190px"></label><button data-a="close">Đóng</button></div>${body}</main>`;
 globalThis.lucide?.createIcons();
}
const boss=()=>openMode||role==='admin';
let who='';try{who=localStorage.getItem('fg_who')||''}catch(e){}
function askName(){const v=prompt('Họ tên người đang thao tác',who)?.trim();if(v){who=v;try{localStorage.setItem('fg_who',v)}catch(e){}draw()}}
function download(){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(D)],{type:'application/json'}));a.download='sao-luu-kho-tp-'+new Date().toISOString().replace(/[:.]/g,'-')+'.json';a.click()}
async function restore(file){
 try{const b=JSON.parse(await file.text());if(!b.lots||!b.log)return alert('Đây không phải file sao lưu kho thành phẩm');
  if(prompt('Dữ liệu kho hiện tại sẽ bị thay bằng file này. Gõ PHUCHOI để tiếp tục')!=='PHUCHOI')return;
  download();commit(d=>{const ver=d.ver;Object.keys(d).forEach(k=>delete d[k]);Object.assign(d,b,{ver})},'ton')
 }catch(e){alert('Không đọc được file: '+e.message)}}
async function commit(change,next='ton'){
 if(!online||mustUpdate)return alert('Chưa kết nối máy chủ, phiếu chưa được lưu');
 if(!boss()&&role!=='staff')return alert('Tài khoản chỉ có quyền xem');
 if(openMode&&!who){askName();if(!who)return}
 let err='';
 try{const res=await R.transaction(cur=>{const d=cur||{ver:0};d.lots=d.lots||{};d.log=d.log||{};err='';
  if(d.log[pend+'-0']){err='Phiếu này đã được ghi';return}
  err=change(d)||'';if(err)return;d.ver=(d.ver||0)+1;return d},undefined,false);
  if(!res.committed)return alert(err||'Chưa lưu được, hãy thử lại');
  pend=uid();toast('Đã lưu phiếu');view=next;draw();return true;
 }catch(e){alert('Lỗi lưu: '+e.message)}
}
const read=el=>Object.fromEntries([...el.querySelectorAll('[data-k]')].map(i=>[i.dataset.k,i.value.trim()]));
const entry=(d,i,type,x,qty,kg,h)=>d.log[pend+'-'+i]={at:Date.now(),no:(({'Nhập':'PNTP-','Xuất':'PXTP-'}[type]||'PDC-'))+pend.toUpperCase(),type,code:x.code,lot:x.lot,qty,kg,party:h.party||'',note:h.note||'',by:openMode?who:me};
function receive(){
 const rows=$$('.ln').map(read),h=read(box.querySelector('#ls+.g'));
 if(rows.some(r=>!r.code||!r.name||!r.lot||!(+r.qty>0)||+r.kg<0))return alert('Mỗi dòng cần mã, tên, số lô và số lượng lớn hơn 0');
 const ph=$$('.ln').map((l,i)=>[key(rows[i].code,rows[i].lot),[...l.querySelector('.ph').files]]);
 commit(d=>addRows(d,rows,h)).then(async ok=>{if(ok)for(const[k,f]of ph)await upload(k,f)})
}
function addRows(d,rows,h){d.dm=d.dm||{};
 for(const[i,r]of rows.entries()){const k=key(r.code,r.lot),o=d.lots[k],qty=num(r.qty),kg=num(r.kg);
  if(o&&['name','spec','order','cus','qc','nsx','price'].some(f=>(r[f]||'')!==(o[f]||'')))return 'Lô '+r.lot+' đã có với thông tin khác. Dùng số lô khác hoặc nhập đúng như lô cũ';
  d.lots[k]={...r,qty:num((o?.qty||0)+qty),kg:num((o?.kg||0)+kg),at:o?.qty?o.at:Date.now()};entry(d,i,'Nhập',r,qty,kg,h);
  d.dm[key(r.code,'')]||=pick(r)}
}
const DF=F.slice(0,6),pick=r=>Object.fromEntries(DF.map(([k])=>[k,r[k]||'']));
function catalog(){return `<div class="g" id="cf">${DF.map(f=>inp(...f)).join('')}</div><p><button class="on" data-a="save">Lưu mã</button> <button data-a="tpl">Tải file mẫu</button> Nhập danh mục hoặc phiếu nhập từ Excel: <input type="file" id="file" accept=".xlsx,.xls,.csv" style="width:auto"></p>`+table([...DF.map(f=>f[1].replace(' *','')),''],Object.entries(D.dm||{}).map(([k,x])=>`<tr>${DF.map(([f])=>`<td>${esc(x[f])}</td>`).join('')}<td><button data-a="edit" data-id="${esc(k)}">Sửa</button></td></tr>`))}
function save(){const r=read(box.querySelector('#cf'));if(!r.code||!r.name)return alert('Cần mã và tên');
 commit(d=>{d.dm=d.dm||{};d.dm[key(r.code,'')]=r},'dm')}
const head=f=>f[1].replace(' *','');
function template(){const w=XLSX.utils.book_new();XLSX.utils.book_append_sheet(w,XLSX.utils.aoa_to_sheet([[...F.map(head),'QC']]),'Mau');XLSX.writeFile(w,'mau-kho-thanh-pham.xlsx')}
async function importFile(file){
 try{const wb=XLSX.read(await file.arrayBuffer()),raw=XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]],{defval:''});importRows(raw)}catch(e){alert('Không đọc được file: '+e.message)}}
function importRows(raw){
 const rows=raw.map(x=>({...Object.fromEntries(F.map(f=>[f[0],String(x[head(f)]??'').trim()])),qc:['Đạt','Không đạt'].includes(x.QC)?x.QC:'Chờ QC'}));
 if(!rows.length)return alert('File không có dòng dữ liệu');
 rows.forEach(r=>{if(/^\d{5}(\.\d+)?$/.test(r.nsx))r.nsx=new Date((Math.floor(r.nsx)-25569)*864e5).toISOString().slice(0,10)});
 const stockIn=rows.some(r=>r.qty||r.lot);
 const bad=rows.map((r,i)=>!r.code||!r.name||(stockIn&&(!r.lot||!(+r.qty>0)||!(+r.kg>=0)))?i+2:0).filter(Boolean);
 if(bad.length)return alert('Chưa nhập gì. Dòng lỗi trong file: '+bad.slice(0,20).join(', '));
 let h=0;for(const c of JSON.stringify(rows))h=(h*31+c.charCodeAt(0))|0;
 if(!confirm(stockIn?`Nhập kho ${rows.length} dòng, tổng SL ${num(rows.reduce((a,r)=>a+ +r.qty,0))}?`:`Cập nhật ${rows.length} mã vào danh mục?`))return;
 commit(d=>{if(!stockIn){d.dm=d.dm||{};rows.forEach(r=>d.dm[key(r.code,'')]=pick(r));return}
  d.imp=d.imp||{};if(d.imp['f'+h])return 'File này đã được nhập trước đó';d.imp['f'+h]=Date.now();return addRows(d,rows,{note:'Nhập từ Excel'})},stockIn?'ton':'dm')}
function issue(){
 const h=read(box),qty=num(h.qty);
 if(!h.id||!(qty>0)||!h.party)return alert('Chọn lô, nhập số lượng và người nhận');
 commit(d=>{const x=d.lots[h.id];if(!x||x.qc!=='Đạt')return 'Lô không còn hợp lệ';if(qty>x.qty)return 'Vượt tồn: chỉ còn '+x.qty;
  const kg=qty===x.qty?x.kg:num(x.kg*qty/x.qty);x.qty=num(x.qty-qty);x.kg=num(x.kg-kg);entry(d,0,'Xuất',x,qty,kg,h)})
}
const sel=new Set();let size='80x50';
function printDoc(css,html){const w=open('');if(!w)return alert('Hãy cho phép cửa sổ bật lên để in');w.document.write(`<meta charset="utf-8"><style>body{font-family:sans-serif;margin:0}${css}</style>${html}`);w.document.close();setTimeout(()=>w.print(),400)}
function labels(keys){const[W,H]=size.split('x').map(Number);if(!keys.length)return alert('Chưa chọn lô nào');
 printDoc(`@page{size:${W}mm ${H}mm;margin:0}.tem{width:${W}mm;height:${H}mm;box-sizing:border-box;padding:2mm;display:flex;gap:2mm;overflow:hidden;page-break-after:always;font-size:${H/6.5}px;line-height:1.3}img{width:${H*.6}mm;height:${H*.6}mm}`,keys.filter(k=>D.lots[k]).map(k=>{const x=D.lots[k],c=qrcode(0,'M');c.addData(location.href.split('#')[0]+'#tp='+encodeURIComponent(k));c.make();
 return `<div class="tem"><img src="${c.createDataURL(6)}"><div><b>${esc(x.code)}</b><br>${esc(x.name)}<br>${[['Quy cách',x.spec],['Lô',x.lot],['SL',x.qty],['Kg',x.kg],['Đơn',x.order],['Khách',x.cus],['QC',x.qc]].map(a=>a[0]+': '+esc(a[1])).join('<br>')}</div></div>`}).join(''))}
function slip(no){const r=logs().filter(x=>x.no===no),h=r[0],out=h.type==='Xuất';
 printDoc('body{padding:12mm}table{width:100%;border-collapse:collapse}td,th{border:1px solid #000;padding:6px}.ky{display:flex;justify-content:space-around;margin-top:30px;height:90px}',`<h2>PHIẾU ${out?'XUẤT':'NHẬP'} KHO THÀNH PHẨM</h2><p>Số: ${esc(no)}<br>Ngày: ${new Date(h.at).toLocaleString('vi-VN')}<br>Người ${out?'nhận':'giao'}: ${esc(h.party)}<br>Ghi chú: ${esc(h.note)}</p><table><tr><th>Mã</th><th>Số lô</th><th>Số lượng</th><th>Kg</th></tr>${r.map(x=>`<tr><td>${esc(x.code)}</td><td>${esc(x.lot)}</td><td>${x.qty}</td><td>${x.kg}</td></tr>`).join('')}<tr><th colspan="2">Tổng</th><th>${num(r.reduce((a,x)=>a+x.qty,0))}</th><th>${num(r.reduce((a,x)=>a+x.kg,0))}</th></tr></table><div class="ky"><b>Người lập</b><b>Người ${out?'nhận':'giao'}</b><b>Thủ kho</b></div>`)}
function dash(){const a=lots().map(x=>x[1]).filter(x=>x.qty>0),L=logs(),today=day(Date.now());
 const vouchers=t=>new Set(L.filter(x=>x.type===t&&day(x.at)===today).map(x=>x.no)).size;
 const k=[['Mã thành phẩm',new Set(a.map(x=>x.code.toUpperCase())).size],['Tổng số lượng',num(a.reduce((s,x)=>s+x.qty,0))],['Tổng kg',num(a.reduce((s,x)=>s+x.kg,0))],['Phiếu nhập hôm nay',vouchers('Nhập')],['Phiếu xuất hôm nay',vouchers('Xuất')],['Giá trị tồn (đ)',a.reduce((s,x)=>s+x.qty*(+x.price||0),0).toLocaleString('vi-VN')],['Lô chờ QC',a.filter(x=>x.qc==='Chờ QC').length],['Lô tồn trên 90 ngày',a.filter(x=>age(x.at)>90).length]];
 const days=[...Array(14)].map((_,i)=>{const d=day(Date.now()-(13-i)*864e5),sum=t=>num(L.filter(x=>x.type===t&&day(x.at)===d).reduce((s,x)=>s+x.qty,0));return[d,sum('Nhập'),sum('Xuất')]});
 const by={};a.forEach(x=>by[x.code]=num((by[x.code]||0)+x.qty));const top=Object.entries(by).sort((x,y)=>y[1]-x[1]).slice(0,8);
 const bar=(v,max,c)=>`<div style="background:${c};height:10px;min-width:${v?2:0}px;width:${v/(max||1)*220}px"></div>`,m=Math.max(...days.flatMap(d=>[d[1],d[2]])),tm=top[0]?.[1];
 return `<div class="kpis">${k.map(([l,v])=>`<div>${l}<b>${v}</b></div>`).join('')}</div><h3>Nhập (xanh) và xuất (cam), 14 ngày</h3>${table(['Ngày','Nhập','Xuất','Biểu đồ'],days.map(([d,n,x])=>`<tr><td>${d}</td><td>${n}</td><td>${x}</td><td>${bar(n,m,'#2563b8')}${bar(x,m,'#d97706')}</td></tr>`))}<h3>Cơ cấu tồn (8 mã nhiều nhất)</h3>${table(['Mã','SL',''],top.map(([c,v])=>`<tr><td>${esc(c)}</td><td>${v}</td><td>${bar(v,tm,'#2563b8')}</td></tr>`))}`}
function excel(){const wb=XLSX.utils.book_new();[['Ton kho',lots().map(x=>x[1])],['Lich su',logs()]].forEach(([n,r])=>XLSX.utils.book_append_sheet(wb,XLSX.utils.json_to_sheet(r.map(x=>({...x,at:new Date(x.at).toLocaleString('vi-VN')}))),n));XLSX.writeFile(wb,'kho-thanh-pham.xlsx')}
box.onclick=e=>{const b=e.target.closest('[data-a]');if(!b)return;const{a,id}=b.dataset;
 if(a==='close')box.hidden=true;else if(a==='zoom')b.requestFullscreen?.();else if(a==='del'){if(confirm('Xóa ảnh này?'))imgRef(cur).child(id).remove().catch(x=>alert(x.message))}else if(a==='who')askName();else if(a==='bk')download();else if(a==='tv'){view='dash';draw();box.requestFullscreen?.()}else if(a==='v'){view=id;pend=uid();draw()}else if(a==='add')box.querySelector('#ls').insertAdjacentHTML('beforeend',line());
 else if(a==='in')receive();else if(a==='ct'){cur=id;view='ct';watch(id);draw()}else if(a==='save')save();else if(a==='tpl')template();else if(a==='edit'){const x=D.dm[id];$$('#cf [data-k]').forEach(i=>i.value=x[i.dataset.k]||'')}else if(a==='qc'||a==='move')change(a,id);else if(a==='kk')propose();else if(a==='ok'||a==='no')decide(id,a==='ok');else if(a==='xbc'){const w=XLSX.utils.book_new();XLSX.utils.book_append_sheet(w,XLSX.utils.json_to_sheet(rows()),'NXT');XLSX.writeFile(w,'nhap-xuat-ton_'+from+'_'+to+'.xlsx')}else if(a==='out')issue();else if(a==='qr')labels([id]);else if(a==='bulk')labels([...sel]);else if(a==='slip')slip(id);else if(a==='xls')excel()};
box.onchange=e=>{const t=e.target;if(t.id==='them'){upload(cur,[...t.files]);return}if(t.id==='tf'||t.id==='tt'){if(t.id==='tf')tf=t.value;else tt=t.value;draw();return}if(t.id==='bkf'){if(t.files[0])restore(t.files[0]);return}if(t.id==='file'){if(t.files[0])importFile(t.files[0]);return}
 if(view==='nhap'&&t.dataset.k==='code'){const x=D.dm?.[key(t.value,'')];if(x)t.closest('.ln').querySelectorAll('[data-k]').forEach(i=>{if(i!==t&&x[i.dataset.k])i.value=x[i.dataset.k]});return}if(t.dataset.s){t.checked?sel.add(t.dataset.s):sel.delete(t.dataset.s);return}if(t.id==='size'){size=t.value;return}if(e.target.id==='from'||e.target.id==='to'){if(e.target.id==='from')from=e.target.value;else to=e.target.value;draw()}};
box.oninput=e=>{if(e.target.id==='lf'){const v=e.target.value.toLowerCase(),sl=box.querySelector('[data-k=id]');sl.innerHTML=lots().filter(([,x])=>x.qty>0&&x.qc==='Đạt'&&[x.code,x.lot,x.cus,x.order].join(' ').toLowerCase().includes(v)).map(([k,x])=>`<option value="${esc(k)}">${esc([x.code,x.lot,x.cus,x.order].join(' | '))} (tồn ${x.qty})</option>`).join('');return}
 if(e.target.id==='q'){q=e.target.value;box.querySelector('#res').innerHTML=view==='ton'?stock():hist()}
 else if(view==='nhap'&&e.target.closest('#ls')){const r=$$('.ln').map(read);box.querySelector('#sum').textContent=`Tổng SL ${num(r.reduce((s,x)=>s+ +x.qty,0))}, tổng ${num(r.reduce((s,x)=>s+ +x.kg,0))} kg`}};
function open_(){
 if(!ref||!role)return alert('Hãy đăng nhập trước');
 box.hidden=false;draw();
 if(!R){R=firebase.database().ref('kho_tp');R.on('value',s=>{D=s.val()||{};if(['dash','ton','ls','bc','ct'].includes(view))draw()},e=>{R=null;alert('Không đọc được kho thành phẩm: '+e.message)})}
}
!openMode&&firebase.apps.length&&firebase.auth().onAuthStateChanged(u=>{if(!u){R?.off();R=null;D={};box.hidden=true}});
const fab=document.createElement('button');fab.innerHTML='<i data-lucide="warehouse"></i><span>Kho thành phẩm</span>';fab.onclick=()=>{document.body.classList.remove('open');open_()};
const mount=()=>{const n=document.getElementById('nav');if(n&&n.children.length&&!n.contains(fab))n.append(fab),globalThis.lucide?.createIcons()};
new MutationObserver(mount).observe(document.getElementById('nav'),{childList:true});mount();
if(typeof module==='object')module.exports={importRows};
const m=location.hash.match(/^#tp=(.+)/);if(m){cur=decodeURIComponent(m[1]);view='ct';const t=setInterval(()=>{if(ref&&role){clearInterval(t);watch(cur);open_()}},800)}
})();
