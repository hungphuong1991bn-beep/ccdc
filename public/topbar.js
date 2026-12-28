/* Phần bổ sung cho thanh tiêu đề dùng chung */
(()=>{
const ccdc=document.getElementById('top'),h=ccdc||document.querySelector('body>header');if(!h)return;
h.classList.add('tb',ccdc?'tb-ccdc':'tb-kho');
const el=(tag,cls)=>Object.assign(document.createElement(tag),{className:cls});
const embedded=!ccdc&&parent!==window;
// Nút chuyển phân hệ
// Dùng div vì <nav> của Kho đã có CSS menu trái
const box=el('div','tb-switch');box.setAttribute('role','group');box.setAttribute('aria-label','Chuyển phân hệ');
[['CCDC',!!ccdc],['Kho thành phẩm',!ccdc]].forEach(([name,on])=>{
  const b=el('button','');b.type='button';b.textContent=name;
  if(on)b.setAttribute('aria-current','page');
  else b.onclick=()=>{
    if(ccdc)window.khoMo?.();
    else if(embedded&&parent.khoDong)parent.khoDong();
    else location.href='../index.html';
  };
  box.append(b);
});
const title=h.querySelector('.crumb')||h.querySelector('#title');title.after(box);
// Đồng hồ hai dòng
const clock=el('div','tb-clock'),t=el('b',''),d=el('span','');clock.append(t,d);
const tick=()=>{const n=new Date();t.textContent=n.toLocaleTimeString('vi-VN');d.textContent=n.toLocaleDateString('vi-VN',{weekday:'short',day:'2-digit',month:'2-digit',year:'numeric'})};
tick();setInterval(tick,1000);
if(ccdc){
  const q=document.getElementById('q');q.placeholder='Tìm mã, tên, Mã NVL, vị trí  ( / )';
  q.after(clock);
  addEventListener('keydown',e=>{if(e.key==='/'&&!/INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName)){e.preventDefault();q.focus()}});
  return;
}
const sy=document.getElementById('sy'),back=document.getElementById('back'),theme=document.getElementById('theme');
back.setAttribute('aria-label','Trang trước (Esc)');theme.setAttribute('aria-label','Đổi giao diện sáng / tối');theme.title='Sáng / Tối';
const space=el('span','tb-space');h.append(space,sy,clock,theme);
const state=()=>{const s=sy.textContent;sy.title=s;sy.className=/Lỗi|Mất/.test(s)?'bad':/Đang|Chờ/.test(s)?'warn':''};
new MutationObserver(state).observe(sy,{childList:true,characterData:true,subtree:true});state();
// Tên tài khoản lấy từ CCDC khi mở bên trong CCDC
try{
  const who=embedded&&parent.document.querySelector('#guser span')?.textContent;
  if(who){const u=el('button','tb-user');u.type='button';u.textContent=who.split('@')[0];u.title=who;u.onclick=()=>{parent.khoDong?.();parent.document.getElementById('guser')?.click()};h.append(u)}
}catch(e){}
})();
