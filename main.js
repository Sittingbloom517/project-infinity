const { app, BrowserWindow, session, ipcMain, protocol, dialog } = require('electron');
const path = require('node:path');
const {pathToFileURL}=require('node:url');
const {randomUUID}=require('node:crypto');
const fs=require('node:fs/promises');
const createStore=require('./storage');
const core=require('./src/workspace');
const smoke=process.argv.includes('--infinity-smoke');
if(smoke){
  setTimeout(()=>{console.error('Smoke test timed out');app.exit(1);},60000).unref();
  const temp=require('node:fs').mkdtempSync(path.join(require('node:os').tmpdir(),'infinity-smoke-'));
  app.setPath('userData',temp);
}
let store;
const lock=app.requestSingleInstanceLock();
if(!lock)app.quit();
app.on('second-instance',()=>{const win=BrowserWindow.getAllWindows()[0];if(win){if(win.isMinimized())win.restore();win.focus();}});
const previews=require('./preview')();
const runtime=require('./runtime')(core);
const runners=new Map(),runnerPartitions=new Set();
const appURL=pathToFileURL(path.join(__dirname,'src','index.html')).href;
protocol.registerSchemesAsPrivileged([{scheme:'infinity-preview',privileges:{standard:true,secure:true}},{scheme:'infinity-run',privileges:{standard:true,secure:true,supportFetchAPI:true,corsEnabled:true}}]);
function assertSender(event){if(!event.senderFrame||event.senderFrame!==event.sender.mainFrame||event.senderFrame.url!==appURL)throw Error('Invalid sender');}
ipcMain.handle('infinity:read-workspace',event=>{assertSender(event);return store.read();});
ipcMain.handle('infinity:read-recovery',event=>{assertSender(event);return store.readRaw();});
ipcMain.handle('infinity:read-previous',event=>{assertSender(event);return store.readPrevious();});
ipcMain.handle('infinity:restore-corrupt',async(event,raw)=>{assertSender(event);return store.restoreCorrupt(raw);});
ipcMain.handle('infinity:write-workspace',(event,raw)=>{assertSender(event);return store.write(raw);});
ipcMain.handle('infinity:preview',(event,data)=>{assertSender(event);return previews.create(data,randomUUID());});
ipcMain.handle('infinity:release-preview',(event,url)=>{assertSender(event);if(typeof url==='string')previews.release(url);});

