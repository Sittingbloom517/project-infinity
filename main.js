const { app, BrowserWindow, session, ipcMain } = require('electron');
const path = require('node:path');
function openWindow() {
  const win = new BrowserWindow({
    width: 1200, height: 800, minWidth: 760, minHeight: 540,
    backgroundColor: '#11131d', title: 'Infinity Studio',
    webPreferences: { nodeIntegration: false, contextIsolation: true, sandbox: true, preload: path.join(__dirname, 'preload.js') }
  });
  win.webContents.setWindowOpenHandler(() => ({action:'deny'}));
  win.webContents.on('will-navigate', e => e.preventDefault());
  win.webContents.on('will-frame-navigate', (event, legacyUrl) => {const url=event.url??legacyUrl;if(event.isMainFrame||typeof url!=='string'||!url.startsWith('blob:'))event.preventDefault();});
  win.loadFile(path.join(__dirname, 'src', 'index.html')).catch(console.error);
}
let generating=false;
ipcMain.handle('infinity:generate', async (event, data) => {
  if(event.senderFrame !== event.sender.mainFrame || !event.senderFrame.url.startsWith('file:')) throw Error('Invalid sender');
  if(generating) throw Error('An AI request is already running.');
  if(!data || typeof data.model!=='string' || !/^[a-zA-Z0-9_./:-]{1,120}$/.test(data.model) || typeof data.prompt!=='string' || !data.prompt.trim() || data.prompt.length>16000 || typeof data.system!=='string' || data.system.length>16000) throw Error('Invalid model or prompt.');
  generating=true;
  try {
    const response=await fetch('http://127.0.0.1:11434/api/generate',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({model:data.model,prompt:data.prompt,system:data.system,stream:false,options:{num_predict:1024}}),redirect:'error',signal:AbortSignal.timeout(120000)});
    if(!response.ok) throw Error('Ollama HTTP '+response.status);
    const result=await response.json();if(typeof result.response!=='string'||result.response.length>1000000)throw Error('Invalid Ollama response.');
    return result.response;
  } finally {generating=false;}
});
app.whenReady().then(() => {
  session.defaultSession.setPermissionRequestHandler((_wc,_permission,callback)=>callback(false));
  session.defaultSession.setPermissionCheckHandler(()=>false);
  session.defaultSession.webRequest.onBeforeRequest({urls:['http://*/*','https://*/*','ws://*/*','wss://*/*']},(_details,callback)=>callback({cancel:true}));
  openWindow();
  app.on('activate',()=>{ if(BrowserWindow.getAllWindows().length===0)openWindow(); });
});
app.on('window-all-closed',()=>{if(process.platform!=='darwin')app.quit();});
