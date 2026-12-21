const {app,BrowserWindow}=require('electron');
const URL_APP=require('./url.json').url;
app.whenReady().then(()=>{const w=new BrowserWindow({width:1366,height:800,autoHideMenuBar:true});
w.webContents.on('did-fail-load',(e,code,d,u,main)=>{if(main){w.loadFile(__dirname+'/offline.html');setTimeout(()=>w.loadURL(URL_APP),8000)}});
w.loadURL(URL_APP)});
app.on('window-all-closed',()=>app.quit());
