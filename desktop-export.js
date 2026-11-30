'use strict';
function desktopEntry(){
 const {app,BrowserWindow,session,protocol}=require('electron'),{randomUUID}=require('node:crypto'),core=require('./src/workspace'),runtime=require('./runtime')(core),data=require('./project.json');
 protocol.registerSchemesAsPrivileged([{scheme:'infinity-run',privileges:{standard:true,secure:true,supportFetchAPI:true,corsEnabled:true}}]);
 app.whenReady().then(async()=>{
  const url=runtime.start(data,randomUUID()),origin=new URL(url).hostname,s=session.defaultSession;
  s.setPermissionRequestHandler((_w,_p,cb)=>cb(false));s.setPermissionCheckHandler(()=>false);s.setDevicePermissionHandler(()=>false);s.on('will-download',e=>e.preventDefault());
  s.webRequest.onBeforeRequest((d,cb)=>{try{const u=new URL(d.url);cb({cancel:!(u.protocol==='infinity-run:'&&u.hostname===origin)&&u.protocol!=='data:'});}catch{cb({cancel:true});}});
  protocol.handle('infinity-run',req=>{const p=new URL(req.url).hostname===origin?runtime.resolve(req.url):null;return new Response(p?.body??'Not found',{status:p?200:404,headers:{'Content-Type':p?.type??'text/plain','Access-Control-Allow-Origin':'null','Content-Security-Policy':p?.policy??"default-src 'none'",'X-Content-Type-Options':'nosniff'}});});
  const w=new BrowserWindow({width:1000,height:700,title:data.project.name,autoHideMenuBar:true,webPreferences:{nodeIntegration:false,contextIsolation:true,sandbox:true,webviewTag:false,webSecurity:true,devTools:false}});
  w.webContents.setWindowOpenHandler(()=>({action:'deny'}));w.webContents.on('will-attach-webview',e=>e.preventDefault());
  const check=e=>{if(!runtime.resolve(e.url)||new URL(e.url).hostname!==origin)e.preventDefault();};w.webContents.on('will-navigate',check);w.webContents.on('will-frame-navigate',check);
  await w.loadURL(url);
 }).catch(e=>{console.error(e);app.exit(1);});app.on('window-all-closed',()=>app.quit());
}
function packEntry(){
 const fs=require('node:fs/promises'),path=require('node:path');
 async function run(){if(!['win32','linux'].includes(process.platform))throw Error('Portable build supports Windows and Linux');const binary=require('electron'),root=__dirname,dest=path.join(root,'dist','App-'+process.platform+'-'+process.arch);await fs.mkdir(path.dirname(dest),{recursive:true});await fs.mkdir(dest);await fs.cp(path.dirname(binary),dest,{recursive:true});const target=path.join(dest,'resources','app');await fs.mkdir(target,{recursive:true});for(const name of ['main.js','runtime.js','project.json','package.json','src'])await fs.cp(path.join(root,name),path.join(target,name),{recursive:true});await fs.rename(path.join(dest,path.basename(binary)),path.join(dest,process.platform==='win32'?'App.exe':'app'));console.log(dest);}
 run().catch(e=>{console.error(e);process.exitCode=1;});
}
function buildExport(core,data,sources,electronVersion){
 if(!data||typeof data.entry!=="string")throw Error("Invalid desktop export");
 const project=core.validate(data.project);if(!["app","web"].includes(project.type)||!project.files.some(x=>x.path===data.entry&&/\.html?$/i.test(x.path)))throw Error("Select an app or web HTML entry file");
 const names=["runtime.js","src/core.js","src/workspace.js"];for(const name of names)if(typeof sources[name]!=="string"||sources[name].length>1000000)throw Error("Missing runtime source");
 const pkg={name:"infinity-exported-app",productName:project.name,version:"1.0.0",private:true,main:"main.js",scripts:{start:"electron .","package:portable":"node package-app.js"},devDependencies:{electron:electronVersion}};
 return [{path:"package.json",text:JSON.stringify(pkg,null,2)},{path:"project.json",text:JSON.stringify({project,entry:data.entry})},{path:"main.js",text:"("+desktopEntry.toString()+")();\n"},{path:"package-app.js",text:"("+packEntry.toString()+")();\n"},...names.map(path=>({path,text:sources[path]})),{path:"README.txt",text:"Infinity desktop app export\nRun npm install, then npm start. After the first launch, run npm run package:portable to build an unsigned portable application. The runtime has no Node integration or network access. No app data is uploaded.\n"}];
}
module.exports=buildExport;
