const {app,BrowserWindow}=require('electron');
const URL_APP=require('./url.json').url||'https://hungphuong1991bn-beep.github.io/ccdc/';
app.whenReady().then(()=>{const w=new BrowserWindow({width:1366,height:800,autoHideMenuBar:true});
const load=()=>{if(!w.isDestroyed())w.webContents.session.clearCache().then(()=>w.loadURL(URL_APP)).catch(()=>{})};
w.webContents.on('did-fail-load',(e,code,desc,u,main)=>{if(main&&code!==-3){w.loadFile(__dirname+'/offline.html',{query:{e:`${desc} (${code})`,u:URL_APP}}).catch(()=>{});setTimeout(load,8000)}});
load()});
app.on('window-all-closed',()=>app.quit());
