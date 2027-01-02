/* Kiểm kê CCDC theo quy trình kiểm kê Kho thành phẩm: đếm mù, gửi phiếu lệch, duyệt */
(()=>{
let cur='',tries=0,draft={},fName='',fState='',show=false,msg='',temBan='',auto=false;
try{auto=localStorage.getItem('kk_ban')==='1'}catch(e){}
const dot=()=>db.dot?.s||{},tt=()=>dot().tt||'dem',boss=()=>!role||role==='admin';
const TT={dem:'Đang đếm',cho:'Chờ duyệt',duyet:'Hoàn tất'};
const list=()=>Object.values(db.lots).filter(x=>(x.qty>0||db.kk[x.code])&&!dot().made?.includes(x.code)&&(!fName||x.name===fName));
const book=x=>db.kk[x.code]?.book??x.qty;
const state=x=>!db.kk[x.code]?'thieu':db.kk[x.code].actual===book(x)?'khop':'lech';
const sameTag=t=>t?Object.keys(db.kk).filter(c=>c!==cur&&db.kk[c].tem===t):[];
const tagNote=t=>{const l=sameTag(String(t||'').trim());return l.length?`Tem ${String(t).trim()} đã có ${l.length} lô: ${l.join(', ')}. Lô này sẽ gắn chung.`:''};
const paint=()=>{if(tab===6)render()};
const form=()=>{const x=db.lots[cur];if(!x)return'';return `<div class="box"><b>${esc(x.name)}</b><p>${esc(cur)} · ${esc(x.loc||'chưa có vị trí')}</p>
<div class="row"><label class="fld"><span>Số đếm được (${esc(x.unit)})</span><input id="kpt" inputmode="decimal" placeholder="Ví dụ 12×24+5" autocomplete="off" value="${esc(draft.e||'')}"></label><label class="fld"><span>Số tem kiểm kê</span><input id="kst" autocomplete="off" value="${esc(draft.tem??db.kk[cur]?.tem??'')}"></label></div>
<div class="kkeys">${['×','÷','+','−','(',')'].map(k=>`<button type="button" data-k="${k}">${k}</button>`).join('')}<b id="kbang"></b></div>
<p id="kghi">${esc(tagNote(draft.tem??db.kk[cur]?.tem))}</p>
<div class="row"><button class="go" id="kxn">Xác nhận</button><button id="kbo">Bỏ qua</button></div></div>`};
views[6]=()=>{setTimeout(bind);const all=list(),n=s=>all.filter(x=>state(x)===s).length,done=all.length-n('thieu'),t=tt(),see=show&&boss();
return `<div id="kkv"><div class="box"><div class="row">${field('kcode','Quét hoặc gõ mã QR')}<button id="kmo">Đếm</button><button class="go" id="kquet">Quét QR</button></div><div class="row"><label><input type="checkbox" id="kban"${auto?' checked':''}> Bắn lấy số trên tem (không cần gõ)</label>${auto?`<label class="fld"><span>Số tem kiểm kê cho các lần bắn (bỏ trống được)</span><input id="ktb" autocomplete="off" value="${esc(temBan)}"></label>`:''}</div><p role="status">${esc(msg)}</p></div>${form()}
<div class="row"><select id="ksp"><option value="">Tất cả loại CCDC</option>${[...new Set(Object.values(db.lots).map(x=>x.name))].sort().map(v=>`<option${v===fName?' selected':''}>${esc(v)}</option>`).join('')}</select>
<select id="kfl">${[['','Tất cả lô'],['thieu','Thiếu / chưa quét'],['lech','Chỉ lô lệch'],['khop','Chỉ lô khớp']].map(([v,l])=>`<option value="${v}"${v===fState?' selected':''}>${l}</option>`).join('')}</select>
${boss()?`<label><input type="checkbox" id="kso"${show?' checked':''}> Hiện số sổ (người duyệt)</label>`:''}</div>
<div class="row"><button class="go" id="kgui"${t!=='dem'?' disabled':''}>Kết thúc đếm / Gửi phiếu lệch</button><button class="go" id="kok"${t!=='cho'||!boss()?' disabled':''}>Duyệt chênh lệch</button><button id="ktra"${t!=='cho'||!boss()?' disabled':''}>Trả lại đếm tiếp</button><button onclick="exportKK()">Xuất Excel</button><button id="kmoi">Làm đợt mới</button></div>
<p class="prog">Trạng thái: <b>${TT[t]}</b>${dot().by?' bởi '+esc(dot().by):''}. Đã kiểm <b>${done}/${all.length}</b> lô, khớp ${n('khop')}, lệch ${n('lech')}, chưa quét ${n('thieu')}.<progress max="${all.length||1}" value="${done}"></progress></p>
${table(['Mã QR','Tên CCDC','Vị trí','ĐVT','Số sổ','Số đếm','Phép tính','Số tem KK','Kết quả'],all.filter(x=>!fState||state(x)===fState).map(x=>{const k=db.kk[x.code],s=state(x);return[esc(x.code),esc(x.name),esc(x.loc||''),esc(x.unit),boss()&&(k||see)?fmtQty(book(x)):'ẩn',k?fmtQty(k.actual):'',esc(k?.e||''),esc(k?.tem||''),
s==='thieu'?`<span class="badge out">Chưa quét</span>${t==='dem'?` <button data-mat="${esc(x.code)}">Báo mất</button>`:''}`:s==='khop'?'<span class="badge in">Khớp</span>':`<span class="badge off">Lệch${boss()?' '+fmtQty(round(k.actual-k.book)):''}</span>`]}))}</div>`};
const open=text=>{if(tt()!=='dem')return alert('Đợt kiểm kê đã gửi duyệt, không đếm thêm được');const {code}=parse(text),x=db.lots[code];
 if(!x||!(x.qty>0)||dot().made?.includes(code))return alert('Tem không tồn tại, đã xuất hoặc đã hết hiệu lực');
 cur=code;tries=0;draft={};msg='';paint();$('kpt')?.focus()};
// Bắn lấy số trên tem: QR là mã|số lượng|ĐVT, ghi luôn không cần gõ
const ban=async text=>{const say=m=>{msg=m;paint();return m};
 if(tt()!=='dem')return say('Đợt kiểm kê đã gửi duyệt, không đếm thêm được');
 const {code,q}=parse(text),x=db.lots[code],n=q?Number(q):NaN;
 if(!x||!(x.qty>0)||dot().made?.includes(code))return say(`✗ ${code}: tem không tồn tại, đã xuất hoặc hết hiệu lực`);
 if(!(n>=0))return say(`✗ ${code}: tem không có số lượng, hãy tắt chế độ bắn để đếm tay`);
 const k=db.kk[code];if(k&&k.e!=='Báo mất')return say(`${code} đã đếm rồi (${fmtQty(k.actual)}), giữ nguyên`);
 if(!ready())return'Chưa ghi được';
 const tem=temBan.trim();db.kk[code]={actual:round(n),book:x.qty,e:'Theo tem',...(tem&&{tem})};cur='';draft={};
 if(!await save())return say(`✗ ${code}: chưa lưu được, hãy kiểm tra lại`);
 return say(`✓ ${code}: ${fmtQty(n)} ${x.unit} · ${round(n)===x.qty?'Khớp':'Lệch, chờ duyệt'} · đã kiểm ${list().filter(l=>db.kk[l.code]).length}/${list().length} lô`)};
const calc=()=>{try{const v=calcEval($('kpt').value).value;return v>=0?round(v):NaN}catch(e){return NaN}};
const commit=async()=>{if(!await save())return paint(),false;paint();return true};
async function confirmCount(){if(!ready()||tt()!=='dem')return;const x=db.lots[cur],v=calc(),tem=$('kst').value.trim(),e=$('kpt').value;
 if(!x||Number.isNaN(v))return alert('Số đếm hoặc phép tính chưa đúng');
 const khac=sameTag(tem).filter(c=>db.lots[c]&&db.lots[c].name!==x.name);
 if(khac.length&&!confirm(`Số tem ${tem} đang gắn với lô khác loại:\n${khac.map(c=>c+' ('+db.lots[c].name+')').join('\n')}\nVẫn gắn chung?`))return;
 if(!tem&&!confirm('Chưa ghi số tem kiểm kê. Vẫn lưu?'))return;
 if(v!==x.qty&&++tries<2){draft={tem};$('kpt').value='';$('kbang').textContent='Lệch so với sổ. Hãy đếm lại và nhập lại.';return $('kpt').focus()}
 db.kk[cur]={actual:v,book:x.qty,e,...(tem&&{tem})};msg=`${cur}: ${v===x.qty?'Khớp':'Lệch, đã ghi nhận để duyệt'}`;cur='';draft={};await commit()}
async function send(){if(!ready())return;const k=Object.values(db.kk);if(!k.length)return alert('Chưa đếm lô nào');
 const lech=k.filter(r=>r.actual!==r.book).length,con=Object.values(db.lots).filter(x=>x.qty>0&&!db.kk[x.code]).length;
 if(con&&!confirm(`Còn ${con} lô chưa quét (toàn bộ CCDC), các lô này giữ nguyên tồn. Vẫn ${lech?'gửi phiếu lệch':'kết thúc'}?`))return;
 db.dot={s:{tt:lech?'cho':'duyet'}};cur='';fState=lech?'lech':'';msg=lech?`Đã gửi ${lech} lô lệch chờ duyệt.`:'Các lô đã đếm đều khớp.';await commit()}
async function approve(){if(!ready()||!boss()||tt()!=='cho')return;if(!confirm(`Duyệt chênh lệch với tên ${me||'Admin'}?`))return;
 exportKK();const made=[],skip=[];
 for(const [code,k] of Object.entries(db.kk)){const x=db.lots[code];if(!x||x.qty!==k.book){skip.push(code);continue}if(k.actual===x.qty)continue;
  const c=k.actual>0?child(x,k.actual):code;if(k.actual>0)made.push(c);log('Kiểm kê',c,round(k.actual-x.qty),x.qty,k.actual,'','',x.loc);x.qty=0}
 db.dot={s:{tt:'duyet',by:me||'Admin',made}};if(!await commit())return;
 if(skip.length)alert('Tồn đã đổi sau khi đếm, chưa điều chỉnh (đếm lại ở đợt sau): '+skip.join(', '));
 if(made.length&&confirm(`Có ${made.length} tem mới do chênh lệch. In ngay?`))printTags(made)}
function bind(){const r=$('kkv');if(!r)return;
 const nhan=async()=>{const t=val('kcode');if(!auto||!t.includes('|'))return open(t);await ban(t);$('kcode')?.focus()};
 $('kmo').onclick=nhan;$('kcode').onkeydown=e=>{if(e.key==='Enter')nhan()};
 $('kquet').onclick=()=>auto?quetQR(ban,true):quetQR(open);
 $('kban').onchange=e=>{auto=e.target.checked;try{localStorage.setItem('kk_ban',auto?'1':'')}catch(x){}cur='';draft={};msg='';paint()};
 if($('ktb'))$('ktb').oninput=e=>temBan=e.target.value;
 $('ksp').onchange=e=>{fName=e.target.value;paint()};$('kfl').onchange=e=>{fState=e.target.value;paint()};if($('kso'))$('kso').onchange=e=>{show=e.target.checked;paint()};
 $('kgui').onclick=send;$('kok').onclick=approve;
 $('ktra').onclick=async()=>{if(!ready()||!boss())return;db.dot={s:{tt:'dem'}};await commit()};
 $('kmoi').onclick=async()=>{if(!ready())return;if(!boss()&&tt()!=='duyet'&&Object.keys(db.kk).length)return alert('Đợt đang dở: chỉ Quản trị được xóa');if(!confirm('Xóa số đã quét và làm đợt mới?'))return;db.kk={};db.dot={};cur=msg=fState='';await commit()};
 r.querySelectorAll('[data-mat]').forEach(b=>b.onclick=async()=>{const c=b.dataset.mat;if(!ready()||tt()!=='dem'||!confirm(`Báo mất ${c}? Tồn chỉ trừ sau khi được duyệt.`))return;db.kk[c]={actual:0,book:db.lots[c].qty,e:'Báo mất'};await commit()});
 if(!cur||!$('kpt'))return;
 const up=()=>{draft={e:$('kpt').value,tem:$('kst').value};$('kghi').textContent=tagNote(draft.tem);const v=calc();$('kbang').textContent=Number.isNaN(v)?'= ?':'= '+fmtQty(v)};
 $('kpt').oninput=$('kst').oninput=up;$('kpt').onkeydown=e=>{if(e.key==='Enter')confirmCount()};
 r.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{const i=$('kpt');i.setRangeText(b.dataset.k,i.selectionStart,i.selectionEnd,'end');i.focus();up()});
 $('kxn').onclick=confirmCount;$('kbo').onclick=()=>{cur='';draft={};paint()}}
})();
