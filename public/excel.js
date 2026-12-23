// Bộ thiết kế Excel dùng chung (ExcelJS)
let LOGO='';
fetch('logo.png').then(r=>r.ok?r.blob():null).then(b=>{if(b){const f=new FileReader();f.onload=()=>LOGO=f.result;f.readAsDataURL(b)}}).catch(()=>{});
const NAVY='FF14243D',BLUE='FF1D3557',LIGHT='FFEAF1FC';
const fill=c=>({type:'pattern',pattern:'solid',fgColor:{argb:c}});
const edge={style:'thin',color:{argb:'FFD8DEE9'}},BORDER={top:edge,left:edge,bottom:edge,right:edge};
function put(c,v,s={}){c.value=v;c.font={name:'Arial',size:10,color:{argb:'FF202B3C'},...s.font};c.alignment={vertical:'middle',wrapText:true,...s.align};if(s.fill)c.fill=fill(s.fill);if(s.border)c.border=BORDER;if(s.fmt)c.numFmt=s.fmt}
function asDate(t){const d=String(t).match(/(\d+)\/(\d+)\/(\d{4})/),h=String(t).match(/(\d+):(\d+)/);return d?new Date(Date.UTC(+d[3],d[2]-1,+d[1],h?+h[1]:0,h?+h[2]:0)):t}
function sheet(wb,o){
  const n=o.head.length,ws=wb.addWorksheet(o.sheet);
  const widths=o.head.map((h,i)=>Math.min(36,Math.max(i?14:22,h.length+4,...o.rows.map(r=>String(r[i]??'').length+3))));
  ws.columns=widths.map(width=>({width}));
  const band=(r,text,s,from=1)=>{ws.mergeCells(r,from,r,n);put(ws.getCell(r,from),text,s)};
  if(LOGO)ws.addImage(wb.addImage({base64:LOGO,extension:'png'}),{tl:{col:.1,row:.1},ext:{width:48,height:48}});
  band(1,'AOMAGA',{font:{size:15,bold:true,color:{argb:NAVY}}},2);band(2,'AOMAGA CCDC ENTERPRISE',{font:{color:{argb:'FF788398'}}},2);
  ws.getRow(1).height=24;ws.getRow(2).height=18;
  band(4,o.title,{fill:NAVY,font:{size:15,bold:true,color:{argb:'FFFFFFFF'}},align:{horizontal:'center'}});ws.getRow(4).height=32;
  const now=new Date(),stamp=now.toLocaleString('vi-VN');
  band(5,`Mã báo cáo: ${o.code}-${now.toISOString().slice(0,10).replace(/-/g,'')}    Ngày xuất: ${stamp}${me?'    Người xuất: '+me:''}`);
  band(6,`Tổng số bản ghi: ${o.rows.length}${o.period?'    Khoảng thời gian: '+o.period:''}`);
  let r=8;const kpi=o.kpi||[];
  for(let i=0;i<kpi.length;i+=n,r+=2)kpi.slice(i,i+n).forEach(([k,v],j)=>{
    put(ws.getCell(r,j+1),k,{fill:LIGHT,border:true,align:{horizontal:'center'}});
    put(ws.getCell(r+1,j+1),v,{fill:LIGHT,border:true,fmt:Number.isInteger(v)?'#,##0':'#,##0.###',font:{size:16,bold:true,color:{argb:BLUE}},align:{horizontal:'center'}});ws.getRow(r+1).height=26});
  if(kpi.length)r++;
  const top=r;
  o.head.forEach((h,i)=>put(ws.getCell(top,i+1),h,{fill:NAVY,border:true,font:{bold:true,color:{argb:'FFFFFFFF'}},align:{horizontal:'center'}}));ws.getRow(top).height=24;
  o.rows.forEach((row,j)=>{const tint=o.tint?.(row)||(j%2?'FFF4F6FA':null);
    row.forEach((v,i)=>{const num=typeof v==='number',date=v instanceof Date;
      put(ws.getCell(top+1+j,i+1),v??'',{border:true,fill:tint,fmt:num?(o.numFmt||(Number.isInteger(v)?'#,##0':'#,##0.###')):date?'dd/mm/yyyy hh:mm':'@',align:{horizontal:num?'right':date?'center':'left'}})})});
  ws.autoFilter={from:{row:top,column:1},to:{row:top+o.rows.length,column:n}};
  ws.views=[{state:'frozen',ySplit:top,showGridLines:false}];
  r=top+o.rows.length+2;
  if(o.sign){const size=Math.floor(n/3);['NGƯỜI LẬP','NGƯỜI KIỂM TRA','NGƯỜI PHÊ DUYỆT'].forEach((t,i)=>{const a=i*size+1,b=i===2?n:a+size-1;
    [[r,t,true],[r+1,'(Ký, ghi rõ họ tên)',false]].forEach(([row,text,bold])=>{if(b>a)ws.mergeCells(row,a,row,b);put(ws.getCell(row,a),text,{font:{bold},align:{horizontal:'center'}})})});r+=7}
  band(r,`AOMAGA CCDC ENTERPRISE, xuất lúc ${stamp}`,{font:{size:8,color:{argb:'FF788398'}}});
  ws.pageSetup={paperSize:9,orientation:n>6?'landscape':'portrait',fitToPage:true,fitToWidth:1,fitToHeight:0,horizontalCentered:true,printTitlesRow:`${top}:${top}`,margins:{left:.3,right:.3,top:.5,bottom:.6,header:.2,footer:.3}};
  ws.headerFooter={oddFooter:'&LAOMAGA CCDC ENTERPRISE&RTrang &P/&N'};
}
// Dựng xong dữ liệu trước khi chờ, vì chốt kiểm kê sửa số ngay sau lời gọi
async function report(name,sheets,day=new Date().toISOString().slice(0,10)){
  if(!window.ExcelJS)return alert('Chưa tải được thư viện Excel, hãy kiểm tra mạng');
  try{const wb=new ExcelJS.Workbook();sheets.forEach(s=>(s.build||sheet)(wb,s));
    const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([await wb.xlsx.writeBuffer()]));a.download=`${name}-${day}.xlsx`;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),6e4);
  }catch(e){alert('Không xuất được Excel: '+e.message)}
}
const group=(list,key,val)=>Object.entries(list.reduce((m,x)=>{const k=key(x);m[k]=m[k]||[0,0];m[k][0]++;m[k][1]=round(m[k][1]+val(x));return m},{})).map(([k,v])=>[k,...v]);
const lotsInStock=()=>Object.values(db.lots).filter(x=>x.qty>0);
function exportStock(){const L=lotsInStock(),total=round(L.reduce((a,x)=>a+x.qty,0));
  return report('ton-kho',[{sheet:'CHI TIẾT',code:'TK',title:'BÁO CÁO TỔNG HỢP TỒN KHO CCDC',sign:true,
    kpi:[['Số loại CCDC',new Set(L.map(x=>x.name)).size],['Tổng số tem',L.length],['Tổng số lượng tồn',total]],
    head:['Mã QR','Tên CCDC','Model','Mã NVL','ĐVT','Tồn kho','Vị trí','Bộ phận'],rows:L.map(x=>[x.code,x.name,x.model||'',nvlOf(x),x.unit,x.qty,x.loc,x.dept||''])},
   {sheet:'THỐNG KÊ',code:'TK',title:'TỒN KHO THEO VỊ TRÍ VÀ BỘ PHẬN',head:['Vị trí / Bộ phận','Số tem','Số lượng'],rows:group(L,x=>[x.loc,x.dept].filter(Boolean).join(' / '),x=>x.qty)}])}
