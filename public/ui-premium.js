'use strict';
(()=>{
const $=id=>document.getElementById(id);
const make=(h)=>{const t=document.createElement('template');t.innerHTML=h;return t.content.firstChild};
const icons=()=>window.lucide&&lucide.createIcons();
const gh=make('<div id="gh"><button id="gsync" title="Đồng bộ lại"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a9 9 0 0 1-15 6.7L3 16m0 5v-5h5M3 12a9 9 0 0 1 15-6.7L21 8m0-5v5h-5"/></svg><span></span></button><button id="gbell" title="Kiểm tra cập nhật" aria-label="Kiểm tra cập nhật"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9M10.3 21a1.9 1.9 0 0 0 3.4 0"/></svg></button><button id="guser" title="Tài khoản"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3a5 5 0 1 1 0 10 5 5 0 0 1 0-10zM4 21a8 8 0 0 1 16 0"/></svg><span></span></button></div>');
$('top').append(gh);
$('gsync').onclick=()=>{if(window.firebase?.apps.length){firebase.database().goOffline();firebase.database().goOnline()}};
$('gbell').onclick=()=>window.checkUpdate?.(true);
// Tài khoản: mở sidebar, nơi có Đăng xuất và Sao lưu
$('guser').onclick=()=>void(document.querySelector('#side .acct')?.setAttribute('open',''))||document.body.classList[innerWidth>800?'remove':'add'](innerWidth>800?'mini':'open');
const copy=()=>{
  const s=$('st'),b=$('gsync');b.querySelector('span').textContent=s.textContent||'Chưa kết nối';
  b.className=/Lỗi|Mất/.test(s.textContent)?'bad':/Đang|Chờ|^$/.test(s.textContent)?'warn':'';
  $('guser').querySelector('span').textContent=$('who').querySelector('.mail')?.textContent||'Tài khoản';
};
[$('st'),$('who')].forEach(e=>new MutationObserver(copy).observe(e,{childList:true,subtree:true,characterData:true}));
copy();icons();
// Banner phiên bản, nội dung lấy từ version.json
fetch('version.json',{cache:'no-store'}).then(r=>r.json()).then(v=>{
  const key='ccdc-banner';let seen;try{seen=localStorage.getItem(key)}catch{}
  const id=v.version+'-'+v.build;if(seen===id)return;
  const d=make('<div id="gban" role="status"><span></span><button>Xem chi tiết</button><button aria-label="Đóng">✕</button></div>');
  const t=d.querySelector('span'),[more,close]=d.querySelectorAll('button');
  t.textContent='Phiên bản '+v.version+': '+v.releaseNotes;
  more.onclick=()=>{t.textContent='Phiên bản '+v.version+' ('+v.releaseDate+'): '+(v.notes||[]).join('; ');more.remove()};
  close.onclick=()=>{d.remove();try{localStorage.setItem(key,id)}catch{}};
  $('app').before(d);
}).catch(()=>{});
})();

