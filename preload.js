const {contextBridge,ipcRenderer}=require('electron');
contextBridge.exposeInMainWorld('infinityAI',{generate:data=>ipcRenderer.invoke('infinity:generate',data),createPreview:data=>ipcRenderer.invoke('infinity:preview',data),releasePreview:url=>ipcRenderer.invoke('infinity:release-preview',url)});
