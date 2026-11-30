const { app, BrowserWindow, session } = require('electron');
const path = require('node:path');
function openWindow() {
  const win = new BrowserWindow({
    width: 1200, height: 800, minWidth: 760, minHeight: 540,
    backgroundColor: '#11131d', title: 'Infinity Studio',
    webPreferences: { nodeIntegration: false, contextIsolation: true, sandbox: true }
  });
  win.webContents.setWindowOpenHandler(() => ({action:'deny'}));
  win.webContents.on('will-navigate', e => e.preventDefault());
  win.loadFile(path.join(__dirname, 'src', 'index.html')).catch(console.error);
}
app.whenReady().then(() => {
  session.defaultSession.setPermissionRequestHandler((_wc,_permission,callback)=>callback(false));
  session.defaultSession.setPermissionCheckHandler(()=>false);
  openWindow();
  app.on('activate',()=>{ if(BrowserWindow.getAllWindows().length===0)openWindow(); });
});
app.on('window-all-closed',()=>{if(process.platform!=='darwin')app.quit();});
