'use strict';
function createRuntime(core){
 const sessions=new Map(),types={html:"text/html; charset=utf-8",htm:"text/html; charset=utf-8",css:"text/css; charset=utf-8",js:"text/javascript; charset=utf-8",mjs:"text/javascript; charset=utf-8",json:"application/json",txt:"text/plain; charset=utf-8",svg:"image/svg+xml"};
 function start(data,id){if(!/^[a-f0-9-]{36}$/.test(id)||!data||typeof data.entry!=="string")throw Error("Invalid runtime");const p=core.validate(data.project);const files=new Map(p.files.map(f=>[f.path,f.text]));if(!files.has(data.entry)||!/\.html?$/i.test(data.entry))throw Error("Select an HTML entry file");if(sessions.size>=8)throw Error("Close a running preview first");sessions.set(id,files);return "infinity-run://"+id+"/"+data.entry.split("/").map(encodeURIComponent).join("/");}
 function resolve(raw){try{const u=new URL(raw);if(u.protocol!=="infinity-run:"||u.username||u.password||u.port)return null;const files=sessions.get(u.hostname);if(!files)return null;const name=decodeURIComponent(u.pathname.slice(1));if(!files.has(name))return null;const ext=name.split(".").at(-1).toLowerCase();if(!Object.hasOwn(types,ext))return null;return {body:files.get(name),type:types[ext],policy:"default-src 'none'; script-src infinity-run://"+u.hostname+" 'unsafe-inline'; style-src infinity-run://"+u.hostname+" 'unsafe-inline'; img-src infinity-run://"+u.hostname+" data:; connect-src 'none'; font-src 'none'; frame-src 'none'; object-src 'none'; form-action 'none'; base-uri 'none'; sandbox allow-scripts"};}catch{return null;}}
 function release(raw){try{const u=new URL(raw);if(u.protocol==="infinity-run:")sessions.delete(u.hostname);}catch{}}
 return {start,resolve,release};
}
module.exports=createRuntime;
