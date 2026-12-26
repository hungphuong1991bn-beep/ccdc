'use strict';
// AOMAGA CCDC ENTERPRISE – Tổng hợp Nhập - Xuất - Tồn và Sổ chi tiết (V4.6)
// Chỉ ĐỌC db.lots và db.log, không ghi gì vào dữ liệu. Dùng: db, esc, $, report (excel.js), me.

const NXT={from:'',to:'',kho:'',q:'',zero:false,open:new Set()};
const NXT_LOG_OUT=['Hỏng','Mất','Thanh lý'];
const nf2=n=>(Math.round(n*100)/100).toLocaleString('vi-VN',{minimumFractionDigits:2,maximumFractionDigits:2});
const nxtFmt=n=>`<span class="${n<0?'neg':''}">${nf2(n)}</span>`;
const th=n=>Math.round(n*1000);           // cộng bằng số nguyên phần nghìn để không lệch số lẻ
const unth=n=>n/1000;
function nxtISO(t){const m=String(t||'').match(/(\d{1,2})\/(\d{1,2})\/(\d{4})/);return m?`${m[3]}-${m[2].padStart(2,'0')}-${m[1].padStart(2,'0')}`:null}
const nxtVN=iso=>iso?iso.split('-').reverse().join('/'):'';

// Đổi nhật ký thành các dòng nhập/xuất theo thứ tự ghi sổ
function nxtEvents(){
  const info={},cur={},ev=[],bad={noDate:0,dec3:0};
  db.log.forEach(l=>{if(l.x&&!info[l.code])info[l.code]=l.x});
  const itemOf=code=>{const x=db.lots[code]||info[code]||{};return {name:x.name||'(không rõ tên)',nvl:x.nvl!=null?String(x.nvl):'',unit:x.unit||''}};
  const keyOf=it=>[it.name,it.nvl,it.unit].join('\u241F');
  const khoNow=code=>{const lot=db.lots[code];return cur[code]??(lot&&cur[lot.parent])??lot?.loc??''};
  db.log.forEach((l,i)=>{
    const date=nxtISO(l.t),it=itemOf(l.code),k=keyOf(it),q=+l.qty||0;
    const push=(d,kho,text,xfer)=>{if(!d)return;if(!date){bad.noDate++;return}if(Math.abs(d*1000-Math.round(d*1000))>1e-6)bad.dec3++;ev.push({i,date,code:l.code,k,it,kho,d,type:l.type,text,xfer:!!xfer})};
    switch(l.type){
      case 'Nhập':cur[l.code]=l.loc;push(q,l.loc,'Nhập kho'+(l.loc?': '+l.loc:''));break;
      case 'Tồn đầu kỳ':cur[l.code]=l.loc;push((+l.after||0)-(+l.before||0),l.loc,'Tồn đầu kỳ (import)'+(l.loc?': '+l.loc:''));break;
      case 'Trả':cur[l.code]=l.loc;push(q,l.loc,'Nhận trả'+(l.to?' từ '+l.to:'')+(l.loc?' về '+l.loc:''));break;
      case 'Xuất':push(-q,khoNow(l.code),'Xuất'+(l.loc?' đến '+l.loc:''));break;
      case 'Xóa':push(-q,khoNow(l.code),'Xóa tem: '+(l.loc||''));break;
      case 'Kiểm kê':cur[l.code]=l.loc;push((+l.after||0)-(+l.before||0),l.loc,'Chênh lệch kiểm kê (sổ '+l.before+' → thực tế '+l.after+')');break;
      case 'Điều chỉnh':cur[l.code]=l.loc;push((+l.after||0)-(+l.before||0),l.loc,'Điều chỉnh do nhập sai (sổ '+l.before+' → '+l.after+')'+(l.to?': '+l.to:''));break;
      case 'Tách':cur[l.code]=l.loc||cur[l.code];break;                       // tách tem: tổng không đổi, không tính
      case 'Điều chuyển':{
        const p=String(l.loc||'').split('→'),a=(p[0]||'').split(' / ')[0].trim(),b=(p[1]||'').split(' / ')[0].trim();
        if(b)cur[l.code]=b;
        if(a&&b&&a!==b){push(-q,a,'Chuyển đi kho '+b,true);push(q,b,'Nhận chuyển từ kho '+a,true)}
        break}
      default:if(NXT_LOG_OUT.includes(l.type))push(-q,khoNow(l.code),l.type+(l.loc?': '+l.loc:'')+(l.from?' ('+l.from+')':''));
    }
  });
  return {ev,bad};
}
// Lọc theo kho, tính tồn đầu / nhập / xuất / tồn cuối cho từng vật tư
function nxtCompute(){
  const {ev,bad}=nxtEvents(),kho=NXT.kho,from=NXT.from,to=NXT.to,q=NXT.q.trim().toLowerCase();
  const khos=[...new Set(ev.map(e=>e.kho).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'vi',{numeric:true}));
  const use=ev.filter(e=>kho?e.kho===kho:!e.xfer);
  const items={};
  use.forEach(e=>{
    const it=items[e.k]=items[e.k]||{k:e.k,...e.it,open:0,in:0,out:0,codes:new Set(),ev:[]};
    it.codes.add(e.code);const d=th(e.d);
    if(from&&e.date<from)it.open+=d;
    else if(!to||e.date<=to){if(d>0)it.in+=d;else it.out+=-d;it.ev.push(e)}
  });
  let list=Object.values(items).map(it=>({...it,close:it.open+it.in-it.out}));
  if(q)list=list.filter(it=>[it.name,it.nvl,...it.codes].join(' ').toLowerCase().includes(q));
  if(!NXT.zero)list=list.filter(it=>it.open||it.in||it.out||it.close);
  list.sort((a,b)=>a.name.localeCompare(b.name,'vi',{numeric:true})||a.nvl.localeCompare(b.nvl,'vi',{numeric:true})||a.unit.localeCompare(b.unit,'vi'));
  // nhóm cây: Mặt hàng (tên) > Mã NVL. Tổng nhóm cộng riêng từng ĐVT.
  const groups=[];
  list.forEach(it=>{let g=groups.find(x=>x.name===it.name);if(!g)groups.push(g={name:it.name,items:[]});g.items.push(it)});
  groups.forEach(g=>{g.id=g.name;g.units={};g.items.forEach(it=>{const u=g.units[it.unit]=g.units[it.unit]||{open:0,in:0,out:0,close:0};['open','in','out','close'].forEach(f=>u[f]+=it[f])})});
  return {groups,list,khos,bad};
}
const nxtItemName=it=>it.name;
const nxtMa=it=>it.nvl||'—';