// ---------- Tổng quan: biểu đồ nhập – xuất – tồn và phân bổ trạng thái (dữ liệu thật) ----------
(()=>{
let days=30;
const app=document.getElementById('app');
const fmt=v=>v.toLocaleString('vi-VN',{maximumFractionDigits:3});
const day=d=>d.getFullYear()*10000+(d.getMonth()+1)*100+d.getDate();
const keyOf=t=>{const m=String(t).match(/(\d{1,2})\/(\d{1,2})\/(\d{4})/);return m?m[3]*10000+m[2]*100+ +m[1]:0};
function series(){
  const L=lots(),now=L.reduce((a,x)=>a+(x.qty>0?x.qty:0),0);
  const dates=Array.from({length:days},(_,i)=>{const d=new Date();d.setDate(d.getDate()-days+1+i);return d});
  const by={};db.log.forEach(l=>{const k=keyOf(l.t),o=by[k]||(by[k]={in:0,out:0,net:0});
    if(l.type==='Nhập'||l.type==='Tồn đầu kỳ')o.in+=+l.qty||0;
    if(l.type==='Xuất')o.out+=+l.qty||0;
    o.net+=(+l.after||0)-(+l.before||0)});
  // Tồn từng ngày: tính ngược từ tồn hiện tại theo thay đổi trước/sau của giao dịch
  let s=now;const stock=[];
  for(let i=days-1;i>=0;i--){stock[i]=s;s-=by[day(dates[i])]?.net||0}
  return {dates,in:dates.map(d=>by[day(d)]?.in||0),out:dates.map(d=>by[day(d)]?.out||0),stock:stock.some(v=>v<-1e-6)?null:stock};
}
function paint(box,d){
  const W=Math.max(280,box.clientWidth),H=300,l=52,r=12,n=d.dates.length,step=(W-l-r)/n,X=i=>l+step*(i+.5);
  const lab=i=>d.dates[i].getDate()+'/'+(d.dates[i].getMonth()+1);
  const nice=v=>{const p=10**Math.floor(Math.log10(v));return [1,2,5,10].find(k=>k*p>=v)*p};
  const short=v=>v.toLocaleString('vi-VN',{notation:'compact',maximumFractionDigits:1});
  const grid=(max,top,h)=>[0,.5,1].map(f=>`<line x1="${l}" x2="${W-r}" y1="${top+h-f*h}" y2="${top+h-f*h}" class="bd-grid"/><text x="${l-8}" y="${top+h-f*h+4}" text-anchor="end">${short(max*f)}</text>`).join('');
  let g='';
  if(d.stock){
    const max=nice(Math.max(1,...d.stock)),Y=v=>24+96-v/max*96,pts=d.stock.map((v,i)=>X(i)+','+Y(v)).join(' ');
    g+=`<text x="0" y="12" class="bd-t">Tồn kho cuối ngày</text>${grid(max,24,96)}<polygon points="${X(0)},120 ${pts} ${X(n-1)},120" fill="#0d9488" opacity=".12"/><polyline points="${pts}" fill="none" stroke="#0d9488" stroke-width="2.5"/>`;
  }else g+='<text x="0" y="60">Không đủ lịch sử để tính đường tồn kho</text>';
  const max=nice(Math.max(1,...d.in,...d.out)),bw=Math.max(1.5,Math.min(14,step*.36)),base=266;
  g+=`<text x="0" y="148" class="bd-t">Nhập và xuất trong ngày</text>${grid(max,166,100)}`;
  d.dates.forEach((_,i)=>[[d.in[i],'#10B981',-bw],[d.out[i],'#F59E0B',0]].forEach(([v,c,o])=>{if(v)g+=`<rect x="${X(i)+o}" y="${base-v/max*100}" width="${bw}" height="${v/max*100}" rx="2" fill="${c}"/>`}));
  const every=Math.ceil(n/Math.max(2,Math.floor((W-l-r)/48)));
  for(let i=n-1;i>=0;i-=every)g+=`<text x="${X(i)}" y="290" text-anchor="middle">${lab(i)}</text>`;
  g+=`<line class="bd-cur" y1="24" y2="266" visibility="hidden"/>`;
  box.innerHTML=`<svg class="bd-svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Biểu đồ nhập, xuất, tồn">${g}</svg>`;
  const svg=box.firstChild,cur=svg.querySelector('.bd-cur'),tip=box.parentElement.querySelector('.bd-tip');
  const show=i=>{tip.textContent=`Ngày ${lab(i)}: Nhập ${fmt(d.in[i])}, Xuất ${fmt(d.out[i])}`+(d.stock?`, Tồn ${fmt(d.stock[i])}`:'')};
  svg.onpointermove=svg.onpointerdown=e=>{const i=Math.max(0,Math.min(n-1,Math.floor((e.clientX-svg.getBoundingClientRect().left-l)/step)));show(i);cur.setAttribute('x1',X(i));cur.setAttribute('x2',X(i));cur.setAttribute('visibility','visible')};
  show(n-1);
}
function lineChart(d){
  const sum=a=>a.reduce((x,y)=>x+y,0);
  return `<div class="bd-sum">${[['Tổng nhập',sum(d.in),'#10B981'],['Tổng xuất',sum(d.out),'#F59E0B'],['Tồn hiện tại',d.stock?d.stock[d.stock.length-1]:null,'#0d9488']].map(([k,v,c])=>`<span style="border-color:${c}">${k}<b>${v===null?'—':fmt(v)}</b></span>`).join('')}</div><p class="bd-tip" aria-live="polite"></p><div class="bd-plot"></div>`;
}
function donut(){
  const L=lots(),sum=f=>L.reduce((a,x)=>a+(f(x)||0),0),log=t=>db.log.reduce((a,l)=>a+(l.type===t?l.qty:0),0);
  const P=[['Trong kho','#10B981',sum(x=>x.qty>0?x.qty:0)],['Đang sử dụng','#0d9488',sum(x=>x.out?.left)],['Hỏng','#F59E0B',log('Hỏng')],['Mất','#EF4444',log('Mất')],['Thanh lý','#94A3B8',log('Thanh lý')]];
  const total=P.reduce((a,p)=>a+p[2],0);if(!total)return '<p class="empty">Chưa có dữ liệu</p>';
  let at=0;const arcs=P.map(([,c,v])=>{const p=v/total*100,h=`<circle r="15.915" cx="21" cy="21" fill="none" stroke="${c}" stroke-width="6" stroke-dasharray="${p} ${100-p}" stroke-dashoffset="${25-at}"/>`;at+=p;return h}).join('');
  return `<div class="dn"><svg viewBox="0 0 42 42">${arcs}<text x="21" y="22.5" text-anchor="middle" style="font-size:4.5px;font-weight:700">${fmt(total)}</text></svg><ul>${P.map(([n,c,v])=>`<li><i style="background:${c}"></i>${n}<b>${fmt(v)} (${fmt(Math.round(v/total*1000)/10)}%)</b></li>`).join('')}</ul></div>`;
}
function draw(){
  const at=app.querySelector('.d-kpis');
  if(tab!==0||!at||document.getElementById('gdash'))return;
  const data=series();
  const d=document.createElement('div');d.id='gdash';
  d.innerHTML=`<section class="box"><header><h3>Biến động nhập – xuất – tồn</h3><select aria-label="Khoảng thời gian">${[7,30,90].map(n=>`<option value="${n}" ${n===days?'selected':''}>${n} ngày</option>`).join('')}</select></header>${lineChart(data)}</section><section class="box"><h3>Phân bổ theo trạng thái</h3>${donut()}</section>`;
  d.querySelector('select').onchange=e=>{days=+e.target.value;d.remove();draw()};
  at.after(d);
  const plot=d.querySelector('.bd-plot');let w=0;
  new ResizeObserver(()=>{if(plot.clientWidth&&plot.clientWidth!==w){w=plot.clientWidth;paint(plot,data)}}).observe(plot);
}
new MutationObserver(draw).observe(app,{childList:true});
draw();
})();

