/* Kho thành phẩm: kho/index.html chạy trong khung riêng */
(()=>{let box,frame;
const css=document.createElement('style');css.textContent=`#kho{position:fixed;inset:0;z-index:890;display:flex;flex-direction:column;background:var(--bg)}#kho[hidden]{display:none}
#kho .bar{display:flex;gap:8px;justify-content:flex-end;padding:6px 10px;background:#12221f}#kho .bar b{margin:auto auto auto 0;color:#fff}
#kho .bar button{min-height:40px;padding:6px 14px;border-radius:10px;border:1px solid #ffffff40;background:transparent;color:#fff}#kho iframe{flex:1;border:0;width:100%}`;document.head.append(css);
const close=()=>{try{frame.contentWindow.stopCam?.()}catch(e){}box.hidden=true};
const make=()=>{if(box)return;box=document.createElement('div');box.id='kho';
box.innerHTML='<div class="bar"><b>AOMAGA</b><button data-x>Về CCDC</button></div><iframe title="Kho thành phẩm" allow="camera; fullscreen" src="kho/index.html"></iframe>';
frame=box.querySelector('iframe');box.querySelector('[data-x]').onclick=close;box.hidden=true;document.body.append(box)};
const open=()=>{make();box.hidden=false};
const fab=document.createElement('button');fab.innerHTML='<i data-lucide="warehouse"></i><span>Kho thành phẩm</span>';fab.onclick=()=>{document.body.classList.remove('open');open()};
const mount=()=>{const n=document.getElementById('nav');if(n&&n.children.length&&!n.contains(fab))n.append(fab),globalThis.lucide?.createIcons()};
new MutationObserver(mount).observe(document.getElementById('nav'),{childList:true});mount();
/* Đăng nhập một lần: chuyển tài khoản CCDC sang Firebase của kho; mật khẩu chỉ giữ trong bộ nhớ */
const khoAuth=async()=>{make();for(let i=0;i<150;i++){try{const w=frame.contentWindow;if(w.location.pathname.includes('/kho/')&&w.firebase?.apps.length)return w.firebase.auth()}catch(e){}await new Promise(r=>setTimeout(r,100))}throw Error('timeout')};
window.khoThoat=()=>{window.ssoCred=null;if(box)box.hidden=true;khoAuth().then(a=>a.signOut()).catch(()=>{})};
const sso=async([email,pw])=>{try{const a=await khoAuth();await a.signOut();await a.signInWithEmailAndPassword(email.trim(),pw)}catch(e){alert('Chưa tự đăng nhập được kho thành phẩm. Kho cần tài khoản cùng email và mật khẩu với CCDC.')}};
const t=setInterval(()=>{if(window.firebase?.apps.length){clearInterval(t);firebase.auth&&firebase.apps[0].options.apiKey&&firebase.auth().onAuthStateChanged(u=>{const c=window.ssoCred;if(u&&c){window.ssoCred=null;sso(c)}})}},200);
})();
