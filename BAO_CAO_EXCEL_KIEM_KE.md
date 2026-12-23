# Excel "Báo cáo kết quả kiểm kê CCDC": trước và sau (23/12/2026)

Sửa `public/excel.js` và `public/index.html` (chỉ đổi phiên bản nạp file). Logic kiểm kê (`count`, `closeKK`, `kkRows`) giữ nguyên. Các báo cáo Excel khác vẫn dùng khung cũ.

| Hạng mục | TRƯỚC | SAU |
|---|---|---|
| Logo và chữ | Logo ở cột A, chữ từ cột B | Logo nằm trong cột A-B, chữ từ cột C |
| Thông tin | Mã, ngày, người xuất chung 1 dòng | Mỗi mục 1 dòng |
| Số liệu tổng quan | 4 ô lớn | 1 dòng, đủ 4 số |
| Cột | 6: Mã QR, Tên, Vị trí, Sổ sách, Thực tế, Chênh lệch | 8: thêm STT, ĐVT |
| Chưa đếm | Thực tế ghi "Chưa đếm" | Thực tế và Chênh lệch để trống |
| Chênh lệch | Số cố định, tô cả dòng | Công thức Thực tế - Sổ sách, tô ô Chênh lệch |
| Tổng cộng | Không có | 1 dòng SUBTOTAL, ngoài vùng lọc, có ghi chú |
| In | A4 dọc | A4 ngang, vừa bề ngang, lặp tiêu đề, 3 ô ký |
| Ngày trong mã báo cáo và tên file | Theo giờ UTC (trước 7 giờ sáng bị lùi 1 ngày) | Theo giờ máy |

## Code TRƯỚC

```js
function exportKK(){const rows=kkRows(),done=rows.filter(r=>r[5]!=='');
  return report('kiem-ke',[{sheet:'CHI TIẾT',code:'KK',title:'BÁO CÁO KẾT QUẢ KIỂM KÊ CCDC',sign:true,
    kpi:[['Phải kiểm kê',rows.length],['Đã kiểm kê',done.length],['Chưa kiểm kê',rows.length-done.length],['Tem chênh lệch',done.filter(r=>r[5]!==0).length]],
    head:['Mã QR','Tên CCDC','Vị trí','Sổ sách','Thực tế','Chênh lệch'],rows,tint:r=>r[5]===''?null:r[5]<0?'FFFBE3E6':r[5]>0?'FFFDF0D8':'FFE2F4ED'}])}
```

## Code SAU

```js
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
```

Ngoài ra trong hàm `report()`:

```js
// TRƯỚC
async function report(name,sheets){ ... sheets.forEach(s=>sheet(wb,s)); ... }
// SAU: cho phép báo cáo có bố cục riêng và ngày đặt tên file
async function report(name,sheets,day=new Date().toISOString().slice(0,10)){ ... sheets.forEach(s=>(s.build||sheet)(wb,s)); ... }
```

`index.html`: `excel.js?v=4.5.0` thành `excel.js?v=4.6.1`.

## Đã kiểm tra (dữ liệu thử, mở bằng LibreOffice)

- 8 dòng: vừa 1 trang A4 ngang. 45 dòng: 3 trang, tiêu đề lặp lại.
- Lọc ĐVT = Bộ: tổng đổi thành 20 / 19,5 / -0,5.
- Dữ liệu trước và sau khi xuất giống nhau.

Chưa thử trên Microsoft Excel và máy in thật.