// ---------- Tồn kho: KPI. Danh mục: tìm kiếm, lọc trạng thái, xem tồn ----------
(()=>{
const app=document.getElementById('app');
const fmt=v=>v.toLocaleString('vi-VN',{maximumFractionDigits:3});
const fold=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/gi,'d').toLowerCase();
function stockKpi(){
  const at=app.querySelector('.filt');
  if(!at||document.getElementById('gkpi'))return;
  const s=lots().filter(x=>x.qty>0);
  const d=document.createElement('div');d.id='gkpi';d.className='grid kpis';
  d.innerHTML=[['Tổng số lượng tồn',s.reduce((a,x)=>a+x.qty,0)],['Lô đang tồn',s.length],['Loại CCDC',new Set(s.map(x=>x.name)).size],['Lô chưa kiểm kê',s.filter(x=>!db.kk[x.code]).length]].map(([n,v])=>`<div class="box kpi">${n}<b>${fmt(v)}</b></div>`).join('');
  at.before(d);
}
function catalog(){
  const wrap=app.querySelector('.wrap');
  if(!wrap||document.getElementById('gcat'))return;
  const bar=document.createElement('div');bar.id='gcat';bar.className='row';
  bar.innerHTML='<input type="search" aria-label="Tìm danh mục" placeholder="Tìm tên, Mã NVL, đơn vị"><select aria-label="Trạng thái tồn"><option value="">Tất cả trạng thái</option><option value="in">Còn tồn</option><option value="out">Hết tồn</option></select><span role="status"></span>';
  wrap.before(bar);
  const rows=[...wrap.querySelectorAll('tr')].slice(1).filter(r=>r.querySelector('[data-l="Tổng tồn"]'));
  const [q,st]=bar.querySelectorAll('input,select'),count=bar.querySelector('span');
  rows.forEach(r=>{
    const cell=r.querySelector('[data-l="Tổng tồn"]'),empty=cell.textContent.trim()==='0',name=r.cells[0].textContent;
    r.dataset.find=fold(r.textContent);r.dataset.st=empty?'out':'in';
    const b=document.createElement('button');b.textContent='Xem tồn';b.className='gview';
    b.onclick=()=>{SQ=name;tab=2;sel='';render()};
    r.cells[0].append(' ',b);
    cell.insertAdjacentHTML('beforeend',` <span class="badge ${empty?'off':'in'}">${empty?'Hết tồn':'Còn tồn'}</span>`);
  });
  const run=()=>{
    const k=fold(q.value.trim()),on=k||st.value;let n=0;
    rows.forEach(r=>{const ok=r.dataset.find.includes(k)&&(!st.value||r.dataset.st===st.value);r.classList.toggle('gx',!ok);if(ok)n++;r.hidden=false});
    const p=wrap.nextElementSibling;if(p?.className==='pager')p.remove();
    if(!on)paginate();
    count.textContent=n+' / '+rows.length+' loại';
  };
  q.oninput=st.onchange=run;count.textContent=rows.length+' / '+rows.length+' loại';
}
const draw=()=>{if(tab===2)stockKpi();if(tab===3)catalog()};
new MutationObserver(draw).observe(app,{childList:true});draw();
})();

