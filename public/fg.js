/* Kho thành phẩm: dữ liệu riêng tại nút kho_tp, không đụng ccdc_shared */
(()=>{
let D={},R=null,view='dash',q='',pend=uid();
function uid(){return Date.now().toString(36)+Math.random().toString(36).slice(2,7)}
const $$=s=>[...box.querySelectorAll(s)],num=v=>Math.round((+v||0)*1000)/1000;
const key=(c,l)=>(c+'__'+l).toUpperCase().replace(/[.#$\[\]\/\s]+/g,'-');
const age=t=>Math.floor((Date.now()-t)/864e5);
const F=[['code','Mã TP *'],['name','Tên sản phẩm *'],['spec','Quy cách'],['w','Rộng'],['t','Dày'],['len','Dài'],['qty','Số lượng *','number'],['kg','Trọng lượng kg','number'],['lot','Số lô *'],['order','Mã đơn hàng'],['cus','Khách hàng'],['loc','Vị trí kho'],['nsx','Ngày sản xuất','date'],['price','Đơn giá','number']];
const st=document.createElement('style');
st.textContent=`#fg{position:fixed;inset:0;z-index:900;display:grid;grid-template-columns:232px minmax(0,1fr);grid-template-rows:minmax(0,1fr);background:var(--bg);color:var(--ink);font-size:14px}#fg[hidden],#fg [hidden]{display:none!important}.toast{z-index:999!important}
#fg nav{background:var(--navy);padding:14px 10px;display:flex;flex-direction:column;gap:2px;overflow:auto}#fg nav>b{color:#fff;font-size:16px;padding:4px 10px 10px}#fg nav h4{margin:14px 10px 4px;font-size:11px;letter-spacing:.06em;text-transform:uppercase;color:#8592ad}
#fg button{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:38px;padding:7px 14px;border:1px solid var(--line);border-radius:9px;background:var(--card);color:var(--ink);cursor:pointer}#fg button:hover{border-color:var(--cu)}#fg button.on{background:var(--cu);border-color:var(--cu);color:#fff}
#fg nav button{border:0;background:none;color:#c7d0e3;justify-content:flex-start;flex:none}#fg nav button.on{background:var(--cu);color:#fff}#fg nav button.back{border:1px solid #ffffff40;color:#fff;margin-bottom:4px}#fg svg{width:18px;height:18px;flex:none}
#fg main{overflow:auto;padding:0 24px 40px;min-width:0}#fg main>*{max-width:1400px}#fg .top{position:sticky;top:0;z-index:3;display:flex;gap:10px;align-items:center;padding:12px 0;background:var(--bg);border-bottom:1px solid var(--line);margin-bottom:16px}#fg .top h2{margin:0 auto 0 0;font-size:20px}
#fg .more{position:relative}#fg summary{cursor:pointer;padding:8px 12px;border:1px solid var(--line);border-radius:9px;background:var(--card)}#fg .more>div{position:absolute;right:0;top:46px;width:240px;display:grid;gap:8px;padding:12px;background:var(--card);border:1px solid var(--line);border-radius:12px;box-shadow:0 12px 32px #0003}
#fg h3{font-size:15px;margin:22px 0 10px}#fg .g,#fg .kpis{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(190px,100%),1fr));gap:12px;margin-bottom:14px;align-items:end}#fg .g,#fg .kpis>div,#fg .tb{background:var(--card);border:1px solid var(--line);border-radius:12px;box-shadow:var(--sh)}#fg .g{padding:16px}#fg .kpis{grid-template-columns:repeat(4,minmax(0,1fr))}#fg .kpis>div{padding:14px 16px;color:var(--mute);border-top:3px solid var(--cu)}#fg .kpis b{display:block;font-size:26px;color:var(--ink);overflow-wrap:anywhere}
#fg input,#fg select{width:100%;box-sizing:border-box;min-height:38px;padding:7px 10px;background:var(--card);color:var(--ink);border:1px solid var(--line);border-radius:9px}#fg input[type=checkbox]{width:18px;min-height:0}#fg label{font-size:13px;color:var(--mute)}
#fg .tools{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:10px}#fg .flt{margin:10px 0}#fg .flt>summary{display:inline-block;margin-bottom:8px}#fg .mute{color:var(--mute);font-size:13px}#fg .tag{display:inline-block;padding:2px 9px;border-radius:99px;border:1px solid currentColor;font-size:12px;margin:1px;color:var(--mute)}#fg .tag.ok{color:var(--ok)}#fg .tag.no,#fg .old{color:var(--warn)}
#fg .tb{overflow:auto;max-height:70vh;margin-bottom:14px}#fg table{width:100%;border-collapse:collapse}#fg td,#fg th{padding:10px 12px;border-bottom:1px solid var(--line);text-align:left;vertical-align:middle}#fg th{position:sticky;top:0;background:var(--card);color:var(--mute);font-weight:600;white-space:nowrap}
#fg .anh{display:flex;flex-wrap:wrap;gap:10px}#fg .anh img{width:180px;height:135px;object-fit:cover;border-radius:8px;display:block;margin-bottom:4px}#fg .bar{display:none}
@media(max-width:1100px){#fg .kpis{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(max-width:800px){#fg{grid-template-columns:minmax(0,1fr)}#fg nav{display:none;position:fixed;inset:auto 0 62px;max-height:70vh;z-index:6;border-radius:18px 18px 0 0;box-shadow:0 0 0 100vmax #0008}#fg.menu nav{display:flex}
#fg main{padding:0 12px 90px}#fg input,#fg select{font-size:16px}#fg button{min-height:42px}#fg .top h2{font-size:17px}#fg .kpis{gap:8px}#fg .kpis b{font-size:21px}#fg .g{grid-template-columns:minmax(0,1fr) minmax(0,1fr);padding:12px}#fg .tools>*{flex:1 1 140px}
#fg .bar{display:grid;grid-template-columns:repeat(5,1fr);position:fixed;inset:auto 0 0;z-index:7;background:var(--card);border-top:1px solid var(--line);padding:4px 2px calc(4px + env(safe-area-inset-bottom))}#fg .bar button{flex-direction:column;gap:2px;border:0;padding:4px 0;font-size:11px;background:none;color:var(--mute)}#fg .bar button.on{color:var(--cu)}
#fg .tb{max-height:none;background:none;border:0;box-shadow:none}#fg .tb table,#fg .tb tbody,#fg .tb tr,#fg .tb td{display:block}#fg .tb tr{background:var(--card);border:1px solid var(--line);border-radius:12px;margin-bottom:8px;padding:6px 0}#fg .tb tr:first-child{display:none}#fg .tb td{display:flex;justify-content:space-between;gap:12px;border:0;padding:4px 12px;text-align:right;overflow-wrap:anywhere}#fg .tb td::before{content:attr(data-l);color:var(--mute);text-align:left;flex:none}#fg .tb td:empty{display:none}}
#fg{--navy:#101B33;--cu:#2563EB}#fg.mini{grid-template-columns:64px minmax(0,1fr)}#fg.mini nav{padding:14px 8px}#fg.mini nav h4,#fg.mini nav>b{display:none}#fg.mini nav button{font-size:0;justify-content:center;padding:8px}
#fg nav button{text-align:left;line-height:1.3;transition:background .15s}#fg nav button:hover{background:#172744}#fg nav button.on:hover{background:var(--cu)}
#fg .kpis{grid-template-columns:repeat(auto-fit,minmax(min(200px,45%),1fr))}#fg .kpis>div{border-top:0;border-left:4px solid var(--cu)}
#fg .charts{display:grid;grid-template-columns:minmax(0,2fr) minmax(0,1fr);gap:14px;margin-bottom:14px}#fg section{background:var(--card);border:1px solid var(--line);border-radius:12px;box-shadow:var(--sh);padding:14px 16px;min-width:0}#fg section h3{margin:0 0 8px}
#fg svg.ln{width:100%;height:auto}#fg .ln text{font-size:11px;fill:var(--mute)}#fg section i{display:inline-block;width:10px;height:10px;border-radius:3px;background:var(--c);margin:0 6px}#fg section p b{float:right}
#fg .donut{width:150px;height:150px;border-radius:50%;margin:auto;-webkit-mask:radial-gradient(circle,#0000 52%,#000 53%);mask:radial-gradient(circle,#0000 52%,#000 53%)}
#fg th{position:sticky;top:0;background:var(--card);cursor:pointer;z-index:1}#fg tr:hover td{background:#2563eb0d}
@media(max-width:1000px){#fg .charts{grid-template-columns:minmax(0,1fr)}}
@media(max-width:700px){#fg,#fg.mini{grid-template-columns:minmax(0,1fr)}#fg .tb{max-height:none;background:none;border:0;box-shadow:none}#fg .tb table,#fg .tb tbody,#fg .tb tr,#fg .tb td{display:block;width:auto;min-width:0}#fg .tb tr:first-child:has(th){display:none}#fg .tb tr{background:var(--card);border:1px solid var(--line);border-radius:12px;margin-bottom:10px;padding:8px}#fg .tb td{display:flex;justify-content:space-between;gap:12px;border:0;text-align:right;white-space:normal;overflow-wrap:anywhere}#fg .tb td::before{content:attr(data-label);color:var(--mute);text-align:left}}
@media(min-width:1900px){#fg{font-size:16px}#fg main>*{max-width:1800px}}

#fg .top{flex-wrap:wrap}#fg .gs{position:relative;flex:1;min-width:200px}#fg .gs input{width:100%}#fg .gs>div{position:absolute;top:100%;left:0;right:0;background:var(--card);border:1px solid var(--line);border-radius:10px;box-shadow:var(--sh);padding:6px;z-index:9;max-height:300px;overflow:auto}#fg .gs>div button{width:100%;justify-content:flex-start;text-align:left;border:0}
#fg .sync{padding:5px 10px;border-radius:8px;font-weight:600}#fg .ok{color:#10B981;background:#10b9811f}#fg .wait{color:#F59E0B;background:#f59e0b1f}#fg .bad{color:#EF4444;background:#ef44441f}
#fg .flts{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:8px;margin-bottom:10px;align-items:end}#fg .seg{display:flex;flex-wrap:wrap;gap:6px}#fg .kpis small{display:block}
#fg .g h4{grid-column:1/-1;margin:8px 0 0;padding-bottom:4px;border-bottom:1px solid var(--line)}#fg .g input,#fg .g select{min-height:40px}#fg .pg{display:flex;gap:10px;align-items:center;justify-content:flex-end;margin-bottom:12px}
#fg td[data-tag]{font-weight:600}#fg td[data-tag=in]{color:#10B981}#fg td[data-tag=out]{color:#F59E0B}#fg td[data-tag=mv]{color:#2563EB}#fg td[data-tag=wait]{color:#F59E0B}
#fg .tb tr[hidden]{display:none!important}

#fg main{margin:0;max-width:none;padding:0 28px 40px}#fg main>*{max-width:1600px;margin-left:auto;margin-right:auto}
html:has(#fg:not([hidden])){overflow:hidden}
#fg .kpis{grid-template-columns:repeat(3,minmax(0,1fr));align-items:stretch}
#fg .charts{align-items:stretch}
#fg .todo{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-bottom:14px}#fg .todo h3{grid-column:1/-1;margin:0}#fg .todo p{display:flex;justify-content:space-between;align-items:center;gap:8px;margin:0;border:1px solid var(--line);border-radius:10px;padding:8px 12px}
#fg .seg{border:0;background:none;padding:0;box-shadow:none}#fg svg.ln{width:100%;height:auto;max-height:280px}
#fg .more>summary{list-style:none}#fg .more>summary::-webkit-details-marker{display:none}
@media(min-width:701px){#fg .top>button[data-a=close]{display:none}}
@media(max-width:700px){#fg main{padding:0 12px 90px}#fg .kpis{grid-template-columns:repeat(2,minmax(0,1fr))}#fg .kpis>div:last-child:nth-child(odd){grid-column:1/-1}#fg .todo{grid-template-columns:minmax(0,1fr)}}

#fg .err{display:flex;gap:12px;align-items:center;justify-content:space-between;border:1px solid #EF4444;background:#ef444414;border-radius:10px;padding:10px 14px;margin-bottom:14px}#fg nav .ver{margin-top:auto;padding:12px 10px 0;color:#8592ad}#fg.mini nav .ver{display:none}
`;
document.head.append(st);
const box=document.createElement('div');box.id='fg';box.hidden=true;document.body.append(box);
const lots=()=>Object.entries(D.lots||{}),logs=()=>Object.values(D.log||{}).sort((a,b)=>b.at-a.at);
const table=(h,rows)=>`<div class="tb"><table><tr>${h.map(x=>`<th>${x}</th>`).join('')}</tr>${rows.join('')||`<tr><td colspan="${h.length}">Chưa có dữ liệu</td></tr>`}</table></div>`;
const inp=(k,l,type='text')=>`<label>${l}<input data-k="${k}" type="${type}" ${k==='code'?'list="codes"':''} ${type==='number'?'min="0" step="any"':''}></label>`;
const line=()=>`<div class="g ln">${F.map(f=>inp(...f)).join('')}<label>QC<select data-k="qc"><option>Chờ QC</option><option>Đạt</option><option>Không đạt</option></select></label><label>Ảnh đính kèm<input type="file" class="ph" accept="image/*" multiple></label></div>`;
const match=v=>Object.values(v).join(' ').toLowerCase().includes(q.toLowerCase());
function stock(){const r=lots().filter(([,x])=>match(x)&&(!tf||day(x.at)>=tf)&&(!tt||day(x.at)<=tt)&&passF(x)&&(!stf||(stf==='Chưa in tem'?!x.printedAt&&x.qty>0:stf==='Đã in tem'?!!x.printedAt:state(x)===stf)));if(srt)r.sort((a,b)=>srt==='qty'?b[1].qty-a[1].qty:String(a[1][srt]||'').localeCompare(String(b[1][srt]||''),'vi',{numeric:true}));const opt=(a,cur)=>a.map(([v,l])=>`<option value="${v}" ${cur===v?'selected':''}>${l}</option>`).join('');
 return `<div class="tools"><select id="stf" style="width:auto">${opt(['','Còn hàng','Đã xuất hết','Bất thường','Chưa in tem','Đã in tem'].map(v=>[v,v||'Tất cả trạng thái']),stf)}</select><select id="srt" style="width:auto">${opt([['','Thứ tự tạo'],['name','Tên A–Z'],['loc','Vị trí'],['qty','Tồn nhiều nhất']],srt)}</select><button data-a="all">Chọn tất cả</button><button class="on" data-a="bulk">In tem đã chọn</button></div>
 <details class="flt" ${tf||tt?'open':''}><summary>Lọc theo ngày nhập</summary><div class="g"><label>Từ<input type="date" id="tf" value="${tf}"></label><label>Đến<input type="date" id="tt" value="${tt}"></label></div></details><p class="mute">${r.length} lô · ${r.filter(([,x])=>state(x)==='Bất thường').length} bất thường</p>`+table(['Chọn','Sản phẩm','Lô','Tồn','Ngày nhập','Vị trí','Khách / Đơn','Trạng thái',''],r.map(([k,x])=>{const old=x.qty&&age(x.at)>90;return `<tr><td><input type="checkbox" data-s="${esc(k)}" ${sel.has(k)?'checked':''}></td><td><div><b>${esc(x.code)}</b><br><span class="mute">${esc([x.name,x.spec].filter(Boolean).join(' · '))}</span></div></td><td>${esc(x.lot)}</td><td><div><b>${esc(x.qty)}</b><br><span class="mute">${esc(x.kg)} kg</span></div></td><td class="${old?'old':''}">${new Date(x.at).toLocaleDateString('vi-VN')}${old?' (tồn lâu)':''}</td><td>${esc(x.loc||'—')}</td><td>${esc([x.cus,x.order].filter(Boolean).join(' / ')||'—')}</td><td><div><span class="tag ${x.qc==='Đạt'?'ok':'no'}">${esc(x.qc)}</span> <span class="tag">${state(x)}</span> <span class="tag">${x.printedAt?'Đã in':'Chưa in'}</span></div></td><td><button data-a="open" data-id="${esc(k)}">Mở lô</button></td></tr>`}))}
function hist(){return `<p>Từ <input type="date" id="h1" value="${h1}" style="width:auto"> đến <input type="date" id="h2" value="${h2}" style="width:auto"> <button data-a="xlog">Xuất Excel</button></p>`+table(['Thời gian','Phiếu','Loại','Mã','Lô','SL','Kg','Người giao/nhận','Người làm','Ghi chú',''],logs().filter(x=>match(x)&&inDay(x)&&passF(x)).map(x=>`<tr>${[new Date(x.at).toLocaleString('vi-VN'),x.no,x.type,x.code,x.lot,x.qty,x.kg,x.party,x.by,x.note].map(v=>`<td>${esc(v)}</td>`).join('')}<td>${x.type==='Nhập'||x.type==='Xuất'?`<button data-a="slip" data-id="${esc(x.no)}">In phiếu</button>`:''}</td></tr>`))}
const opts=()=>lots().map(([k,x])=>`<option value="${esc(k)}">${esc(x.code+' | '+x.lot)} (sổ ${x.qty})</option>`).join('');
function stocktake(){return `<div class="g" id="kf"><label>Lô kiểm kê<select data-k="id">${opts()}</select></label>${inp('real','Số thực tế','number')}${inp('note','Lý do chênh lệch')}</div><button class="on" data-a="kk">Gửi duyệt</button>`+table(['Ngày','Mã','Lô','Tồn sổ','Thực tế','Chênh lệch','Lý do','Người kiểm','Trạng thái',''],Object.entries(D.kk||{}).sort((a,b)=>b[1].at-a[1].at).map(([id,x])=>`<tr>${[new Date(x.at).toLocaleDateString('vi-VN'),x.code,x.lot,x.book,x.real,num(x.real-x.book),x.note,x.by,x.status].map(v=>`<td>${esc(v)}</td>`).join('')}<td>${x.status==='Chờ duyệt'&&boss()?`<button data-a="ok" data-id="${id}">Duyệt</button> <button data-a="no" data-id="${id}">Từ chối</button>`:''}</td></tr>`))}
const day=t=>new Date(t).toLocaleDateString('sv-SE');
let from=day(Date.now()).slice(0,8)+'01',to=day(Date.now());
function rows(){const m={},at=c=>m[c]||(m[c]={code:c,dau:0,nhap:0,xuat:0,dc:0,cuoi:0});
 lots().forEach(([,x])=>at(x.code.toUpperCase()).cuoi+=x.qty);
 const L=logs();
 L.forEach(x=>{const r=at(x.code.toUpperCase()),d=day(x.at);if(d>to)r.cuoi-=sign(x);else if(d>=from){if(x.type==='Nhập')r.nhap+=x.qty;else if(x.type==='Xuất')r.xuat+=x.qty;else r.dc+=sign(x)}});
 return Object.values(m).map(r=>({...r,cuoi:num(r.cuoi),dau:num(r.cuoi-r.nhap+r.xuat-r.dc)}))}
function report(){return `<div class="g"><label>Từ ngày<input type="date" id="from" value="${from}"></label><label>Đến ngày<input type="date" id="to" value="${to}"></label><button data-a="xbc">Xuất Excel</button><button data-a="pbc">In báo cáo</button></div><p>Bấm mã để xem chi tiết.</p>`+table(NH,nxt().map(r=>`<tr><td><button data-a="det" data-id="${esc(r[0])}">${esc(r[0])}</button></td>${r.slice(1).map(v=>`<td>${v}</td>`).join('')}</tr>`))+(det?`<h3>Chi tiết ${esc(det)} <button data-a="pct">In chi tiết</button> <button data-a="det" data-id="">Ẩn</button></h3>`+table(DH,detailRows().map(cells)):'')}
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
// ---------- Giao diện: nhãn thẻ mobile, sắp xếp cột, thu gọn menu, Ctrl+K ----------
let mini=false;
function labelCells(){$$('.tb table').forEach(t=>{const h=[...t.rows[0].cells].map(c=>c.textContent.trim());[...t.rows].slice(1).forEach(r=>[...r.cells].forEach((c,i)=>c.dataset.label=h[i]||''))})}
function enhance(){const n=box.querySelector('nav');if(!n)return;box.classList.toggle('mini',mini);
 n.querySelectorAll('button').forEach(b=>b.title=b.textContent.trim());
 const t=document.createElement('button');t.type='button';t.textContent='☰';t.title='Thu gọn hoặc mở menu';t.onclick=()=>box.classList.toggle('mini',mini=!mini);n.prepend(t);labelCells()}
const sortVal=s=>{const d=s.match(/(\d{1,2}:\d\d(?::\d\d)?)?\D*?(\d{1,2})\/(\d{1,2})\/(\d{4})/);return d?`${d[4]}${d[3].padStart(2,'0')}${d[2].padStart(2,'0')}${(d[1]||'').padStart(8,'0')}`:s};
function sortBy(th){const t=th.closest('table'),i=th.cellIndex,dir=th.dataset.dir==='1'?-1:1;th.dataset.dir=dir;
 const val=r=>sortVal(r.cells[i]?.textContent.trim()||''),num_=v=>/^-?\d+(\.\d+)?$/.test(v)?+v:null;
 [...t.rows].slice(1).filter(r=>r.cells.length>1).sort((a,b)=>{const x=val(a),y=val(b),p=num_(x),q_=num_(y);return dir*(p!==null&&q_!==null?p-q_:x.localeCompare(y,'vi',{numeric:true}))}).forEach(r=>r.parentNode.append(r));paginate()}
// ---------- Header, bộ lọc, điều chuyển, cài đặt, phân trang, Excel ----------
let rg='7',loaded=false,syncErr=false,page=1,flt={},cfg={size:25,old:90};
try{Object.assign(cfg,JSON.parse(localStorage.getItem('fg_cfg')))}catch(e){}
const FLT={code:'Mã hàng',lot:'Số lô',cus:'Khách hàng',order:'Đơn hàng',qc:'Trạng thái QC',type:'Loại giao dịch',by:'Người thực hiện'};
const passF=x=>Object.entries(flt).every(([k,v])=>!v||!(k in FLT)||String(x[k]||'')===v);
function filterBar(keys,src){return `<div class="flts">${keys.map(k=>`<label>${FLT[k]}<select data-f="${k}"><option value="">Tất cả</option>${[...new Set(src.map(x=>String(x[k]||'')).filter(Boolean))].sort().map(v=>`<option ${flt[k]===v?'selected':''}>${esc(v)}</option>`).join('')}</select></label>`).join('')}${view==='ton'?`<label>Nhập từ<input type="date" data-d="tf" value="${tf}"></label><label>Đến<input type="date" data-d="tt" value="${tt}"></label>`:''}<button data-clear>Xóa lọc</button></div>`}
function moveView(){return `<section><h3>Chuyển vị trí lô</h3><div class="g"><label>Lô cần chuyển<select id="mvk">${lots().filter(([,x])=>x.qty>0).map(([k,x])=>`<option value="${esc(k)}">${esc(x.code+' | '+x.lot+' | '+(x.loc||'chưa có vị trí'))}</option>`).join('')}</select></label><label>Vị trí mới<input id="mvl"></label><label>Lý do<input id="mvn"></label></div><button class="on" data-move>Xác nhận điều chuyển</button></section><h3>Đã điều chuyển</h3>`+table(['Thời gian','Phiếu','Mã','Lô','Vị trí','Người làm'],logs().filter(x=>x.type==='Chuyển').map(x=>`<tr>${[new Date(x.at).toLocaleString('vi-VN'),x.no,x.code,x.lot,x.note,x.by].map(v=>`<td>${esc(v)}</td>`).join('')}</tr>`))}
function move(){const k=box.querySelector('#mvk').value,to_=box.querySelector('#mvl').value.trim(),why=box.querySelector('#mvn').value.trim(),x=D.lots?.[k];
 if(!x||!to_)return alert('Chọn lô và nhập vị trí mới');if(to_===(x.loc||''))return alert('Vị trí mới trùng vị trí cũ');
 if(!confirm(`Chuyển ${x.code} lô ${x.lot} từ "${x.loc||'chưa có'}" sang "${to_}"?`))return;
 commit(d=>{const o=d.lots?.[k];if(!o)return 'Lô không còn tồn tại';const from_=o.loc||'chưa có';o.loc=to_;d.log=d.log||{};entry(d,0,'Chuyển',o,0,0,{note:from_+' → '+to_+(why?' ('+why+')':'')})},'dc')}
function settings(){return `<section><h3>Cài đặt trên thiết bị này</h3><div class="g"><label>Số dòng mỗi trang<select data-c="size">${[10,25,50,100].map(n=>`<option ${cfg.size==n?'selected':''}>${n}</option>`).join('')}</select></label><label>Coi là tồn lâu sau (ngày)<input type="number" min="1" data-c="old" value="${cfg.old}"></label></div></section>`}
const syncState=()=>!online?['Mất kết nối','bad']:syncErr?['Lỗi đồng bộ','bad']:!loaded?['Đang đồng bộ','wait']:['Đã đồng bộ','ok'];
function paintSync(){const e=box.querySelector('.sync');if(e){const[t,c]=syncState();e.textContent=t;e.className='sync '+c}}
setInterval(paintSync,1500);
function header(){const top=box.querySelector('.top');if(!top||top.querySelector('.gs'))return;
 const n=lots().filter(([,x])=>x.qty>0&&(x.qc==='Chờ QC'||age(x.at)>cfg.old)).length;
 top.querySelector('h2').insertAdjacentHTML('afterend',`<div class="gs"><input type="search" placeholder="Tìm mã, tên, lô, đơn, khách (Ctrl+K)" aria-label="Tìm toàn kho"><div hidden></div></div><span>${new Date().toLocaleDateString('vi-VN')}</span><span class="sync"></span><button data-bell title="Lô chờ QC hoặc tồn lâu">🔔 ${n}</button><span>${esc((openMode?who:me)||'Chưa ghi tên')}</span>`);paintSync()}
function find(v){const out=box.querySelector('.gs div');v=v.trim().toLowerCase();out.hidden=!v;
 const r=lots().filter(([,x])=>[x.code,x.name,x.lot,x.order,x.cus].join(' ').toLowerCase().includes(v)).slice(0,8);
 out.innerHTML=r.map(([,x])=>`<button data-go="${esc(x.lot)}">${esc([x.code,x.name,x.lot,x.order,x.cus].filter(Boolean).join(' | '))}</button>`).join('')||'<p>Không tìm thấy</p>'}
const GR={code:'Sản phẩm',name:'Sản phẩm',spec:'Sản phẩm',w:'Sản phẩm',t:'Sản phẩm',len:'Sản phẩm',qty:'Số lượng và trọng lượng',kg:'Số lượng và trọng lượng',price:'Số lượng và trọng lượng',lot:'Lô và đơn hàng',order:'Lô và đơn hàng',cus:'Lô và đơn hàng',loc:'Lô và đơn hàng',nsx:'Lô và đơn hàng',party:'Thông tin phiếu',note:'Chứng từ'};
function groupForm(){if(view!=='nhap'&&view!=='xuat')return;$$('main .g').forEach(g=>{if(g.dataset.gr)return;g.dataset.gr=1;const m=new Map;[...g.children].forEach(el=>{const h=GR[el.querySelector('[data-k]')?.dataset.k];if(h)(m.get(h)||m.set(h,[]).get(h)).push(el)});m.forEach((els,h)=>{const t=document.createElement('h4');t.textContent=h;g.append(t,...els)})})}
function paginate(){const t=box.querySelector('main .tb table');if(!t||!['ton','ls'].includes(view))return;const r=[...t.rows].slice(1),max=Math.max(1,Math.ceil(r.length/cfg.size));page=Math.min(Math.max(page,1),max);
 r.forEach((x,i)=>x.hidden=i<(page-1)*cfg.size||i>=page*cfg.size);let n=box.querySelector('.pg');if(!n){n=document.createElement('div');n.className='pg';t.parentNode.after(n)}
 const h=`<button data-pg="-1">Trước</button> Trang ${page}/${max}, ${r.length} dòng <button data-pg="1">Sau</button>`;if(n.innerHTML!==h)n.innerHTML=h}
function decorate(){header();groupForm();
 const main=box.querySelector('main'),t=main?.querySelector('.tb');if(t&&['ton','ls'].includes(view)&&!main.querySelector('.flts'))t.insertAdjacentHTML('beforebegin',view==='ton'?filterBar(['code','lot','cus','order','qc'],lots().map(x=>x[1])):filterBar(['type','by','code','lot'],logs()));
 $$('.tb td').forEach(c=>{const k={'Nhập':'in','Xuất':'out','Chuyển':'mv','Đạt':'in','Chờ QC':'wait'}[c.textContent];if(k)c.dataset.tag=k});paginate()}
async function proExcel(sheets,file){if(!window.ExcelJS)return excel();const wb=new ExcelJS.Workbook();let logo;
 try{const b=await(await fetch('logo.png')).blob();logo=await new Promise(ok=>{const f=new FileReader;f.onload=()=>ok(f.result);f.readAsDataURL(b)})}catch(e){}
 for(const[name,title,data]of sheets){const cols=[...new Set(data.flatMap(Object.keys))],ws=wb.addWorksheet(name,{pageSetup:{paperSize:9,orientation:'landscape',fitToPage:true,fitToWidth:1,fitToHeight:0,printTitlesRow:'4:4'}});
  if(logo)ws.addImage(wb.addImage({base64:logo,extension:'png'}),{tl:{col:0,row:0},ext:{width:48,height:48}});
  ws.getRow(1).height=38;ws.getCell('B1').value=title;ws.getCell('B1').font={size:16,bold:true,color:{argb:'FF101B33'}};ws.getCell('B2').value='Ngày xuất: '+new Date().toLocaleString('vi-VN');
  const lab={...Object.fromEntries(F.map(([k,l])=>[k,l.replace(' *','')])),at:'Thời gian',no:'Số phiếu',type:'Loại',party:'Người giao/nhận',by:'Người làm',note:'Ghi chú',qc:'QC'};
  const head=ws.getRow(4);cols.forEach((k,i)=>{const c=head.getCell(i+1);c.value=lab[k]||k;c.font={bold:true,color:{argb:'FFFFFFFF'}};c.fill={type:'pattern',pattern:'solid',fgColor:{argb:'FF2563EB'}};ws.getColumn(i+1).width=18});
  data.forEach(r=>ws.addRow(cols.map(k=>k==='at'?new Date(r[k]).toLocaleString('vi-VN'):r[k]??'')).eachCell(c=>{if(typeof c.value==='number')c.numFmt='#,##0.###'}));
  const tot=ws.addRow(cols.map((k,i)=>k==='qty'||k==='kg'?num(data.reduce((s,r)=>s+(+r[k]||0),0)):i?'':'Tổng cộng'));tot.font={bold:true};tot.eachCell(c=>c.numFmt='#,##0.###')}
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([await wb.xlsx.writeBuffer()]));a.download=file;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)}
// ---------- Đồng bộ thời gian thực với nút kho_tp ----------
let errText='',retry=null,pending=false;
const typing=()=>box.contains(document.activeElement)&&/INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName);
const hasInput=()=>['nhap','xuat','kk','dm'].includes(view)&&$$('main input,main select,main textarea').some(i=>i.tagName!=='SELECT'&&i.type!=='checkbox'&&i.value&&i.value!==i.defaultValue);
function refresh(){if(box.hidden)return;if(typing()||hasInput()){pending=true;return}pending=false;const m=box.querySelector('main'),y=m?.scrollTop||0;draw();const n=box.querySelector('main');if(n)n.scrollTop=y}
function subscribe(){if(R)return;clearTimeout(retry);R=firebase.database().ref('kho_tp');
 R.on('value',s=>{D=s.val()||{};loaded=true;syncErr=false;errText='';refresh()},e=>{R.off();R=null;loaded=false;syncErr=true;
  errText=/permission/i.test(e.code||e.message)?'Firebase đang từ chối quyền đọc nhánh kho_tp. Thêm hai khối kho_tp và kho_tp_anh vào Realtime Database → Rules, rồi bấm Thử lại.':'Không đọc được dữ liệu kho: '+e.message;
  refresh();retry=setTimeout(subscribe,15000)})}
box.addEventListener('focusout',()=>setTimeout(()=>{if(pending)refresh()},300));
box.addEventListener('click',e=>{if(e.target.closest('[data-retry]')){e.stopPropagation();subscribe()}},true);
function syncNotice(){const top=box.querySelector('.top');box.querySelector('.err')?.remove();if(syncErr&&top)top.insertAdjacentHTML('afterend',`<div class="err" role="alert"><span>${esc(errText)}</span><button data-retry>Thử lại</button></div>`);
 const n=box.querySelector('nav');if(n&&!n.querySelector('.ver')&&typeof APP_VERSION!=='undefined')n.insertAdjacentHTML('beforeend',`<small class="ver">Phiên bản ${esc(APP_VERSION)}</small>`)}
function draw(){
 const all=lots().map(x=>x[1]).filter(x=>x.qty>0);
 const body=view==='dc'?moveView():view==='cd'?settings():view==='ct'?detail():view==='dm'?catalog():view==='ps'?studio():view==='xl'?handle():view==='dash'?dash()+months()+'<h3>Giao dịch gần nhất</h3>'+table(['Thời gian','Loại','Mã','Lô','SL','Người làm'],logs().slice(0,10).map(x=>`<tr>${[new Date(x.at).toLocaleString('vi-VN'),x.type,x.code,x.lot,x.qty,x.by].map(v=>`<td>${esc(v)}</td>`).join('')}</tr>`)):view==='kk'?scanner()+`<p><button data-a="cam" hidden></button><button data-a="calc">🧮 Máy tính số đếm</button> <button data-a="xkk">Xuất Excel</button> Đã đếm ${new Set(Object.values(D.kk||{}).filter(x=>x.status==='Chờ duyệt').map(x=>x.id)).size}/${lots().filter(([,x])=>x.qty>0).length} lô (đang chờ duyệt)</p>`+stocktake():view==='bc'?report():view==='nhap'?`<datalist id="codes">${Object.values(D.dm||{}).map(x=>`<option value="${esc(x.code)}">${esc(x.name)}</option>`).join('')}</datalist><div id="ls">${line()}</div><div class="g">${inp('party','Người giao')}${inp('note','Ghi chú')}</div><p id="sum"></p><button data-a="add">Thêm sản phẩm</button> <button class="on" data-a="in">Xác nhận nhập</button>`
 :view==='xuat'?`<div class="g"><label>Lọc theo mã, khách, đơn<input id="lf"></label><label>Lô xuất (chỉ lô QC Đạt)<select data-k="id">${lots().filter(([,x])=>x.qty>0&&x.qc==='Đạt').map(([k,x])=>`<option value="${esc(k)}">${esc([x.code,x.lot,x.cus,x.order].join(' | '))} (tồn ${x.qty})</option>`).join('')}</select></label>${inp('qty','Số lượng xuất','number')}${inp('party','Người nhận')}${inp('note','Chứng từ / ghi chú')}</div><button class="on" data-a="out">Xác nhận xuất</button>`
 :`<div class="g"><label>Tìm mã, lô, khách, đơn<input id="q" value="${esc(q)}"></label><p>${new Set(all.map(x=>x.code)).size} mã, SL ${num(all.reduce((s,x)=>s+x.qty,0))}, ${num(all.reduce((s,x)=>s+x.kg,0))} kg</p><button data-a="xls">Xuất Excel</button></div><div id="res">${view==='ton'?stock():hist()}</div>`;
 const tabs=[['dash','Tổng quan kho','layout-dashboard'],['dm','Danh mục thành phẩm','book-open'],['nhap','Nhập kho','package-plus'],['xuat','Xuất kho','package-minus'],['ton','Tồn kho','boxes'],['dc','Điều chuyển','arrow-left-right'],['kk','Kiểm kê','clipboard-check'],['ps','Tem QR','printer'],['xl','Xử lý tem','qr-code'],['ls','Lịch sử giao dịch','history'],['bc','Báo cáo','chart-column'],['cd','Cài đặt kho','settings']];
 const nb=(v,short)=>{const t=tabs.find(t=>t[0]===v);return `<button class="${view===v?'on':''}" data-a="v" data-id="${v}"><i data-lucide="${t[2]}"></i>${short||t[1]}</button>`};
 box.classList.remove('menu');
 box.innerHTML=`<nav><b>Kho thành phẩm</b><button class="back" data-a="close"><i data-lucide="arrow-left"></i>Về CCDC</button>${tabs.map(t=>nb(t[0])).join('')}</nav><main><div class="top"><button data-a="close" aria-label="Về CCDC"><i data-lucide="arrow-left"></i>CCDC</button><h2>${tabs.find(t=>t[0]===view)?.[1]||'Truy xuất lô'}</h2><details class="more"><summary>⋯ Công cụ</summary><div>${openMode?`<button data-a="who">Người làm: ${esc(who||'chưa ghi')}</button>`:''}<button data-a="tv">TV Mode</button><button data-a="bk">Sao lưu</button><label>Phục hồi từ file<input type="file" id="bkf" accept=".json"></label></div></details></div>${body}</main><div class="bar">${nb('dash')}${nb('xl','Quét')}${nb('ton')}${nb('nhap')}<button data-a="menu"><i data-lucide="menu"></i>Menu</button></div>`;
 globalThis.lucide?.createIcons();
 enhance();decorate();syncNotice();
}
const boss=()=>openMode||role==='admin';
// ---------- Xử lý tem và thao tác lô (như CCDC) ----------
let cm=null,found=[],stf='',srt='',h1='',h2='';
async function stopCam(){const c=cm;cm=null;if(c)try{await c.stop();c.clear()}catch(e){}}
function startCam(){quetQR(t=>{got(t);if(view==='kk'&&found.length)more('calc')})}
async function photo(f){if(!f)return;await stopCam();try{const h=new Html5Qrcode('fgr'),t=await h.scanFile(f,false);h.clear();got(t)}catch(e){alert('Không đọc được QR trong ảnh')}}
function got(text){let t=String(text).trim();if(t.includes('#tp='))t=decodeURIComponent(t.split('#tp=')[1]);t=t.toUpperCase();
 found=D.lots?.[t]?[t]:lots().filter(([,x])=>[x.code,x.lot].some(v=>String(v).toUpperCase()===t)).map(a=>a[0]);
 if(!found.length)return alert('Không tìm thấy mã hoặc số lô này');
 if(view==='kk'){box.querySelector('#kf [data-k=id]').value=found[0];return}cur=found[0];draw()}
const scanner=()=>`<div class="g"><button class="on" data-a="cam"><i data-lucide="scan-line"></i>Quét mã QR</button><label>Hoặc gõ mã TP / số lô rồi Enter<input id="scan"></label></div>`;
function outs(k){let q=0,kg=0;logs().forEach(l=>{if(key(l.code,l.lot)===k){const s=l.type==='Xuất'?1:l.type==='Trả'?-1:0;q+=s*l.qty;kg+=s*l.kg}});return{q:num(q),kg:num(kg)}}
const EF=F.filter(f=>!['code','lot','kg'].includes(f[0]));
function handle(){const x=D.lots?.[cur],pickList=found.length>1?`<p>${found.map(k=>`<button data-a="sel" data-id="${esc(k)}">${esc(D.lots[k]?.code+' | '+D.lots[k]?.lot)}</button>`).join(' ')}</p>`:'';
 if(!x)return scanner()+'<p>Chưa chọn lô. Quét tem hoặc gõ mã để thao tác.</p>';
 return scanner()+pickList+`<div class="g">${[['Mã',x.code],['Tên',x.name],['Lô',x.lot],['Tồn',x.qty],['Kg',x.kg],['Đang xuất',outs(cur).q],['Vị trí',x.loc],['QC',x.qc]].map(([l,v])=>`<div>${l}<br><b>${esc(v??'')}</b></div>`).join('')}</div>
 <h3>Thao tác</h3><div class="g" id="ops">${inp('qty','Số lượng (tách lô: 6+4)')}${inp('party','Người nhận / trả / báo')}${inp('loc','Vị trí mới')}${inp('note','Lý do / chứng từ')}</div><p>${['Xuất','Trả','Tách','Điều chuyển','Hỏng','Mất','Thanh lý','Xóa'].map(t=>`<button data-a="op" data-id="${t}">${t==='Trả'?'Nhận trả':t==='Tách'?'Tách lô':t==='Xóa'?'Xóa lô':t}</button>`).join(' ')} <button data-a="qr" data-id="${esc(cur)}">In tem</button> <button data-a="qc" data-id="${esc(cur)}">Duyệt QC</button> <button data-a="ct" data-id="${esc(cur)}">Truy xuất</button></p>
 <h3>Sửa thông tin</h3><div class="g" id="ef">${EF.map(([k,l,t='text'])=>`<label>${l}<input data-k="${k}" type="${t}" value="${esc(x[k]??'')}"></label>`).join('')}${inp('why','Lý do (bắt buộc nếu sửa số lượng)')}</div><button class="on" data-a="edit2">Lưu thay đổi</button>`}
const kgOf=(x,q)=>q===x.qty?x.kg:num(x.kg*q/x.qty),dec=v=>num(String(v).replace(',','.'));
function op(type){const h=read(box.querySelector('#ops')),k=cur,q=dec(h.qty),o=outs(k),parts=String(h.qty).split('+').map(dec);
 if(type==='Xóa'&&!boss())return alert('Chỉ quản trị viên được xóa lô');
 if(['Xuất','Trả'].includes(type)&&(!(q>0)||!h.party))return alert('Nhập số lượng và người nhận/trả');
 if(['Hỏng','Mất','Thanh lý'].includes(type)&&(!(q>0)||!h.party||!h.note))return alert('Nhập số lượng, người báo và lý do');
 if(type==='Điều chuyển'&&!h.loc)return alert('Nhập vị trí mới');
 if(type==='Xóa'&&!h.note)return alert('Nhập lý do xóa');
 if(!confirm(type+' lô này?'))return;
 commit(d=>{const x=d.lots[k];if(!x)return 'Không còn lô này';
  if(type==='Trả'){if(q>o.q)return 'Chỉ còn '+o.q+' đang xuất';const kg=num(o.kg*q/o.q);x.qty=num(x.qty+q);x.kg=num(x.kg+kg);entry(d,0,type,x,q,kg,h)}
  else if(type==='Tách'){if(parts.length<2||parts.some(n=>!(n>0))||num(parts.reduce((a,b)=>a+b,0))!==x.qty)return 'Các phần phải cộng lại bằng '+x.qty;
   let n=0;parts.slice(1).forEach((p,i)=>{let lot;do lot=x.lot+'-'+String(++n).padStart(2,'0');while(d.lots[key(x.code,lot)]);const kg=kgOf(x,p),c={...x,lot,qty:p,kg};delete c.printedAt;delete c.printedBy;d.lots[key(x.code,lot)]=c;x.qty=num(x.qty-p);x.kg=num(x.kg-kg);entry(d,i+1,type,c,p,kg,{note:'Từ lô '+x.lot})});entry(d,0,type,x,x.qty,x.kg,{note:h.qty})}
  else if(type==='Điều chuyển'){const note=(x.loc||'(trống)')+' → '+h.loc;x.loc=h.loc;entry(d,0,type,x,0,0,{...h,note})}
  else if(type==='Xóa'){entry(d,0,type,x,x.qty,x.kg,h);delete d.lots[k]}
  else{if(type==='Xuất'&&x.qc!=='Đạt')return 'Chỉ xuất lô QC Đạt';if(q>x.qty)return 'Vượt tồn: chỉ còn '+x.qty;const kg=kgOf(x,q);x.qty=num(x.qty-q);x.kg=num(x.kg-kg);entry(d,0,type,x,q,kg,h)}},'xl')}
function edit2(){const h=read(box.querySelector('#ef')),k=cur,why=h.why;delete h.why;const q=dec(h.qty),old=D.lots[k].qty;
 if(!h.name||!(q>=0)||h.qty==='')return alert('Cần tên và số lượng từ 0 trở lên');
 if(q!==old&&(!boss()||!why))return alert('Sửa số lượng cần quyền quản trị và lý do');
 commit(d=>{const x=d.lots[k];if(!x||x.qty!==old)return 'Tồn vừa thay đổi, hãy làm lại';const diff=num(q-x.qty),kg=x.qty?num(x.kg*diff/x.qty):0;Object.assign(x,h,{qty:q,kg:num(x.kg+kg)});entry(d,0,diff?'Điều chỉnh':'Sửa',x,diff,kg,{note:why||'Sửa thông tin'})},'xl')}
function sheet(name,rows){const w=XLSX.utils.book_new();XLSX.utils.book_append_sheet(w,XLSX.utils.json_to_sheet(rows),'Data');XLSX.writeFile(w,name+'.xlsx')}
const vnAt=r=>r.map(x=>({...x,at:new Date(x.at).toLocaleString('vi-VN')}));
const inDay=x=>(!h1||day(x.at)>=h1)&&(!h2||day(x.at)<=h2);
function more(a,id){if(a==='menu')box.classList.toggle('menu');else if(a==='open'){cur=id;found=[];view='xl';draw()}else if(a==='print')labels();else if(a==='mark')mark(picked(),id==='1');else if(a==='none'){sel.clear();draw()}else if(a==='det'){det=id;draw()}else if(a==='pbc')printReport();else if(a==='pct')printReport(true);else if(a==='cam')startCam();else if(a==='sel'){cur=id;draw()}else if(a==='op')op(id);else if(a==='edit2')edit2();
 else if(a==='xlog')sheet('lich-su-kho-tp',vnAt(logs().filter(x=>match(x)&&inDay(x)&&passF(x))));else if(a==='xkk')sheet('kiem-ke-kho-tp',vnAt(Object.values(D.kk||{})));else if(a==='xdm')sheet('danh-muc-tp',Object.values(D.dm||{}));
 else if(a==='all'){$$('[data-s]').forEach(c=>{c.checked=true;sel.add(c.dataset.s)});if(view==='ps')draw()}
 else if(a==='calc'){openCalc();const d=document.querySelector('dialog.calc');d.querySelector('#calc-use').onclick=()=>{box.querySelector('#kf [data-k=real]').value=calcEval(d.querySelector('#calc-in').value).value;d.close()}}
 else return false;return true}
// ---------- Print Studio, đã in/chưa in, báo cáo chi tiết, biểu đồ tháng ----------
const SZ=['50x30','60x40','70x50','100x50','100x70','100x100'],TPL={full:'Đầy đủ (QR trái)',qr:'QR lớn',text:'Phiếu chữ (QR nhỏ)'};
const FL={name:'Tên',spec:'Quy cách',lot:'Lô',qty:'SL',kg:'Kg',order:'Đơn',cus:'Khách',loc:'Vị trí',qc:'QC',nsx:'Ngày SX'};
let O={tpl:'full',w:80,h:50,copies:1,per:1,scale:1,border:1,f:['name','spec','lot','qty','kg','order','cus','qc']},onlyNew=false,det='';
try{O={...O,...JSON.parse(localStorage.getItem('fg_label')||'{}')}}catch(e){}
const clamp=(v,a,b)=>Math.min(b,Math.max(a,+v||a));
function tem(k){const x=D.lots[k],c=qrcode(0,'M');c.addData(location.href.split('#')[0]+'#tp='+encodeURIComponent(k));c.make();
 const img=`<img src="${c.createDataURL(6)}">`,txt=`<div><b>${esc(x.code)}</b>${O.f.map(f=>`<br>${FL[f]}: ${esc(x[f]??'')}`).join('')}</div>`;
 return `<div class="ftem ${O.tpl}">${O.tpl==='text'?txt+img:O.tpl==='qr'?img+`<div><b>${esc(x.code)}</b><br>Lô: ${esc(x.lot)}</div>`:img+txt}</div>`}
function temCss(){const{w,h}=O,fs=Math.min(h*.13,(h-4)/((O.f.length+1)*1.3))*O.scale,q=Math.min(h-4,w*.42);
 return `.ftem{width:${w}mm;height:${h}mm;box-sizing:border-box;padding:2mm;display:flex;gap:2mm;overflow:hidden;background:#fff;color:#000;font:${fs}mm/1.25 sans-serif;${O.border?'border:.3mm solid #000':''}}.ftem img{width:${q}mm;height:${q}mm}.ftem.qr{flex-direction:column;align-items:center;justify-content:center;text-align:center;gap:0}.ftem.qr img{width:${Math.min(w-4,h*.68)}mm;height:${Math.min(w-4,h*.68)}mm}.ftem.text{justify-content:space-between}.ftem.text img{width:${h*.35}mm;height:${h*.35}mm;align-self:flex-end}.fpg{display:flex;gap:3mm;break-after:page}`}
const picked=()=>[...sel].filter(k=>D.lots?.[k]);
function studio(){const keys=picked(),list=lots().filter(([,x])=>x.qty>0&&!(onlyNew&&x.printedAt)&&match(x));
 const opt=(k,l,vals)=>`<label>${l}<select data-o="${k}">${vals.map(([v,t])=>`<option value="${v}" ${String(O[k])===String(v)?'selected':''}>${t}</option>`).join('')}</select></label>`;
 const n=(k,l)=>`<label>${l}<input type="number" data-o="${k}" value="${O[k]}" step="any"></label>`,ck='type="checkbox" style="width:auto"';
 return `<div class="g">${opt('tpl','Mẫu tem',Object.entries(TPL))}<label>Khổ có sẵn<select data-o="size"><option value="">Tùy chỉnh</option>${SZ.map(v=>`<option ${v===O.w+'x'+O.h?'selected':''}>${v}</option>`).join('')}</select></label>${n('w','Rộng (mm)')}${n('h','Cao (mm)')}${n('copies','Số bản / lô')}${opt('per','Tem mỗi hàng',[[1,'1'],[2,'2']])}${n('scale','Cỡ chữ (hệ số)')}${opt('border','Viền',[[1,'Có'],[0,'Không']])}</div>
 <p>${Object.entries(FL).map(([k,l])=>`<label><input ${ck} data-f="${k}" ${O.f.includes(k)?'checked':''}> ${l}</label> `).join('')}</p>
 <p><label><input ${ck} id="onlynew" ${onlyNew?'checked':''}> Chỉ lô chưa in</label> <button data-a="all">Chọn tất cả</button> <button data-a="none">Bỏ chọn</button> <button class="on" data-a="print">In ${keys.length} lô</button> <button data-a="mark" data-id="1">Đánh dấu đã in</button> <button data-a="mark" data-id="0">Đánh dấu chưa in</button></p>
 ${table(['Chọn','Mã','Lô','SL','Tem'],list.map(([k,x])=>`<tr><td><input ${ck} data-s="${esc(k)}" ${sel.has(k)?'checked':''}></td><td>${esc(x.code)}</td><td>${esc(x.lot)}</td><td>${x.qty}</td><td>${x.printedAt?'Đã in '+new Date(x.printedAt).toLocaleDateString('vi-VN'):'Chưa in'}</td></tr>`))}
 <h3>Xem trước ${keys.length>6?'(6 tem đầu)':''}</h3><style>${temCss()}</style><div style="display:flex;flex-wrap:wrap;gap:8px;overflow:auto">${keys.slice(0,6).map(tem).join('')||'Chưa chọn lô nào'}</div>`}
function mark(keys,on){if(!keys.length)return alert('Chưa chọn lô nào');commit(d=>{keys.forEach(k=>{const x=d.lots[k];if(!x)return;if(on){x.printedAt=Date.now();x.printedBy=openMode?who:me}else{delete x.printedAt;delete x.printedBy}})},view)}
function labels(){const keys=picked();if(!keys.length)return alert('Chưa chọn lô nào');
 const all=keys.flatMap(k=>Array(Math.round(clamp(O.copies,1,200))).fill(tem(k))),per=+O.per,pages=[];for(let i=0;i<all.length;i+=per)pages.push(`<div class="fpg">${all.slice(i,i+per).join('')}</div>`);
 printDoc(`@page{size:${O.w*per+3*(per-1)}mm ${O.h}mm;margin:0}`+temCss(),pages.join(''),()=>{if(confirm('Tem đã in ra đúng? Bấm OK để đánh dấu đã in'))mark(keys,true)})}
const sign=x=>x.type==='Xuất'?-x.qty:['Nhập','Điều chỉnh','Trả'].includes(x.type)?+x.qty:['Hỏng','Mất','Thanh lý','Xóa'].includes(x.type)?-x.qty:0;
function detailRows(){let bal=rows().find(r=>r.code===det)?.dau||0;return logs().reverse().filter(x=>x.code.toUpperCase()===det&&day(x.at)>=from&&day(x.at)<=to&&sign(x)).map(x=>{bal=num(bal+sign(x));return[new Date(x.at).toLocaleString('vi-VN'),x.type,x.no,x.lot,sign(x),bal,x.party,x.note]})}
const DH=['Thời gian','Loại','Phiếu','Lô','Tăng/giảm','Tồn','Giao/nhận','Ghi chú'],NH=['Mã','Tồn đầu','Nhập','Xuất','Điều chỉnh/khác','Tồn cuối'];
const cells=r=>`<tr>${r.map(v=>`<td>${esc(v)}</td>`).join('')}</tr>`,nxt=()=>rows().map(r=>[r.code,r.dau,num(r.nhap),num(r.xuat),num(r.dc),r.cuoi]);
function printReport(one){const h=one?DH:NH,r=one?detailRows():nxt();
 printDoc('@page{size:A4 landscape;margin:10mm}table{width:100%;border-collapse:collapse;font-size:12px}td,th{border:1px solid #000;padding:4px}',`<h2>${one?'CHI TIẾT MÃ '+esc(det):'BÁO CÁO NHẬP – XUẤT – TỒN'}</h2><p>Từ ${esc(from)} đến ${esc(to)}</p><table><tr>${h.map(x=>`<th>${x}</th>`).join('')}</tr>${r.map(cells).join('')}</table>`)}
function months(){const now=new Date(),L=logs(),m=[...Array(12)].map((_,i)=>{const d=day(new Date(now.getFullYear(),now.getMonth()-11+i,1)).slice(0,7),sum=t=>num(L.filter(x=>x.type===t&&day(x.at).startsWith(d)).reduce((s,x)=>s+x.qty,0));return[d,sum('Nhập'),sum('Xuất')]}),max=Math.max(1,...m.flatMap(a=>[a[1],a[2]]));
 return `<h3>Nhập (xanh) và xuất (cam), 12 tháng</h3><div class="tb" style="display:flex;gap:8px;align-items:flex-end;padding:12px">${m.map(([d,a,b])=>`<div style="flex:1;min-width:44px;text-align:center" title="${d}: nhập ${a}, xuất ${b}"><div style="display:flex;gap:2px;align-items:flex-end;justify-content:center;height:140px">${[[a,'#2563b8'],[b,'#d97706']].map(([v,c])=>`<i style="width:14px;height:${v/max*100}%;background:${c}"></i>`).join('')}</div><small>${d.slice(5)}/${d.slice(2,4)}<br>${a} | ${b}</small></div>`).join('')}</div>`}
new MutationObserver(()=>box.querySelectorAll('.tb table').forEach(t=>{const h=[...t.querySelectorAll('th')].map(x=>x.textContent);t.querySelectorAll('tr').forEach(r=>[...r.querySelectorAll('td')].forEach((c,i)=>c.dataset.l=c.colSpan>1?'':h[i]))})).observe(box,{childList:true,subtree:true});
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
function catalog(){return `<div class="g" id="cf">${DF.map(f=>inp(...f)).join('')}</div><p><button class="on" data-a="save">Lưu mã</button> <button data-a="tpl">Tải file mẫu</button> <button data-a="xdm">Xuất Excel danh mục</button> Nhập danh mục hoặc phiếu nhập từ Excel: <input type="file" id="file" accept=".xlsx,.xls,.csv" style="width:auto"></p>`+table([...DF.map(f=>f[1].replace(' *','')),''],Object.entries(D.dm||{}).map(([k,x])=>`<tr>${DF.map(([f])=>`<td>${esc(x[f])}</td>`).join('')}<td><button data-a="edit" data-id="${esc(k)}">Sửa</button></td></tr>`))}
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
const sel=new Set();
function printDoc(css,html,done){const w=open('');if(!w)return alert('Hãy cho phép cửa sổ bật lên để in');w.document.write(`<meta charset="utf-8"><style>body{font-family:sans-serif;margin:0}${css}</style>${html}`);w.document.close();setTimeout(()=>{w.print();done?.()},400)}
function slip(no){const r=logs().filter(x=>x.no===no),h=r[0],out=h.type==='Xuất';
 printDoc('body{padding:12mm}table{width:100%;border-collapse:collapse}td,th{border:1px solid #000;padding:6px}.ky{display:flex;justify-content:space-around;margin-top:30px;height:90px}',`<h2>PHIẾU ${out?'XUẤT':'NHẬP'} KHO THÀNH PHẨM</h2><p>Số: ${esc(no)}<br>Ngày: ${new Date(h.at).toLocaleString('vi-VN')}<br>Người ${out?'nhận':'giao'}: ${esc(h.party)}<br>Ghi chú: ${esc(h.note)}</p><table><tr><th>Mã</th><th>Số lô</th><th>Số lượng</th><th>Kg</th></tr>${r.map(x=>`<tr><td>${esc(x.code)}</td><td>${esc(x.lot)}</td><td>${x.qty}</td><td>${x.kg}</td></tr>`).join('')}<tr><th colspan="2">Tổng</th><th>${num(r.reduce((a,x)=>a+x.qty,0))}</th><th>${num(r.reduce((a,x)=>a+x.kg,0))}</th></tr></table><div class="ky"><b>Người lập</b><b>Người ${out?'nhận':'giao'}</b><b>Thủ kho</b></div>`)}
function dash(){const a=lots().map(x=>x[1]).filter(x=>x.qty>0),L=logs(),today=day(Date.now());
 const vouchers=t=>new Set(L.filter(x=>x.type===t&&day(x.at)===today).map(x=>x.no)).size;
 const k=[['Mã thành phẩm',new Set(a.map(x=>x.code.toUpperCase())).size],['Tổng số lượng',num(a.reduce((s,x)=>s+x.qty,0))],['Lô đang tồn',a.length],['Tổng kg',num(a.reduce((s,x)=>s+x.kg,0))],['Phiếu nhập hôm nay',vouchers('Nhập')],['Phiếu xuất hôm nay',vouchers('Xuất')],['Giá trị tồn (đ)',a.reduce((s,x)=>s+x.qty*(+x.price||0),0).toLocaleString('vi-VN')],['Lô chờ QC',a.filter(x=>x.qc==='Chờ QC').length],['Lô tồn lâu',a.filter(x=>age(x.at)>cfg.old).length]];
 const now=new Date(),Y0=now.getFullYear(),M0=now.getMonth(),span=(n,f)=>[...Array(n)].map((_,i)=>day(f(i)));
 const keys=rg==='7'?span(7,i=>Date.now()-(6-i)*864e5):rg==='m'?span(now.getDate(),i=>new Date(Y0,M0,i+1)):rg==='p'?span(new Date(Y0,M0,0).getDate(),i=>new Date(Y0,M0-1,i+1)):span(M0+1,i=>new Date(Y0,i,1)).map(d=>d.slice(0,7));
 const days=keys.map(d=>{const sum=t=>num(L.filter(x=>x.type===t&&day(x.at).startsWith(d)).reduce((s,x)=>s+x.qty,0));return[d,sum('Nhập'),sum('Xuất')]});
 const yd=day(Date.now()-864e5),trend=l=>{const t={'Phiếu nhập hôm nay':'Nhập','Phiếu xuất hôm nay':'Xuất'}[l];if(!t)return'';const d=vouchers(t)-new Set(L.filter(x=>x.type===t&&day(x.at)===yd).map(x=>x.no)).size;return `<small>${d>0?'↑ +':d<0?'↓ ':''}${d} so với hôm qua</small>`};
 const by={};a.forEach(x=>by[x.code]=num((by[x.code]||0)+x.qty));const top=Object.entries(by).sort((x,y)=>y[1]-x[1]).slice(0,8);
 const m=Math.max(1,...days.flatMap(d=>[d[1],d[2]])),X=i=>40+i*560/Math.max(1,days.length-1),Y=v=>170-v/m*150;
 const line=(n,c)=>`<polyline fill="none" stroke="${c}" stroke-width="2.5" points="${days.map((d,i)=>X(i)+','+Y(d[n])).join(' ')}"/>`+days.map((d,i)=>`<circle cx="${X(i)}" cy="${Y(d[n])}" r="3.5" fill="${c}"><title>${d[0]}: ${d[n]}</title></circle>`).join('');
 const C=['#2563EB','#10B981','#F59E0B','#172744','#EF4444','#94A3B8'],all=Object.entries(by).sort((x,y)=>y[1]-x[1]),pie=all.slice(0,5),rest=num(all.slice(5).reduce((s,x)=>s+x[1],0));if(rest)pie.push(['Khác',rest]);
 const sum=pie.reduce((s,x)=>s+x[1],0)||1;let at=0;const stops=pie.map(([,v],i)=>`${C[i]} ${at/sum*100}% ${(at+=v)/sum*100}%`).join();
 const wait=a.filter(x=>x.qc==='Chờ QC').length,old=a.filter(x=>age(x.at)>cfg.old).length,go=(v,t)=>`<button data-a="v" data-id="${v}">${t}</button>`;
 return `<div class="kpis">${k.map(([l,v])=>`<div>${l}<b>${v}</b>${trend(l)}</div>`).join('')}</div><div class="charts"><section><h3>Nhập, xuất (số lượng)</h3><div class="seg">${[['7','7 ngày'],['m','Tháng này'],['p','Tháng trước'],['y','Năm nay']].map(([v,t])=>`<button data-rg="${v}" class="${rg===v?'on':''}">${t}</button>`).join('')}</div><p><i style="--c:#2563EB"></i>Nhập <i style="--c:#10B981"></i>Xuất</p><svg class="ln" viewBox="0 0 620 195" role="img" aria-label="Biểu đồ nhập xuất">${[0,.5,1].map(f=>`<line x1="40" x2="600" y1="${Y(m*f)}" y2="${Y(m*f)}" stroke="#94a3b844"/><text x="0" y="${Y(m*f)+4}">${num(m*f)}</text>`).join('')}${line(1,C[0])}${line(2,C[1])}${days.map((d,i)=>i%Math.ceil(days.length/7)?'':`<text x="${X(i)-14}" y="190">${d[0].length>7?d[0].slice(8)+'/'+d[0].slice(5,7):'T'+d[0].slice(5)}</text>`).join('')}</svg></section><section><h3>Cơ cấu tồn theo số lượng</h3>${pie.length?`<div class="donut" style="background:conic-gradient(${stops})"></div>${pie.map(([c,v],i)=>`<p><i style="--c:${C[i]}"></i>${esc(c)}<b>${Math.round(v/sum*1000)/10}%</b></p>`).join('')}`:'<p>Chưa có hàng tồn</p>'}</section></div><section class="todo"><h3>Cần xử lý</h3><p>${wait} lô chờ QC ${go('ton','Mở tồn kho')}</p><p>${old} lô tồn trên ${cfg.old} ngày ${go('ton','Mở tồn kho')}</p></section>`}
function excel(){const wb=XLSX.utils.book_new();[['Ton kho',lots().map(x=>x[1])],['Lich su',logs()]].forEach(([n,r])=>XLSX.utils.book_append_sheet(wb,XLSX.utils.json_to_sheet(r.map(x=>({...x,at:new Date(x.at).toLocaleString('vi-VN')}))),n));XLSX.writeFile(wb,'kho-thanh-pham.xlsx')}
box.addEventListener('click',e=>{const th=e.target.closest('.tb th');if(th&&th.textContent.trim()&&!th.querySelector('input,button'))sortBy(th)});
new MutationObserver(()=>labelCells()).observe(box,{childList:true,subtree:true});
addEventListener('keydown',e=>{const f=box.querySelector('#q');if(!box.hidden&&f&&(e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();f.focus()}});
box.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset,stop=()=>e.stopPropagation();
 if(d.rg){stop();rg=d.rg;draw()}else if('move'in d){stop();move()}else if(d.pg){stop();page+=+d.pg;paginate()}else if('clear'in d){stop();flt={};tf=tt='';page=1;draw()}
 else if('go'in d){stop();q=d.go;flt={};tf=tt=stf='';page=1;view='ton';draw()}else if('bell'in d){stop();view='dash';draw()}
 else if(d.a==='xls'){stop();proExcel([['Ton kho','AOMAGA - Tồn kho thành phẩm',lots().map(x=>x[1])],['Lich su','AOMAGA - Lịch sử giao dịch',logs()]],'kho-thanh-pham.xlsx').catch(x=>alert(x.message))}
 else if(d.a==='v')page=1},true);
