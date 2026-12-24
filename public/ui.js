'use strict';
// Máy tính bảng ngang / cửa sổ hẹp: thu gọn sidebar thành thanh icon
if(innerWidth>800&&innerWidth<=1100)document.body.classList.add('mini');
document.addEventListener('keydown',e=>{
  if(e.key==='Escape')document.body.classList.remove('open');
  if(e.key==='Enter'&&(e.target.id==='pass'||e.target.id==='email'))login();
});
// Chạm vào vùng tối để đóng menu trượt
document.addEventListener('click',e=>{if(innerWidth<=800&&document.body.classList.contains('open')&&!e.target.closest('#side,#top button,#bar'))document.body.classList.remove('open')});

// ---------- Thông báo trong ứng dụng thay cho hộp thoại lỗi của trình duyệt ----------
const nativeAlert=window.alert.bind(window);
window.alert=msg=>{
  const host=[...document.querySelectorAll('dialog[open]')].pop()||document.body;
  host.querySelector(':scope>.msg')?.remove();
  const d=document.createElement('div');d.className='msg';d.setAttribute('role','alert');
  const t=document.createElement('span');t.textContent=msg;
  const b=document.createElement('button');b.textContent='Đóng';b.onclick=()=>d.remove();
  d.append(t,b);host.append(d);
  if(host!==document.body)host.addEventListener('close',()=>{if(d.isConnected)document.body.append(d)},{once:true});
};
// ---------- Báo lỗi ngay tại ô nhập ----------
function mark(el,msg){
  el.setAttribute('aria-invalid','true');
  const box=el.closest('label')||el.parentElement;box.querySelector('.err')?.remove();
  const s=document.createElement('small');s.className='err';s.textContent=msg;box.append(s);
}
function check(rules,root=document){
  const bad=rules.filter(([id,ok,msg])=>{const el=root.querySelector('#'+id);if(!el||ok(el.value.trim()))return false;mark(el,msg);return true});
  if(bad.length)root.querySelector('#'+bad[0][0]).focus();
  return !bad.length;
}
document.addEventListener('input',e=>{if(e.target.getAttribute?.('aria-invalid')){e.target.removeAttribute('aria-invalid');e.target.closest('label')?.querySelector('.err')?.remove()}});
const has=v=>v!=='',pos=v=>+v>0;
const LOT=[['name',has,'Nhập tên CCDC'],['unit',has,'Nhập đơn vị tính'],['qty',pos,'SL / tem phải lớn hơn 0'],['ntem',v=>/^\d+$/.test(v)&&+v>=1&&+v<=200,'Số tem: số nguyên từ 1 đến 200']];
const addLot0=window.addLot,preview0=window.previewNew,login0=window.login;
window.addLot=(...a)=>{if(check([...LOT,['loc',has,'Nhập vị trí'],['nvl',v=>v.length<=60,'Tối đa 60 ký tự']]))return addLot0(...a)};
window.previewNew=()=>{if(check(LOT))preview0()};
window.login=()=>{if(check([['email',v=>/.+@.+/.test(v),'Nhập email hợp lệ'],['pass',has,'Nhập mật khẩu']]))login0()};
document.addEventListener('click',e=>{
  if(e.target.id!=='ed-ok')return;
  if(!check([['ed-name',has,'Tên không được để trống'],['ed-unit',has,'ĐVT không được để trống']],e.target.closest('dialog')))e.stopImmediatePropagation();
},true);
