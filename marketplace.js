'use strict';
function marketplace(core){
 const URL="https://raw.githubusercontent.com/Sittingbloom517/project-infinity/infinity-v0.1-foundation/catalog.json";
 function validate(raw){if(typeof raw!=="string"||raw.length>524288)throw Error("Catalog exceeds size limit");const data=JSON.parse(raw);if(!data||data.schema!==1||!Array.isArray(data.templates)||data.templates.length>50)throw Error("Invalid catalog");const ids=new Set();return data.templates.map(t=>{if(!t||typeof t.id!=="string"||!/^[a-z0-9-]{1,60}$/.test(t.id)||ids.has(t.id)||typeof t.description!=="string"||t.description.length>300)throw Error("Invalid catalog entry");ids.add(t.id);const p=core.template(JSON.stringify({schema:1,name:t.name,type:t.type,files:t.files}),t.id,"2026-01-01T00:00:00Z");return {id:t.id,name:p.name,type:p.type,description:t.description,files:p.files};});}
 async function fetchCatalog(fetch){const response=await fetch(URL,{redirect:"error",signal:AbortSignal.timeout(15000),headers:{Accept:"application/json"}});if(!response.ok)throw Error("Catalog HTTP "+response.status);if(!response.body)throw Error("Empty catalog response");const reader=response.body.getReader(),decoder=new TextDecoder();let total=0,raw="";try{while(true){const {done,value}=await reader.read();if(done)break;total+=value.byteLength;if(total>524288){await reader.cancel();throw Error("Catalog exceeds size limit");}raw+=decoder.decode(value,{stream:true});}raw+=decoder.decode();return validate(raw);}finally{reader.releaseLock();}}
 return {URL,validate,fetchCatalog};
}
module.exports=marketplace(require('./src/workspace'));
