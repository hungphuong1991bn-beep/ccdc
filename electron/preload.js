const {contextBridge,ipcRenderer}=require('electron');
contextBridge.exposeInMainWorld('ccdcPrint',{label:(w,h)=>ipcRenderer.invoke('print-label',{w,h})});