box.addEventListener('input',e=>{if(e.target.closest('.gs'))find(e.target.value)});
box.addEventListener('change',e=>{const t=e.target,d=t.dataset;if(d.f){flt[d.f]=t.value;page=1;draw()}else if(d.d){d.d==='tf'?tf=t.value:tt=t.value;page=1;draw()}else if(d.c){cfg[d.c]=Math.max(1,+t.value||cfg[d.c]);try{localStorage.setItem('fg_cfg',JSON.stringify(cfg))}catch(x){}}});
box.onclick=e=>{const b=e.target.closest('[data-a]');if(!b)return;const{a,id}=b.dataset;if(more(a,id))return;if(a==='v'||a==='close'||a==='ct')stopCam();
 if(a==='close'){box.hidden=true;document.fullscreenElement&&document.exitFullscreen();location.hash.startsWith('#tp=')&&history.replaceState(null,'',location.pathname+location.search)}else if(a==='zoom')b.requestFullscreen?.();else if(a==='del'){if(confirm('Xóa ảnh này?'))imgRef(cur).child(id).remove().catch(x=>alert(x.message))}else if(a==='who')askName();else if(a==='bk')download();else if(a==='tv'){view='dash';draw();box.requestFullscreen?.()}else if(a==='v'){view=id;pend=uid();draw()}else if(a==='add')box.querySelector('#ls').insertAdjacentHTML('beforeend',line());
 else if(a==='in')receive();else if(a==='ct'){cur=id;view='ct';watch(id);draw()}else if(a==='save')save();else if(a==='tpl')template();else if(a==='edit'){const x=D.dm[id];$$('#cf [data-k]').forEach(i=>i.value=x[i.dataset.k]||'')}else if(a==='qc'||a==='move')change(a,id);else if(a==='kk')propose();else if(a==='ok'||a==='no')decide(id,a==='ok');else if(a==='xbc'){const w=XLSX.utils.book_new();XLSX.utils.book_append_sheet(w,XLSX.utils.json_to_sheet(rows()),'NXT');XLSX.writeFile(w,'nhap-xuat-ton_'+from+'_'+to+'.xlsx')}else if(a==='out')issue();else if(a==='qr'){sel.clear();sel.add(id);view='ps';stopCam();draw()}else if(a==='bulk'){view='ps';draw()}else if(a==='slip')slip(id);else if(a==='xls')excel()};
