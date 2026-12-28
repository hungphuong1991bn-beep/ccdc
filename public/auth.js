/* Tài khoản riêng của app (dùng khi CCDC chưa cấu hình Firebase Authentication).
   Lưu ở ccdc_users. Chỉ chặn ở giao diện, không thay được Rules của Firebase. */
(()=>{const KEY='ccdc_session',DEF={u:'admin',p:'admin123'};
const hex=b=>[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('');
const hash=async(p,salt)=>{const k=await crypto.subtle.importKey('raw',new TextEncoder().encode(p),'PBKDF2',false,['deriveBits']);
 return hex(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:new TextEncoder().encode(salt),iterations:100000},k,256))};
const make=async(p,r)=>{const s=hex(crypto.getRandomValues(new Uint8Array(16)));return{s,h:await hash(p,s),r}};
const users=()=>firebase.database().ref('ccdc_users');
const esc=t=>String(t).replace(/[&<>"]/g,c=>'&#'+c.charCodeAt(0)+';');
const clean=u=>u.trim().toLowerCase();
const okName=u=>/^[a-z0-9_-]{3,30}$/.test(u);
const save=s=>{window.appSession=s;localStorage.setItem(KEY,JSON.stringify(s))};
const fail=e=>alert('Không thực hiện được: '+(e.code||e.message)+'. Kiểm tra mạng và Rules của ccdc_users.');
const inp=(id,l,t='text')=>`<label>${l}<input id="${id}" type="${t}" autocapitalize="off"></label>`;
const $=id=>document.getElementById(id);
function modal(html){const d=document.createElement('div');d.style.cssText='position:fixed;inset:0;z-index:2000;background:#0f172acc;display:grid;place-items:center;padding:16px';
 d.innerHTML=`<div class="box login" style="background:#fff;color:#0f172a;width:min(440px,100%);max-height:90vh;overflow:auto">${html}</div>`;document.body.append(d);return d}
function password(name,forced){return new Promise(done=>{const d=modal(`<h3>${forced?'Đặt mật khẩu mới':'Đổi mật khẩu'}</h3>${inp('np','Mật khẩu mới (từ 6 ký tự)','password')}${inp('np2','Nhập lại','password')}<button class="go" id="nok">Lưu mật khẩu</button>${forced?'':'<button id="nx">Đóng</button>'}`);
 if(!forced)$('nx').onclick=()=>{d.remove();done()};
 $('nok').onclick=async()=>{const p=$('np').value;if(p.length<6||p===DEF.p||p!==$('np2').value)return alert('Mật khẩu cần từ 6 ký tự, khác mặc định và nhập lại phải khớp');
  try{const rec=await make(p,window.appSession.r);await users().child(name).set(rec);save({u:name,r:rec.r,h:rec.h});d.remove();done()}catch(e){fail(e)}}})}
/* Trả về phiên {u,r}; chỉ hỏi đăng nhập khi máy chưa nhớ */
window.appLogin=async()=>{let s=null;try{s=JSON.parse(localStorage.getItem(KEY))}catch(e){}
 if(s){try{const rec=(await users().child(s.u).get()).val();if(rec&&rec.h===s.h){save({u:s.u,r:rec.r,h:rec.h});return window.appSession}localStorage.removeItem(KEY)}
  catch(e){window.appSession=s;return s}} // mất mạng: dùng phiên đã nhớ
 return new Promise(done=>{const d=modal(`<img src="logo.png?v=4.39.3" alt="AOMAGA" class="logo"><h3>Đăng nhập AOMAGA CCDC</h3>${inp('au','Tài khoản')}${inp('ap','Mật khẩu','password')}<button class="go" id="ago">Đăng nhập</button>`);
  const go=async()=>{const u=clean($('au').value),p=$('ap').value;if(!okName(u))return alert('Sai tài khoản hoặc mật khẩu');
   try{let rec=(await users().child(u).get()).val(),first=false;
    if(!rec&&u===DEF.u&&p===DEF.p&&!(await users().get()).exists()){rec=await make(p,'admin');await users().child(u).set(rec);first=true}
    if(!rec||rec.h!==await hash(p,rec.s))return alert('Sai tài khoản hoặc mật khẩu');
    save({u,r:rec.r,h:rec.h});d.remove();if(first||p===DEF.p)await password(u,true);done(window.appSession)}catch(e){fail(e)}};
  $('ago').onclick=go;$('ap').onkeydown=e=>{if(e.key==='Enter')go()}})};
async function manage(){const d=modal('<h3>Tài khoản</h3><div id="ul"></div><h3>Tạo tài khoản</h3>'+inp('nu','Tên đăng nhập (a-z, 0-9)')+inp('nw','Mật khẩu (từ 6 ký tự)','password')+'<label>Quyền<select id="nr"><option value="staff">Nhân viên</option><option value="admin">Admin</option></select></label><button class="go" id="na">Tạo tài khoản</button><button id="nc">Đóng</button>');
 const list=async()=>{try{const all=(await users().get()).val()||{};$('ul').innerHTML=Object.entries(all).map(([n,x])=>`<p>${esc(n)} (${x.r==='admin'?'admin':'nhân viên'}) ${n===window.appSession.u?'':`<button data-del="${esc(n)}">Xóa</button>`}</p>`).join('')}catch(e){fail(e)}};
 $('nc').onclick=()=>d.remove();
 $('ul').onclick=async e=>{const n=e.target.dataset.del;if(n&&confirm('Xóa tài khoản '+n+'?'))try{await users().child(n).remove();list()}catch(x){fail(x)}};
 $('na').onclick=async()=>{const u=clean($('nu').value),p=$('nw').value;if(!okName(u)||p.length<6)return alert('Tên 3–30 ký tự không dấu, mật khẩu từ 6 ký tự');
  try{if((await users().child(u).get()).exists())return alert('Tài khoản đã tồn tại');await users().child(u).set(await make(p,$('nr').value));$('nu').value=$('nw').value='';list()}catch(e){fail(e)}};
 list()}
window.appMenu=el=>{el.textContent='';const s=window.appSession,b=(t,icon,f)=>{const x=document.createElement('button');x.innerHTML=`<i data-lucide="${icon}"></i>${t}`;x.onclick=f;el.append(x)};
 const n=document.createElement('small');n.className='mail';n.textContent=s.u;el.append(n);
 $('acct').innerHTML=`<span class="ava">${esc(s.u[0].toUpperCase())}</span><span><b>${esc(s.u)}</b><small>${s.r==='admin'?'Quản trị':'Nhân viên'}</small></span>`;
 if(s.r==='admin')b('Quản lý tài khoản','users',manage);
 b('Đổi mật khẩu','key-round',()=>password(s.u));
 b('Đăng xuất','log-out',()=>{localStorage.removeItem(KEY);window.khoThoat?.();location.reload()});
 globalThis.lucide?.createIcons()};
})();
