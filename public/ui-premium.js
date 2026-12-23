'use strict';
(()=>{
const $=id=>document.getElementById(id);
const make=(h)=>{const t=document.createElement('template');t.innerHTML=h;return t.content.firstChild};
const icons=()=>window.lucide&&lucide.createIcons();
const gh=make('<div id="gh"><button id="gsync" title="Đồng bộ lại"><i data-lucide="refresh-cw"></i><span></span></button><button id="gbell" title="Kiểm tra cập nhật" aria-label="Thông báo cập nhật"><i data-lucide="bell"></i></button><button id="guser" title="Tài khoản"><i data-lucide="user-round"></i><span></span></button></div>');
$('top').append(gh);
$('gsync').onclick=()=>{if(window.firebase?.apps.length){firebase.database().goOffline();firebase.database().goOnline()}};
$('gbell').onclick=()=>window.checkUpdate?.(true);
// Tài khoản: mở sidebar, nơi có Đăng xuất và Sao lưu
$('guser').onclick=()=>document.body.classList[innerWidth>800?'remove':'add'](innerWidth>800?'mini':'open');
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