box.onkeydown=e=>{if(e.key==='Enter'&&e.target.id==='scan')got(e.target.value)};
box.onchange=e=>{const t=e.target,{o,f}=t.dataset;if(o||f||t.id==='onlynew'){if(t.id==='onlynew')onlyNew=t.checked;else if(f)O.f=Object.keys(FL).filter(k=>k===f?t.checked:O.f.includes(k));else if(o==='size'){if(t.value)[O.w,O.h]=t.value.split('x').map(Number)}else if(o==='tpl')O.tpl=t.value;else O[o]=clamp(t.value,...{w:[20,210],h:[15,297],copies:[1,200],per:[1,2],scale:[.5,2],border:[0,1]}[o]);try{localStorage.setItem('fg_label',JSON.stringify(O))}catch(e){}draw();return}if(t.id==='qrimg'){photo(t.files[0]);return}if(['h1','h2','stf','srt'].includes(t.id)){if(t.id==='h1')h1=t.value;else if(t.id==='h2')h2=t.value;else if(t.id==='stf')stf=t.value;else srt=t.value;draw();return}if(t.id==='them'){upload(cur,[...t.files]);return}if(t.id==='tf'||t.id==='tt'){if(t.id==='tf')tf=t.value;else tt=t.value;draw();return}if(t.id==='bkf'){if(t.files[0])restore(t.files[0]);return}if(t.id==='file'){if(t.files[0])importFile(t.files[0]);return}
 if(view==='nhap'&&t.dataset.k==='code'){const x=D.dm?.[key(t.value,'')];if(x)t.closest('.ln').querySelectorAll('[data-k]').forEach(i=>{if(i!==t&&x[i.dataset.k])i.value=x[i.dataset.k]});return}if(t.dataset.s){t.checked?sel.add(t.dataset.s):sel.delete(t.dataset.s);if(view==='ps')draw();return}if(e.target.id==='from'||e.target.id==='to'){if(e.target.id==='from')from=e.target.value;else to=e.target.value;draw()}};