function nxtRows(){
  const {groups,khos,bad}=nxtCompute(),cell=(f,g)=>Object.values(g.units).map(u=>`<div>${nxtFmt(unth(u[f]))}</div>`).join('');
  let h='';
  groups.forEach(g=>{
    const open=NXT.open.has(g.id),single=g.items.length===1;
    const unitsL=Object.keys(g.units).map(u=>`<div>${esc(u||'—')}</div>`).join('');
    if(single){const it=g.items[0];h+=nxtLeaf(it,'');return}
    h+=`<tr class="nxt-g" data-act="nxt-toggle" data-g="${esc(g.id)}"><td data-l="Mã số"></td><td data-l="Mặt hàng"><b class="caret">${open?'▾':'▸'}</b> <b>${esc(g.name)}</b> <small class="mute">(${g.items.length})</small></td><td data-l="ĐVT">${unitsL}</td>`+
      ['open','in','out','close'].map((f,i)=>`<td class="r" data-l="${['Tồn đầu kỳ','Nhập','Xuất','Tồn cuối kỳ'][i]}"><b>${cell(f,g)}</b></td>`).join('')+'</tr>';
    g.items.forEach(it=>{h+=nxtLeaf(it,`nxt-c ${open?'':'hid'}" data-p="${esc(g.id)}`)});
  });
  return {html:h||'<tr><td colspan="7" class="mute" style="padding:18px">Không có vật tư phát sinh trong điều kiện lọc.</td></tr>',khos,bad,groups};
}
function nxtLeaf(it,cls){
  return `<tr class="nxt-i ${cls}" data-act="nxt-ledger" data-k="${esc(it.k)}"><td data-l="Mã số">${esc(nxtMa(it))}</td><td data-l="Mặt hàng">${cls?'<span class="ind"></span>':''}${esc(nxtItemName(it))}</td><td data-l="ĐVT">${esc(it.unit)}</td>`+
   [it.open,it.in,it.out,it.close].map((v,i)=>`<td class="r" data-l="${['Tồn đầu kỳ','Nhập','Xuất','Tồn cuối kỳ'][i]}">${nxtFmt(unth(v))}</td>`).join('')+'</tr>';
}
function nxtTable(){
  const r=nxtRows();
  const warn=[];
  if(NXT.from&&NXT.to&&NXT.from>NXT.to)warn.push('“Từ ngày” đang sau “Đến ngày”, hãy chọn lại.');
  if(r.bad.noDate)warn.push(`${r.bad.noDate} dòng nhật ký không đọc được ngày nên bị bỏ qua.`);
  if(r.bad.dec3)warn.push('Có số lượng lẻ quá 2 chữ số thập phân; hiển thị được làm tròn 2 chữ số.');
  return `${warn.map(w=>`<div class="nxt-warn">⚠ ${esc(w)}</div>`).join('')}<div class="wrap"><table class="nxt"><tr><th>Mã số</th><th>Mặt hàng</th><th>ĐVT</th><th class="r">Tồn đầu kỳ</th><th class="r">Nhập</th><th class="r">Xuất</th><th class="r">Tồn cuối kỳ</th></tr>${r.html}</table></div>`;
}
function nxtView(){
  const {khos}=nxtCompute();
  const kopt=['',...khos].map(k=>`<option value="${esc(k)}" ${k===NXT.kho?'selected':''}>${k?esc(k):'Tất cả kho'}</option>`).join('');
  return `<div class="box"><h3>Tổng hợp Nhập - Xuất - Tồn</h3>
  <div class="row filt nxt-f"><label>Từ ngày<input type="date" id="nf" value="${NXT.from}" onchange="nxtFilter()"></label><label>Đến ngày<input type="date" id="nt" value="${NXT.to}" onchange="nxtFilter()"></label>
  <label>Kho<select id="nk" onchange="nxtFilter()">${kopt}</select></label><label class="grow">Vật tư / mã<input id="nq" type="search" placeholder="Tên, Mã NVL, mã QR" value="${esc(NXT.q)}" oninput="nxtFilter()"></label></div>
  <div class="row"><button onclick="nxtAll(true)">Mở tất cả</button><button onclick="nxtAll(false)">Đóng tất cả</button><label class="chk1"><input type="checkbox" id="nz" ${NXT.zero?'checked':''} onchange="nxtFilter()"> Hiện cả dòng bằng 0</label><button onclick="nxtClear()">Xóa lọc</button><button class="go" onclick="nxtExport()">Xuất Excel</button></div>
  <small class="mute">Tồn đầu kỳ = tổng nhập − tổng xuất trước “Từ ngày”. Tồn cuối kỳ = Tồn đầu + Nhập − Xuất. Bấm một nhóm để mở/đóng, bấm một vật tư để xem sổ chi tiết.</small></div><div id="nxtbody">${nxtTable()}</div>`;
}
function nxtFilter(){NXT.from=$('nf').value;NXT.to=$('nt').value;NXT.kho=$('nk').value;NXT.q=$('nq').value;NXT.zero=$('nz').checked;$('nxtbody').innerHTML=nxtTable()}
function nxtClear(){Object.assign(NXT,{from:'',to:'',kho:'',q:'',zero:false});render()}
function nxtAll(on){NXT.open=on?new Set(nxtCompute().groups.map(g=>g.id)):new Set();$('nxtbody').innerHTML=nxtTable()}
const nxtPeriod=()=>`${NXT.from?'Từ '+nxtVN(NXT.from):'Từ đầu'}${NXT.to?' đến '+nxtVN(NXT.to):' đến nay'}${NXT.kho?', Kho: '+NXT.kho:', tất cả kho'}`;

