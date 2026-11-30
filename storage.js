'use strict';
function createStore(fs,path,core,uuid,dir){
 const target=path.join(dir,"workspace.json"),limit=32*1024*1024;
 let queue=Promise.resolve();
 async function readRaw(){try{const info=await fs.stat(target);if(info.size>limit)throw Error("Workspace exceeds recovery size limit; recover workspace.json manually.");return await fs.readFile(target,"utf8");}catch(e){if(e.code==="ENOENT")return null;throw e;}}
 function decode(raw){if(typeof raw!=="string"||raw.length>limit)throw Error("Invalid workspace size.");return core.parse(raw);}
 async function read(){const raw=await readRaw();return raw===null?null:JSON.stringify(decode(raw));}
 async function write(raw){
  const clean=JSON.stringify(decode(raw));if(Buffer.byteLength(clean,"utf8")>limit)throw Error("Workspace exceeds 32 MiB.");
  const operation=queue.then(async()=>{await fs.mkdir(dir,{recursive:true});const old=await readRaw();if(old!==null)decode(old);const temp=path.join(dir,"workspace-"+uuid()+".tmp");try{await fs.writeFile(temp,clean,{encoding:"utf8",flag:"wx",flush:true});await fs.rename(temp,target);}finally{await fs.rm(temp,{force:true}).catch(()=>{});}return true;});
  queue=operation.catch(()=>{});return operation;
 }
 return {read,readRaw,write};
}
module.exports=createStore;