// ---------- Sửa số lượng nhập nhầm: luôn ghi lịch sử "Điều chỉnh" ----------
window.fixQty=code=>{
  if(!canEdit()||!ready())return;
  const x=db.lots[code],before=db;
  if(!x||x.deleted||x.out||!(x.qty>0))return alert('Chỉ sửa được tem đang còn trong kho');
  const d=document.createElement('dialog');
  d.innerHTML='<h3>Sửa số lượng</h3><p></p><label class="fld"><span>Số lượng đúng</span><input type="number" min="0.001" step="any" inputmode="decimal"></label><label class="fld"><span>Lý do (bắt buộc)</span><input type="text" maxlength="100"></label><p role="alert"></p><div class="row"><button data-k="no">Hủy</button><button class="go" data-k="ok">Lưu số lượng</button></div>';
  const [info,err]=d.querySelectorAll('p'),[num,why]=d.querySelectorAll('input');
  info.textContent=x.name+' ('+code+'). Số hiện tại: '+fmtQty(x.qty)+' '+x.unit;num.value=x.qty;
  d.onclose=()=>d.remove();
  d.querySelector('[data-k=no]').onclick=()=>d.close();
  d.querySelector('[data-k=ok]').onclick=async()=>{
    const q=round(+num.value),reason=why.value.trim();
    if(!(q>0))return err.textContent='Số lượng phải lớn hơn 0';
    if(q===x.qty)return err.textContent='Số lượng chưa thay đổi';
    if(!reason)return err.textContent='Nhập lý do sửa';
    if(db!==before)return err.textContent='Dữ liệu vừa thay đổi ở máy khác. Hãy đóng và mở lại.';
    if(!ready())return;
    d.close();
    const old=x.qty;x.qty=q;
    log('Điều chỉnh',code,round(Math.abs(q-old)),old,q,'',reason,x.loc);
    sel='';await done([]);
  };
  document.body.append(d);d.showModal();
};

// ---------- Xử lý tem, Kiểm kê, Nhập xuất tồn ----------
(()=>{
const app=document.getElementById('app');
function kiemKe(){
  const wrap=app.querySelector('.wrap');
  if(!wrap||document.getElementById('gkk')||document.getElementById('kkv'))return;
  const rows=[...wrap.querySelectorAll('tr')].slice(1).filter(r=>r.cells.length>=6);
  rows.forEach(r=>{
    const diff=r.cells[5].textContent.trim(),st=diff===''?'no':diff==='0'?'ok':'ng';
    r.dataset.st=st;
    r.cells[5].insertAdjacentHTML('beforeend',` <span class="badge ${st==='ok'?'in':st==='ng'?'off':'out'}">${{ok:'OK',ng:'NG',no:'Chưa đếm'}[st]}</span>`);
  });
  const bar=document.createElement('div');bar.id='gkk';bar.className='grid kpis';
  bar.innerHTML=[['','Tất cả lô'],['ok','Khớp (OK)'],['ng','Chênh lệch (NG)'],['no','Chưa đếm']].map(([k,n])=>`<button class="box kpi" data-f="${k}" aria-pressed="${!k}">${n}<b>${rows.filter(r=>!k||r.dataset.st===k).length}</b></button>`).join('');
  bar.onclick=e=>{
    const b=e.target.closest('button');if(!b)return;const f=b.dataset.f;
    bar.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b));
    rows.forEach(r=>{r.classList.toggle('gx',!!f&&r.dataset.st!==f);r.hidden=false});
    if(wrap.nextElementSibling?.className==='pager')wrap.nextElementSibling.remove();
    if(!f)paginate();
  };
  wrap.before(bar);
}
function nxt(){
  const at=app.querySelector('.nxt-f');
  if(!at||document.getElementById('gper'))return;
  const iso=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
  const n=new Date(),y=n.getFullYear(),m=n.getMonth();
  const bar=document.createElement('div');bar.id='gper';bar.className='row';
  [['Tháng này',new Date(y,m,1),n],['Tháng trước',new Date(y,m-1,1),new Date(y,m,0)],['Năm nay',new Date(y,0,1),n]].forEach(([label,a,b])=>{
    const btn=document.createElement('button');btn.textContent=label;
    btn.onclick=()=>{document.getElementById('nf').value=iso(a);document.getElementById('nt').value=iso(b);nxtFilter()};
    bar.append(btn);
  });
  at.before(bar);
}
const draw=()=>{if(app.dataset.tab!==String(tab))app.dataset.tab=tab;if(tab===6)kiemKe();if(tab===7)nxt()};
new MutationObserver(draw).observe(app,{childList:true});draw();
})();