// ---------- Sổ chi tiết của đúng 1 vật tư (cùng kho và khoảng ngày đang lọc) ----------
let NXTL=null;
function nxtLedgerData(k){
  // bỏ ô tìm kiếm tạm thời để tìm đúng vật tư theo khóa, nhưng giữ nguyên kho và khoảng ngày đang lọc
  const saveQ=NXT.q,saveZ=NXT.zero;NXT.q='';NXT.zero=true;const it=nxtCompute().list.find(x=>x.k===k);NXT.q=saveQ;NXT.zero=saveZ;
  if(!it)return null;
  const rows=[...it.ev].sort((a,b)=>a.date<b.date?-1:a.date>b.date?1:a.i-b.i);
  let run=it.open,tin=0,tout=0;
  const lines=rows.map(e=>{const d=th(e.d);run+=d;if(d>0)tin+=d;else tout+=-d;return {doc:e.code,date:e.date,text:e.text,in:d>0?d:0,out:d<0?-d:0,bal:run}});
  return {it,open:it.open,lines,tin,tout,close:run,summary:{in:it.in,out:it.out,close:it.close}};
}
function nxtLedgerHTML(L){
  const it=L.it;
  const body=`<tr class="b"><td></td><td></td><td data-l="Diễn giải">Tồn đầu kỳ</td><td></td><td></td><td class="r" data-l="Tồn">${nxtFmt(unth(L.open))}</td></tr>`+
    L.lines.map(r=>`<tr><td data-l="Số chứng từ">${esc(r.doc)}</td><td data-l="Ngày">${nxtVN(r.date)}</td><td data-l="Diễn giải">${esc(r.text)}</td><td class="r" data-l="Nhập">${r.in?nxtFmt(unth(r.in)):''}</td><td class="r" data-l="Xuất">${r.out?nxtFmt(unth(r.out)):''}</td><td class="r" data-l="Tồn">${nxtFmt(unth(r.bal))}</td></tr>`).join('')+
    `<tr class="b tot"><td></td><td></td><td data-l="Diễn giải">Cộng phát sinh / Tồn cuối kỳ</td><td class="r" data-l="Tổng nhập">${nxtFmt(unth(L.tin))}</td><td class="r" data-l="Tổng xuất">${nxtFmt(unth(L.tout))}</td><td class="r" data-l="Tồn cuối kỳ">${nxtFmt(unth(L.close))}</td></tr>`;
  const ok=L.tin===L.summary.in&&L.tout===L.summary.out&&L.close===L.summary.close;
  return `<div class="nxtp"><h3>SỔ CHI TIẾT VẬT TƯ</h3><div class="nxt-h"><b>${esc(nxtItemName(it))}</b><br>Mã số: ${esc(nxtMa(it))} · ĐVT: ${esc(it.unit||'—')}<br>${esc(nxtPeriod())}</div>
  <table class="nxt led"><tr><th>Số chứng từ</th><th>Ngày</th><th>Diễn giải</th><th class="r">Nhập</th><th class="r">Xuất</th><th class="r">Tồn</th></tr>${body}</table>
  ${ok?'':'<div class="nxt-warn">⚠ Số liệu sổ chi tiết không khớp bảng tổng hợp.</div>'}</div>`;
}
function nxtLedger(k){
  const L=nxtLedgerData(k);if(!L)return alert('Không tìm thấy vật tư trong điều kiện lọc hiện tại');
  NXTL=L;$('nxtd')?.remove();
  const d=document.createElement('dialog');d.id='nxtd';d.className='dlg nxtd';
  d.innerHTML=`${nxtLedgerHTML(L)}<p class="mute"><small>Số chứng từ: dữ liệu hiện chưa có số phiếu riêng nên hiển thị mã QR của tem phát sinh giao dịch.</small></p><menu><button onclick="nxtLedgerExport()">Xuất Excel</button><button onclick="nxtLedgerPrint()">In</button><button class="go" onclick="this.closest('dialog').close()">Đóng</button></menu>`;
  d.onclose=()=>{NXTL=null;d.remove()};document.body.append(d);d.showModal();
}
function nxtLedgerPrint(){
  if(!NXTL)return;
  $('print').innerHTML=nxtLedgerHTML(NXTL);
  let s=document.getElementById('lbpage');if(!s){s=document.createElement('style');s.id='lbpage';document.head.append(s)}
  s.textContent='@page{size:A4 portrait;margin:12mm}';
  setTimeout(()=>window.print(),100);
}
// ---------- Excel ----------
const q2=n=>Math.round(unth(n)*100)/100;
function nxtExport(){
  const {groups}=nxtCompute(),rows=[];
  groups.forEach(g=>{
    if(g.items.length>1)Object.entries(g.units).forEach(([u,t])=>rows.push(['','NHÓM: '+g.name,u,q2(t.open),q2(t.in),q2(t.out),q2(t.close)]));
    g.items.forEach(it=>rows.push([nxtMa(it)==='—'?'':nxtMa(it),(g.items.length>1?'    ':'')+nxtItemName(it),it.unit,q2(it.open),q2(it.in),q2(it.out),q2(it.close)]))});
  return report('nhap-xuat-ton',[{sheet:'NHẬP XUẤT TỒN',code:'NXT',title:'TỔNG HỢP NHẬP - XUẤT - TỒN VẬT TƯ',period:nxtPeriod(),numFmt:'#,##0.00',sign:true,
    head:['Mã số','Mặt hàng','ĐVT','Tồn đầu kỳ','Nhập','Xuất','Tồn cuối kỳ'],rows}]);
}
function nxtLedgerExport(){
  const L=NXTL;if(!L)return;
  const rows=[['','','Tồn đầu kỳ','','',q2(L.open)],...L.lines.map(r=>[r.doc,nxtVN(r.date),r.text,r.in?q2(r.in):'',r.out?q2(r.out):'',q2(r.bal)]),['','','Cộng phát sinh / Tồn cuối kỳ',q2(L.tin),q2(L.tout),q2(L.close)]];
  return report('so-chi-tiet',[{sheet:'SỔ CHI TIẾT',code:'SCT',title:'SỔ CHI TIẾT VẬT TƯ: '+nxtItemName(L.it)+' (Mã số '+nxtMa(L.it)+', ĐVT '+(L.it.unit||'—')+')',period:nxtPeriod(),numFmt:'#,##0.00',
    head:['Số chứng từ','Ngày','Diễn giải','Nhập','Xuất','Tồn'],rows}]);
}
document.addEventListener('click',e=>{
  const b=e.target.closest('[data-act^="nxt-"]');if(!b)return;
  if(b.dataset.act==='nxt-toggle'){const id=b.dataset.g;NXT.open.has(id)?NXT.open.delete(id):NXT.open.add(id);$('nxtbody').innerHTML=nxtTable()}
  else if(b.dataset.act==='nxt-ledger')nxtLedger(b.dataset.k);
});
