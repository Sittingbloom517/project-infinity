const {contextBridge,ipcRenderer}=require('electron');
contextBridge.exposeInMainWorld('infinityAI',{generate:data=>ipcRenderer.invoke('infinity:generate',data)});