function exportLog(){const list=tab===5?filtered():db.log,a=$('d1')?.value,b=$('d2')?.value,day=d=>d.split('-').reverse().join('/');
  return report('lich-su',[{sheet:'CHI TIẾT',code:'LS',title:'BÁO CÁO LỊCH SỬ GIAO DỊCH CCDC',period:a||b?`${a?day(a):'đầu'} đến ${b?day(b):'nay'}`:'',kpi:[['Tổng số giao dịch',list.length]],
    head:['Thời gian','Loại','Mã QR','Tên CCDC','SL','Tồn trước','Tồn sau','Người giao/thực hiện','Người nhận','Vị trí/Ghi chú'],
    rows:list.map(l=>[asDate(l.t),l.type,l.code,nameOf(l.code),l.qty,l.before,l.after,l.from,l.to,l.loc])},
   {sheet:'THỐNG KÊ',code:'LS',title:'GIAO DỊCH THEO LOẠI',head:['Loại','Số giao dịch','Số lượng'],rows:group(list,l=>l.type,l=>l.qty)}])}
// ---------- Báo cáo kết quả kiểm kê (bố cục riêng) ----------
// o.rows: [mã QR, tên, ĐVT, vị trí, sổ sách, thực tế | null nếu chưa đếm]
function kkSheet(wb,o){
  const ws=wb.addWorksheet('KIỂM KÊ'),N=8,widths=[6,22,38,8,16,13,13,13];
  ws.columns=widths.map(width=>({width}));
  const band=(r,text,s={},a=1,b=N,h=17)=>{ws.mergeCells(r,a,r,b);put(ws.getCell(r,a),text,s);ws.getRow(r).height=h};
  const center={align:{horizontal:'center'}};
  // Đầu trang: logo nằm trong cột A-B, chữ bắt đầu từ cột C nên không đè nhau
  if(LOGO)ws.addImage(wb.addImage({base64:LOGO,extension:'png'}),{tl:{col:.2,row:.15},ext:{width:60,height:60}});
  band(1,'AOMAGA',{font:{size:15,bold:true,color:{argb:NAVY}}},3,N,24);
  band(2,'AOMAGA CCDC ENTERPRISE',{font:{color:{argb:'FF788398'}}},3,N,18);ws.getRow(3).height=12;
  band(4,'BÁO CÁO KẾT QUẢ KIỂM KÊ CCDC',{fill:NAVY,font:{size:15,bold:true,color:{argb:'FFFFFFFF'}},...center},1,N,32);
  band(5,`Mã báo cáo: ${o.code}`);band(6,`Ngày xuất: ${o.stamp}`);band(7,`Người xuất: ${o.user||'—'}`);
  const done=o.rows.filter(r=>r[5]!==null),miss=o.rows.length-done.length,diff=r=>round(r[5]-r[4]);
  band(8,`Phải kiểm kê: ${o.rows.length}   |   Đã kiểm kê: ${done.length}   |   Chưa kiểm kê: ${miss}   |   Tem chênh lệch: ${done.filter(r=>diff(r)!==0).length}`,{fill:LIGHT,font:{bold:true},...center},1,N,20);
  ws.getRow(9).height=8;
  const top=10;
  ['STT','Mã QR','Tên CCDC','ĐVT','Vị trí','Sổ sách','Thực tế','Chênh lệch'].forEach((h,i)=>put(ws.getCell(top,i+1),h,{fill:NAVY,border:true,font:{bold:true,color:{argb:'FFFFFFFF'}},...center}));
  ws.getRow(top).height=24;
  const line={style:'thin',color:{argb:'FF8A94A8'}},box={top:line,left:line,bottom:line,right:line};
  // Cùng một kiểu số cho cả cột: chỉ hiện số lẻ khi dữ liệu có số lẻ
  const nums=o.rows.flatMap(r=>[r[4],r[5]??0]),dec=d=>nums.some(v=>Math.abs(v*10**d-Math.round(v*10**d))>1e-6);
  const fmt=dec(2)?'#,##0.000':dec(0)?'#,##0.00':'#,##0';
  const cell=(r,c,v,s={})=>{const x=ws.getCell(r,c);put(x,v,s);x.border=box;return x};
  o.rows.forEach((row,j)=>{
    const r=top+1+j,[code,name,unit,loc,book,act]=row;
    cell(r,1,j+1,center);cell(r,2,code);cell(r,3,name);cell(r,4,unit,center);cell(r,5,loc);
    cell(r,6,book,{fmt,align:{horizontal:'right'}});
    cell(r,7,act,{fmt,align:{horizontal:'right'}});
    if(act===null)cell(r,8,null);
    else{const d=diff(row),[bg,fg]=d<0?['FFF8C9CE','FF9C0006']:d>0?['FFFCD9A8','FF8A4B00']:['FFD9F2E6','FF14532D'];
      cell(r,8,{formula:`ROUND(G${r}-F${r},3)`,result:d},{fmt,fill:bg,font:{bold:true,color:{argb:fg}},align:{horizontal:'right'}})}
    const lines=Math.max(1,Math.ceil(String(name||'').length/40),Math.ceil(String(loc||'').length/16));
    ws.getRow(r).height=3+13*lines;
  });
  const last=top+Math.max(1,o.rows.length);
  ws.autoFilter={from:{row:top,column:1},to:{row:last,column:N}};
  // Dòng trống ngăn dòng tổng ra khỏi vùng lọc
  ws.getRow(last+1).height=6;
  const t=last+2;
  ws.mergeCells(t,1,t,5);cell(t,1,'TỔNG CỘNG',{font:{bold:true},fill:LIGHT,...center});
  [['F',6,o.rows.map(r=>r[4])],['G',7,done.map(r=>r[5])],['H',8,done.map(diff)]].forEach(([L,c,v])=>
    cell(t,c,{formula:`SUBTOTAL(109,${L}${top+1}:${L}${last})`,result:round(v.reduce((a,b)=>a+b,0))},{fmt,fill:LIGHT,font:{bold:true},align:{horizontal:'right'}}));
  ws.getRow(t).height=22;
  let r=t+1;
  const note=text=>{band(r,text,{font:{italic:true,size:9,color:{argb:'FF9C0006'}}},1,N,15);r++};
  if(miss)note(`Ghi chú: còn ${miss} dòng chưa đếm. Tổng Sổ sách gồm cả các dòng này, Tổng Thực tế và Tổng Chênh lệch chỉ tính dòng đã đếm.`);
  const units=[...new Set(o.rows.map(x=>x[2]))];
  if(units.length>1)note(`Ghi chú: dòng tổng đang cộng nhiều đơn vị tính (${units.join(', ')}). Lọc theo cột ĐVT để xem tổng từng đơn vị.`);
  r++;
  const sign=r;
  [['NGƯỜI LẬP',1,2],['NGƯỜI KIỂM TRA',3,5],['NGƯỜI PHÊ DUYỆT',6,8]].forEach(([name,a,b])=>{
    band(sign,name,{font:{bold:true},...center},a,b,18);band(sign+1,'(Ký, ghi rõ họ tên)',{font:{italic:true},...center},a,b,16)});
  for(let k=sign+2;k<sign+5;k++)ws.getRow(k).height=15; // chỗ ký
  const end=sign+4;
  band(end+1,`AOMAGA CCDC ENTERPRISE, xuất lúc ${o.stamp}`,{font:{size:8,color:{argb:'FF788398'}}});
  // Nếu dòng tổng và ô ký bị tách trang thì đưa 2 dòng cuối sang cùng trang với chúng
  const PAGE=515,h=i=>ws.getRow(i).height||15;
  let used=0,head=0;
  for(let i=1;i<=last;i++){if(used+h(i)>PAGE){head=h(top);used=head}used+=h(i)}
  let tail=0;for(let i=last+1;i<=end+1;i++)tail+=h(i);
  if(used+tail>PAGE&&o.rows.length>3)ws.getRow(last-2).addPageBreak();
  ws.views=[{state:'frozen',ySplit:top,showGridLines:false}];
  ws.pageSetup={paperSize:9,orientation:'landscape',fitToPage:true,fitToWidth:1,fitToHeight:0,horizontalCentered:true,printArea:`A1:H${end+1}`,printTitlesRow:`${top}:${top}`,margins:{left:.3,right:.3,top:.5,bottom:.6,header:.2,footer:.3}};
  ws.headerFooter={oddFooter:'&LAOMAGA CCDC ENTERPRISE&RTrang &P/&N'};
}
function exportKK(){
  const now=new Date(),p=n=>String(n).padStart(2,'0'),day=`${now.getFullYear()}-${p(now.getMonth()+1)}-${p(now.getDate())}`;
  // kkRows(): [mã, tên, vị trí, sổ sách, thực tế | 'Chưa đếm', chênh lệch]
  const rows=kkRows().map(r=>[r[0],r[1],db.lots[r[0]]?.unit||'',r[2],r[3],typeof r[4]==='number'?r[4]:null]);
  return report('kiem-ke',[{build:kkSheet,rows,code:'KK-'+day.replace(/-/g,''),stamp:now.toLocaleString('vi-VN'),user:me}],day)}
function exportCatalog(){return report('danh-muc',[{sheet:'DANH MỤC',code:'DM',title:'BÁO CÁO DANH MỤC CCDC',head:['Tên CCDC','Model','Mã NVL','ĐVT','Số lô','Tổng tồn'],rows:catalogRows()}])}
function exportTags(){const list=tab===2?stockRows():allLots();return report('tem-qr',[{sheet:'TEM QR',code:'TEM',title:'BÁO CÁO TEM QR CCDC',head:['Mã QR','Tên CCDC','Model','Mã NVL','Lô mẹ','Số lượng','Trạng thái','Vị trí','Bộ phận'],
  rows:list.map(x=>[x.code,x.name,x.model||'',nvlOf(x),x.parent||'',x.out?x.out.left:x.qty,x.deleted?'Đã xóa':x.out?'Đã xuất':x.qty>0?'Trong kho':'Hết hiệu lực',x.out?x.out.loc:x.loc,x.dept||''])}])}
