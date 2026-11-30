'use strict';
function storeV2(fs,path,core,uuid,dir,opts={}){
 const target=path.join(dir,"workspace.json"),backup=path.join(dir,"workspace.previous.json"),limit=32*1024*1024;
 const pause=opts.pause??(ms=>new Promise(resolve=>setTimeout(resolve,ms)));
 const platform=opts.platform??process.platform;
 let queue=Promise.resolve();
 async function readRaw(file=target){try{const info=await fs.stat(file);if(info.size>limit)throw Error("Workspace exceeds recovery size limit; recover workspace.json manually.");return await fs.readFile(file,"utf8");}catch(e){if(e.code==="ENOENT")return null;throw e;}}
 function decode(raw){if(typeof raw!=="string"||raw.length>limit)throw Error("Invalid workspace size.");return core.parse(raw);}
 async function read(){const raw=await readRaw();return raw===null?null:JSON.stringify(decode(raw));}
 async function replaceFile(temp,dest){for(let i=0;;i++){try{await fs.rename(temp,dest);return;}catch(e){if(platform!=="win32"||!["EPERM","EACCES","EBUSY"].includes(e.code)||i>=4)throw e;await pause(50*2**i);}}}
 async function syncDir(){if(platform==="win32")return;const handle=await fs.open(dir,"r");try{await handle.sync();}finally{await handle.close();}}
 async function atomic(dest,raw){const temp=path.join(dir,"workspace-"+uuid()+".tmp");let owned=false;try{const h=await fs.open(temp,"wx",0o600);owned=true;try{await h.writeFile(raw,"utf8");await h.sync();}finally{await h.close();}await replaceFile(temp,dest);await syncDir();}finally{if(owned)await fs.rm(temp,{force:true}).catch(()=>{});}}
 async function write(raw){
  const clean=JSON.stringify(decode(raw));if(Buffer.byteLength(clean,"utf8")>limit)throw Error("Workspace exceeds 32 MiB.");
  const operation=queue.then(async()=>{await fs.mkdir(dir,{recursive:true,mode:0o700});const old=await readRaw();if(old!==null){decode(old);if(old===clean)return true;await atomic(backup,old);}await atomic(target,clean);return true;});
  queue=operation.catch(()=>{});return operation;
 }
 async function readPrevious(){const raw=await readRaw(backup);if(raw!==null)decode(raw);return raw;}
 async function restoreCorrupt(raw){
  const clean=JSON.stringify(decode(raw));if(Buffer.byteLength(clean,"utf8")>limit)throw Error("Workspace exceeds 32 MiB.");
  const operation=queue.then(async()=>{const old=await readRaw();if(old===null)throw Error("No damaged workspace to restore.");let valid=true;try{decode(old);}catch{valid=false;}if(valid)throw Error("Workspace is valid; import copies instead.");const rescue=path.join(dir,"workspace.damaged-"+uuid()+".json");await atomic(rescue,old);await atomic(target,clean);return {rescue};});
  queue=operation.catch(()=>{});return operation;
 }
 return {read,readRaw,readPrevious,write,restoreCorrupt};
}
module.exports=storeV2;
