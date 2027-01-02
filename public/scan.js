/* Cửa sổ quét QR dùng chung cho CCDC và Kho thành phẩm */
(()=>{
const st=document.createElement('style');
st.textContent=`dialog.qs{padding:0;border:0;margin:auto;width:min(520px,100vw);height:min(760px,100dvh);max-width:100vw;max-height:100dvh;background:#0b1020;color:#fff;border-radius:18px;overflow:hidden}dialog.qs::backdrop{background:#000c}
.qs-w{display:flex;flex-direction:column;height:100%}.qs-h,.qs-f{padding:10px 14px;display:flex;gap:8px;align-items:center}.qs-h{justify-content:space-between;padding-top:calc(10px + env(safe-area-inset-top))}.qs-f{flex-direction:column;align-items:stretch;padding-bottom:calc(12px + env(safe-area-inset-bottom))}
.qs button{min-height:46px;border-radius:12px;border:1px solid #ffffff30;background:#ffffff14;color:#fff}.qs input[type=text]{flex:1;min-width:0;background:#fff;color:#111;border-radius:12px;font-size:16px}
.qs-v{flex:1;min-height:0;position:relative;overflow:hidden;background:#000}.qs-v video{width:100%;height:100%;object-fit:cover;display:block}
.qs-k{position:absolute;left:50%;top:50%;width:min(70vw,46dvh,300px);aspect-ratio:1;transform:translate(-50%,-50%);border-radius:22px;box-shadow:0 0 0 100vmax #0007;border:3px solid #4ade80}.qs-k::after{content:"";position:absolute;left:8%;right:8%;height:2px;background:#4ade80;box-shadow:0 0 12px #4ade80;animation:qs 1.8s ease-in-out infinite alternate}@keyframes qs{from{top:8%}to{top:92%}}
.qs-m{position:absolute;left:12px;right:12px;bottom:12px;text-align:center;background:#000a;border-radius:10px;padding:8px}.qs-r{display:flex;gap:8px}.qs-r>button{flex:1}#info{scroll-margin-top:120px}`;
document.head.append(st);
let d=null;
let det=null;try{if(window.BarcodeDetector)det=new BarcodeDetector({formats:['qr_code']})}catch(e){}
const cv=document.createElement('canvas'),cx=cv.getContext('2d',{willReadFrequently:true});
async function decode(src,sx,sy,sw,sh,size,inv='dontInvert'){
 const r=Math.min(1,size/Math.max(sw,sh));cv.width=Math.round(sw*r);cv.height=Math.round(sh*r);cx.drawImage(src,sx,sy,sw,sh,0,0,cv.width,cv.height);
 if(window.jsQR){const i=cx.getImageData(0,0,cv.width,cv.height),q=jsQR(i.data,i.width,i.height,{inversionAttempts:inv});if(q?.data)return q.data}
 if(det)try{const a=await det.detect(cv);if(a[0])return a[0].rawValue}catch(e){det=null}}
// Một lượt quét khung hình: máy có bộ đọc sẵn thì đọc cả hình; jsQR luân phiên 3 vùng (giữa, toàn khung, phóng giữa)
async function frame(v,n){
 if(det)try{const a=await det.detect(v);if(a[0])return a[0].rawValue;if(n%4!==3)return}catch(e){det=null}
 const W=v.videoWidth,H=v.videoHeight,[f,size]=[[.75,640],[1,1100],[.45,640]][n%3];
 if(f===1)return decode(v,0,0,W,H,size);
 const c=Math.min(W,H)*f;return decode(v,(W-c)/2,(H-c)/2,c,c,size)}
// lien=true: bắn liên tiếp, không đóng cửa sổ; onText trả về câu báo kết quả
window.quetQR=(onText,lien)=>{
 if(d?.isConnected)return;
 d=document.createElement('dialog');d.className='qs';
 d.innerHTML=`<div class="qs-w"><div class="qs-h"><b>Quét mã QR</b><button data-x="close" aria-label="Đóng">✕ Đóng</button></div><div class="qs-v"><video playsinline muted></video><div class="qs-k"></div><div class="qs-m" role="status">Đang mở camera…</div></div><div class="qs-f"><input type="range" class="qs-z" aria-label="Phóng to" hidden><div class="qs-r"><button data-x="torch" hidden>🔦 Đèn</button><button data-x="flip" hidden>🔄 Đổi camera</button><button data-x="img">🖼 Từ ảnh</button></div><div class="qs-r"><input type="text" placeholder="Hoặc gõ mã" enterkeyhint="go"><button data-x="ok" style="flex:none">OK</button></div><input type="file" accept="image/*" hidden></div></div>`;
 document.body.append(d);d.showModal();
 const me=d,$q=s=>me.querySelector(s),v=$q('video'),msg=$q('.qs-m'),file=$q('[type=file]'),text=$q('[type=text]'),zoom=$q('.qs-z');
 let last='',seen=0;
 let stream=null,track=null,torch=false,cams=[],timer,hint,dead=false,gen=0;
 const off=()=>{gen++;clearTimeout(timer);clearTimeout(hint);stream?.getTracks().forEach(t=>t.stop());stream=null};
 const close=()=>{if(dead)return;dead=true;off();me.close();me.remove();d=null};
 window.dongQR=close;
 const done=async t=>{if(dead||!t)return;if(!lien){close();navigator.vibrate?.(80);return onText(t)}
  clearTimeout(hint);navigator.vibrate?.(80);try{const r=await onText(t);if(r)msg.textContent=r}catch(e){msg.textContent='Lỗi, chưa ghi được. Hãy bắn lại.'}};
 async function loop(g,n){if(dead||g!==gen)return;let t;try{if(v.readyState>=2&&v.videoWidth)t=await frame(v,n++)}catch(e){}if(dead||g!==gen)return;if(t){if(!lien)return done(t);
   // cùng 1 tem còn nằm trong khung thì không ghi lại
   if(t!==last||Date.now()-seen>2000){last=t;await done(t)}seen=Date.now();if(dead||g!==gen)return}timer=setTimeout(loop,25,g,n)}
 async function open(id){off();
  try{if(!navigator.mediaDevices?.getUserMedia)throw Error('NotAllowed');
   const s=await navigator.mediaDevices.getUserMedia({audio:false,video:{...(id?{deviceId:{exact:id}}:{facingMode:{ideal:'environment'}}),width:{ideal:1920},height:{ideal:1080}}});
   if(dead)return s.getTracks().forEach(t=>t.stop());
   stream=s;track=s.getVideoTracks()[0];v.srcObject=s;await v.play();msg.textContent='Đưa mã QR vào giữa khung';
   const c=track.getCapabilities?.()||{};
   if(c.focusMode?.includes('continuous'))track.applyConstraints({advanced:[{focusMode:'continuous'}]}).catch(()=>{});
   $q('[data-x=torch]').hidden=!c.torch;torch=false;zoom.hidden=!c.zoom;if(c.zoom){zoom.min=c.zoom.min;zoom.max=Math.min(c.zoom.max,6);zoom.step=c.zoom.step||.1;zoom.value=track.getSettings().zoom||c.zoom.min}
   cams=(await navigator.mediaDevices.enumerateDevices()).filter(x=>x.kind==='videoinput');$q('[data-x=flip]').hidden=cams.length<2;loop(gen,0);hint=setTimeout(()=>msg.textContent='Chưa đọc được: giữ yên, đưa tem gần hơn, đủ sáng và tránh bóng loá',6000);
  }catch(e){if(id){try{localStorage.removeItem('qs_cam')}catch(x){}return open()}msg.textContent=(window.camError?.(e)||'Không mở được camera')+' Bạn vẫn có thể chọn ảnh hoặc gõ mã.'}}
 me.onclick=e=>{const x=e.target.closest('[data-x]')?.dataset.x;
  if(x==='close')close();else if(x==='img')file.click();else if(x==='ok')done(text.value.trim());
  else if(x==='torch'){torch=!torch;track.applyConstraints({advanced:[{torch}]}).catch(()=>{})}
  else if(x==='flip'){const i=cams.findIndex(c=>c.deviceId===track.getSettings().deviceId),n=cams[(i+1)%cams.length].deviceId;try{localStorage.setItem('qs_cam',n)}catch(e){}open(n)}};
 zoom.oninput=()=>track.applyConstraints({advanced:[{zoom:+zoom.value}]}).catch(()=>{});
 text.onkeydown=e=>{if(e.key==='Enter')done(text.value.trim())};
 file.onchange=async()=>{if(!file.files[0])return;try{const b=await createImageBitmap(file.files[0]),t=await decode(b,0,0,b.width,b.height,1600,'attemptBoth');if(t)done(t);else msg.textContent='Ảnh không đọc được QR, hãy chụp gần và rõ hơn'}catch(e){msg.textContent='Không mở được ảnh'}};
 me.oncancel=e=>{e.preventDefault();close()};
 document.addEventListener('visibilitychange',()=>{if(document.hidden)close()},{once:true});
 let saved;try{saved=localStorage.getItem('qs_cam')}catch(e){}open(saved);
};
// CCDC: dùng cửa sổ mới cho mọi nút camera
if(!document.getElementById('top'))return; // Kho thành phẩm chỉ cần cửa sổ quét
window.camera=(target='scan')=>quetQR(t=>{
 camGot(t,target);
 if(target==='scan')return document.getElementById('info')?.scrollIntoView({block:'start'});
 const {code}=parse(t),x=db.lots[code];
 if(!x||!(x.qty>0)){window.kkQuet=false;return alert('Đã quét được "'+t+'" nhưng tem không tồn tại, đã xuất hoặc hết hiệu lực')}
 document.getElementById('kcode').value=code;
 let p=document.getElementById('kinfo');
 if(!p){p=Object.assign(document.createElement('p'),{id:'kinfo'});p.setAttribute('role','status');document.getElementById('reader').before(p)}
 p.textContent=`Đã nhận ${code}: ${x.name}, sổ sách ${fmtQty(x.qty)} ${x.unit}${x.loc?', vị trí '+x.loc:''}${db.kk[code]?' (đã đếm '+fmtQty(db.kk[code].actual)+')':''}`;
 window.kkQuet=true;openCalc();
});
// Điện thoại: vào màn Xử lý tem là mở cửa sổ quét
document.addEventListener('click',e=>{if(!matchMedia('(pointer:coarse)').matches)return;const b=e.target.closest('#nav button,#bar button,.hero button,#fg [data-a=v]');if(!b)return;
 const fg=b.closest('#fg');if(fg?b.dataset.id==='xl':b.textContent.includes('Xử lý tem'))setTimeout(()=>fg?fg.querySelector('[data-a=cam]')?.click():camera('scan'))},true);
})();