box.oninput=e=>{if(e.target.id==='lf'){const v=e.target.value.toLowerCase(),sl=box.querySelector('[data-k=id]');sl.innerHTML=lots().filter(([,x])=>x.qty>0&&x.qc==='Đạt'&&[x.code,x.lot,x.cus,x.order].join(' ').toLowerCase().includes(v)).map(([k,x])=>`<option value="${esc(k)}">${esc([x.code,x.lot,x.cus,x.order].join(' | '))} (tồn ${x.qty})</option>`).join('');return}
 if(e.target.id==='q'){q=e.target.value;box.querySelector('#res').innerHTML=view==='ton'?stock():hist()}
 else if(view==='nhap'&&e.target.closest('#ls')){const r=$$('.ln').map(read);box.querySelector('#sum').textContent=`Tổng SL ${num(r.reduce((s,x)=>s+ +x.qty,0))}, tổng ${num(r.reduce((s,x)=>s+ +x.kg,0))} kg`}};
function open_(){
 if(!ref||!role)return alert('Hãy đăng nhập trước');
 box.hidden=false;draw();
 subscribe()
}
!openMode&&firebase.apps.length&&firebase.auth().onAuthStateChanged(u=>{if(!u){R?.off();R=null;D={};box.hidden=true}});
const fab=document.createElement('button');fab.innerHTML='<i data-lucide="warehouse"></i><span>Kho thành phẩm</span>';fab.onclick=()=>{document.body.classList.remove('open');open_()};
const mount=()=>{const n=document.getElementById('nav');if(n&&n.children.length&&!n.contains(fab))n.append(fab),globalThis.lucide?.createIcons()};
new MutationObserver(mount).observe(document.getElementById('nav'),{childList:true});mount();
if(typeof module==='object')module.exports={importRows};
const m=location.hash.match(/^#tp=(.+)/);if(m){cur=decodeURIComponent(m[1]);view='ct';const t=setInterval(()=>{if(ref&&role){clearInterval(t);watch(cur);open_()}},800)}
})();
