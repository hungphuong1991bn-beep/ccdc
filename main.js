const {app,BrowserWindow,ipcMain}=require('electron');
const path=require('path');
const URL_APP=require('./url.json').url||'https://hungphuong1991bn-beep.github.io/ccdc/';
app.whenReady().then(()=>{const w=new BrowserWindow({width:1366,height:800,autoHideMenuBar:true,webPreferences:{preload:path.join(__dirname,'preload.js')}});
const load=()=>{if(!w.isDestroyed())w.webContents.session.clearCache().then(()=>w.loadURL(URL_APP)).catch(()=>{})};
w.webContents.on('did-fail-load',(e,code,desc,u,main)=>{if(main&&code!==-3){w.loadFile(__dirname+'/offline.html',{query:{e:`${desc} (${code})`,u:URL_APP}}).catch(()=>{});setTimeout(load,8000)}});
load()});
// In tem thẳng ra máy Zebra với khổ trang do app gửi (mm), không qua hộp thoại in
ipcMain.handle('print-label',async(e,{w,h}={})=>{
  if(!e.senderFrame.url.startsWith(URL_APP)||!(w>=20&&w<=220&&h>=15&&h<=300))return {ok:false};
  const list=await e.sender.getPrintersAsync(),z=p=>/zebra|zdesigner/i.test(p.name);
  const printer=list.find(p=>p.isDefault&&z(p))||list.find(z);
  if(!printer)return {ok:false};
  return new Promise(res=>e.sender.print({silent:true,deviceName:printer.name,printBackground:true,
    margins:{marginType:'none'},scaleFactor:100,pageSize:{width:Math.round(w*1000),height:Math.round(h*1000)}},
    (ok,reason)=>res({ok,reason,name:printer.name})));
});
app.on('window-all-closed',()=>app.quit());
