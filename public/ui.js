'use strict';
// Máy tính bảng ngang / cửa sổ hẹp: thu gọn sidebar thành thanh icon
if(innerWidth>800&&innerWidth<=1100)document.body.classList.add('mini');
document.addEventListener('keydown',e=>{
  if(e.key==='Escape')document.body.classList.remove('open');
  if(e.key==='Enter'&&(e.target.id==='pass'||e.target.id==='email'))login();
});
// Chạm vào vùng tối để đóng menu trượt
document.addEventListener('click',e=>{if(innerWidth<=800&&document.body.classList.contains('open')&&!e.target.closest('#side,#top button,#bar'))document.body.classList.remove('open')});