// ---------- Dashboard mới ----------
(()=>{
const num=v=>fmtQty(+v.toFixed(3));
const top=(list,key)=>{const m={};list.forEach(x=>{const k=key(x);m[k]=(m[k]||0)+x.qty});return Object.entries(m).sort((a,b)=>b[1]-a[1]).slice(0,6)};
const bars=(title,data)=>`<section class="box"><h3>${title}</h3>${data.map(([n,v])=>`<div class="d-bar"><span>${esc(n)}</span><b>${num(v)}</b><i style="width:${v/data[0][1]*100}%"></i></div>`).join('')||'<p class="empty">Chưa có dữ liệu</p>'}</section>`;
const tbl=(title,head,rows,go)=>`<section class="box"><header><h3>${title}</h3><button onclick="tab=${go};sel='';render()">Xem tất cả</button></header><div class="d-scroll"><table><tr>${head.map(h=>`<th>${h}</th>`).join('')}</tr>${rows.map(r=>`<tr>${r.map(c=>`<td>${esc(c)}</td>`).join('')}</tr>`).join('')||`<tr><td colspan="${head.length}">Chưa có dữ liệu</td></tr>`}</table></div></section>`;
views[0]=()=>{
  const L=lots(),stock=L.filter(x=>x.qty>0),out=L.filter(x=>x.out);
  const total=t=>db.log.reduce((a,l)=>a+(l.type===t?l.qty:0),0);
  const kpi=[['Tồn kho',stock.reduce((a,x)=>a+x.qty,0),'#10B981',2],['Đang sử dụng',out.reduce((a,x)=>a+x.out.left,0),'#0d9488',5],['Loại CCDC',new Set(L.map(x=>x.name)).size,'#8B5CF6',3],['Lô chưa kiểm kê',stock.filter(x=>!db.kk[x.code]).length,'#F59E0B',6]];
  const sub=[['Tổng tem',allLots().length],['Tem đang bàn giao',out.length],['Hỏng',total('Hỏng')],['Mất',total('Mất')],['Thanh lý',total('Thanh lý')]];
  return `<div class="d-head"><div><h3>Tổng quan công cụ dụng cụ</h3><small>${new Date().toLocaleDateString('vi-VN',{weekday:'long',day:'numeric',month:'long',year:'numeric'})}</small></div><nav>${[[1,'Xử lý tem'],[6,'Kiểm kê'],[7,'Nhập xuất tồn']].map(([i,t])=>`<button onclick="tab=${i};sel='';render()">${t}</button>`).join('')}</nav></div>
<div class="d-kpis">${kpi.map(([n,v,c,i])=>`<button class="box" style="--c:${c}" onclick="tab=${i};sel='';render()">${n}<b>${num(v)}</b></button>`).join('')}</div>
<div class="d-sub box">${sub.map(([n,v])=>`<span>${n}<b>${num(v)}</b></span>`).join('')}</div>
<div class="d-grid">${bars('Tồn nhiều nhất theo tên',top(stock,x=>x.name))}${bars('Tồn theo bộ phận',top(stock,x=>x.dept||'Chưa gán'))}</div>
<div class="d-grid">${tbl('Giao dịch gần nhất',['Thời gian','Loại','Tên CCDC','SL'],db.log.slice(-8).reverse().map(l=>[l.t,l.type,nameOf(l.code),num(+l.qty||0)]),5)}${tbl('Đang bàn giao',['Mã','Tên CCDC','Người nhận / nơi đến','SL'],out.slice(-8).reverse().map(x=>[x.code,x.name,x.out.to||x.out.loc||'',num(x.out.left)]),2)}</div>`;
};
if(document.querySelector('#app .hero'))render();
})();