ipcMain.handle('infinity:desktop-export',async(event,data)=>{assertSender(event);const names=['runtime.js','src/core.js','src/workspace.js'];const sources=Object.fromEntries(await Promise.all(names.map(async name=>[name,await fs.readFile(path.join(__dirname,name),'utf8')])));return require('./desktop-export')(core,data,sources,require('./package.json').devDependencies.electron);});
ipcMain.handle('infinity:run-project',async(event,data)=>{
 assertSender(event);
 const owner=event.sender;
 if(runners.has(owner.id)){const previous=runners.get(owner.id);if(!previous.isDestroyed())previous.destroy();}
 const url=runtime.start(data,randomUUID());
 const partition='infinity-run-'+owner.id,isolated=session.fromPartition(partition);
 const runner=new BrowserWindow({width:900,height:650,title:'Infinity isolated runtime',autoHideMenuBar:true,webPreferences:{partition,nodeIntegration:false,contextIsolation:true,sandbox:true,webviewTag:false,webSecurity:true,devTools:false}});
 runners.set(owner.id,runner);
 isolated.setPermissionRequestHandler((_wc,_permission,callback)=>callback(false));
 isolated.setPermissionCheckHandler(()=>false);
 isolated.setDevicePermissionHandler(()=>false);
 isolated.removeAllListeners('will-download');isolated.on('will-download',e=>e.preventDefault());
 const origin=new URL(url).hostname;
 isolated.webRequest.onBeforeRequest((details,cb)=>{try{const u=new URL(details.url);cb({cancel:!(u.protocol==='infinity-run:'&&u.hostname===origin)&&u.protocol!=='data:'});}catch{cb({cancel:true});}});
 if(runnerPartitions.has(partition))isolated.protocol.unhandle('infinity-run');
 runnerPartitions.add(partition);
 isolated.protocol.handle('infinity-run',req=>{const page=new URL(req.url).hostname===origin?runtime.resolve(req.url):null;if(smoke)console.log('Runtime protocol:',req.url,page?'found':'missing');return new Response(page?.body??'Not found',{status:page?200:404,headers:{'Content-Type':page?.type??'text/plain','Access-Control-Allow-Origin':'null','Content-Security-Policy':page?.policy??"default-src 'none'",'X-Content-Type-Options':'nosniff','Cache-Control':'no-store'}});});
 runner.webContents.setWindowOpenHandler(()=>({action:'deny'}));
 runner.webContents.on('will-attach-webview',e=>e.preventDefault());
 runner.webContents.on('will-navigate',e=>{if(!runtime.resolve(e.url)||new URL(e.url).hostname!==origin)e.preventDefault();});
 runner.webContents.on('will-frame-navigate',e=>{if(!runtime.resolve(e.url)||new URL(e.url).hostname!==origin)e.preventDefault();});
 const send=(message)=>{if(!owner.isDestroyed())owner.send('infinity:runtime-log',String(message).slice(0,4000));};
 let logCount=0;runner.webContents.on('console-message',(event,level,message)=>{const line=event.message??(typeof level==='object'?level.message:message)??'';if(smoke)console.log('Runtime console:',line);if(logCount++<200)send(line);});
 runner.webContents.on('render-process-gone',(_event,details)=>{send('Runtime stopped: '+details.reason);if(!runner.isDestroyed())runner.destroy();});
 runner.on('closed',()=>{runtime.release(url);if(runners.get(owner.id)===runner)runners.delete(owner.id);});
 const closeRunner=()=>{if(!runner.isDestroyed())runner.destroy();};owner.once('destroyed',closeRunner);runner.once('closed',()=>{owner.removeListener('destroyed',closeRunner);});
 try{await runner.loadURL(url);return true;}catch(error){if(!runner.isDestroyed())runner.destroy();throw error;}
});
ipcMain.handle('infinity:stop-project',event=>{assertSender(event);const runner=runners.get(event.sender.id);if(runner&&!runner.isDestroyed())runner.destroy();});
function openWindow() {
  const win = new BrowserWindow({
    width: 1200, height: 800, minWidth: 760, minHeight: 540,
    backgroundColor: '#11131d', title: 'Infinity Studio',
    webPreferences: { nodeIntegration: false, nodeIntegrationInSubFrames: false, nodeIntegrationInWorker: false, webviewTag: false, webSecurity: true, allowRunningInsecureContent: false, contextIsolation: true, sandbox: true, preload: path.join(__dirname, 'preload.js') }
  });
  if(smoke){
    win.webContents.on('console-message',(_event,level,message)=>console.log('Renderer console:',typeof level==='object'?level.message:message));
    win.webContents.on('did-fail-load',(_event,code,description,url,isMainFrame)=>console.error('Load failed:',code,description,url,isMainFrame));
    win.webContents.on('did-frame-navigate',(_event,url)=>console.log('Frame navigated:',url));
  }
  win.webContents.on('will-attach-webview',event=>event.preventDefault());
  win.webContents.on('render-process-gone',(_event,details)=>{console.error('Renderer stopped:',details.reason);if(smoke)app.exit(1);else dialog.showErrorBox('Infinity renderer stopped','Restart Infinity to reopen your saved workspace.');});
  win.webContents.on('will-prevent-unload',()=>{if(!win.isDestroyed())win.webContents.send('infinity:close-blocked');});
  win.webContents.setWindowOpenHandler(() => ({action:'deny'}));
  win.webContents.on('will-navigate', e => e.preventDefault());
  win.webContents.on('will-frame-navigate', event => {if(event.isMainFrame||!previews.get(event.url))event.preventDefault();});
  win.loadFile(path.join(__dirname, 'src', 'index.html')).then(()=>{if(smoke)require('./scripts/smoke').run(win).then(()=>{console.log('Electron smoke passed');app.exit(0);},error=>{console.error(error);app.exit(1);});}).catch(error=>{console.error(error);if(smoke)app.exit(1);else dialog.showErrorBox('Infinity could not start',error.message);});
}
const localAI=require('./local-ai');
let generating=false,activeChat=null;
ipcMain.handle('infinity:stream-chat',async(event,data)=>{assertSender(event);if(generating)throw Error('An AI request is already running.');if(!data||typeof data.requestId!=='string'||!/^[a-f0-9-]{36}$/.test(data.requestId))throw Error('Invalid request ID');const owner=event.sender,controller=new AbortController();activeChat={owner:owner.id,controller};generating=true;const stop=()=>controller.abort();owner.once('destroyed',stop);try{return await localAI.stream(fetch,data,token=>{if(!owner.isDestroyed())owner.send('infinity:chat-token',{requestId:data.requestId,token});},controller.signal);}finally{owner.removeListener('destroyed',stop);activeChat=null;generating=false;}});
ipcMain.handle('infinity:cancel-chat',event=>{assertSender(event);if(activeChat?.owner===event.sender.id)activeChat.controller.abort();});
ipcMain.handle('infinity:catalog',event=>{assertSender(event);return require('./marketplace').fetchCatalog(fetch);});
ipcMain.handle('infinity:models',event=>{assertSender(event);return localAI.models(fetch);});
ipcMain.handle('infinity:chat',async(event,data)=>{assertSender(event);if(generating)throw Error('An AI request is already running.');generating=true;try{return await localAI.chat(fetch,data);}finally{generating=false;}});
ipcMain.handle('infinity:generate', async (event, data) => {
  assertSender(event);
  if(generating) throw Error('An AI request is already running.');
  if(!data || typeof data.model!=='string' || !/^[a-zA-Z0-9_./:-]{1,120}$/.test(data.model) || typeof data.prompt!=='string' || !data.prompt.trim() || data.prompt.length>16000 || typeof data.system!=='string' || data.system.length>16000) throw Error('Invalid model or prompt.');
  generating=true;
  try {
    if(/(?:[-:]cloud)(?:$|[:/])/i.test(data.model))throw Error('Cloud models are not supported. Choose a locally installed model.');
    const info=await fetch('http://127.0.0.1:11434/api/show',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({model:data.model}),redirect:'error',signal:AbortSignal.timeout(15000)});
    if(!info.ok)throw Error('Ollama model lookup failed (HTTP '+info.status+'). Install the local model first.');
    const modelInfo=await info.json();
    if(modelInfo.remote_host||modelInfo.remote_model||/^\s*FROM\s+https?:/im.test(modelInfo.modelfile??''))throw Error('Remote models are not supported.');
    const response=await fetch('http://127.0.0.1:11434/api/generate',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({model:data.model,prompt:data.prompt,system:data.system,stream:false,options:{num_predict:1024}}),redirect:'error',signal:AbortSignal.timeout(120000)});
    if(!response.ok) throw Error('Ollama HTTP '+response.status);
    const result=await response.json();if(typeof result.response!=='string'||result.response.length>1000000)throw Error('Invalid Ollama response.');
    return result.response;
  } finally {generating=false;}
});
app.whenReady().then(() => {
  if(!lock)return;
  store=createStore(fs,path,core,randomUUID,path.join(app.getPath('userData'),'infinity-data'));
  protocol.handle('infinity-preview',request=>{const html=previews.get(request.url);if(smoke)console.log('Preview protocol:',request.url,html===undefined?'missing':'found');return new Response(html??'Preview expired',{status:html===undefined?404:200,headers:{'Content-Type':'text/html; charset=utf-8','Content-Security-Policy':previews.policy,'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});});
  session.defaultSession.setPermissionRequestHandler((_wc,_permission,callback)=>callback(false));
  session.defaultSession.setPermissionCheckHandler(()=>false);
  session.defaultSession.setDevicePermissionHandler(()=>false);
  session.defaultSession.on('will-download',(event,item,contents)=>{if(!contents||contents.getURL()!==appURL||!item.getURL().startsWith('blob:'))event.preventDefault();});
  session.defaultSession.webRequest.onBeforeRequest((details,callback)=>{const blocked=/^(https?|wss?|ftp):/i.test(details.url);callback({cancel:blocked});});
  openWindow();
  app.on('activate',()=>{ if(BrowserWindow.getAllWindows().length===0)openWindow(); });
}).catch(error=>{console.error(error);if(!smoke)dialog.showErrorBox('Infinity initialization failed',error.message);app.exit(1);});
app.on('window-all-closed',()=>{if(process.platform!=='darwin')app.quit();});
