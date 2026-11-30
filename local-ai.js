'use strict';
function localAIService(){
 const base="http://127.0.0.1:11434";
 const localName=n=>typeof n==="string"&&/^[a-zA-Z0-9_./:-]{1,120}$/.test(n)&&!/(?:[-:]cloud)(?:$|[:/])/i.test(n);
 async function request(fetch,path,body){const response=await fetch(base+path,{method:body?"POST":"GET",...(body?{headers:{"Content-Type":"application/json"},body:JSON.stringify(body)}:{}),redirect:"error",signal:AbortSignal.timeout(path==="/api/chat"?120000:15000)});if(!response.ok)throw Error("Ollama HTTP "+response.status);return response.json();}
 async function models(fetch){const result=await request(fetch,"/api/tags");return Array.isArray(result.models)?result.models.map(x=>x.name).filter(localName).slice(0,200):[];}
 async function chat(fetch,d){if(!d||!localName(d.model)||typeof d.system!=="string"||d.system.length>16000||!Array.isArray(d.messages)||d.messages.length<1||d.messages.length>20||d.messages.some(m=>!m||!["user","assistant"].includes(m.role)||typeof m.content!=="string"||m.content.length>16000)||d.messages.reduce((n,m)=>n+m.content.length,0)>64000||d.messages.at(-1).role!=="user")throw Error("Invalid local chat request.");const info=await request(fetch,"/api/show",{model:d.model});if(info.remote_host||info.remote_model||/^\s*FROM\s+https?:/im.test(info.modelfile??""))throw Error("Remote models are not supported.");const result=await request(fetch,"/api/chat",{model:d.model,messages:[{role:"system",content:d.system},...d.messages.map(m=>({role:m.role,content:m.content}))],stream:false,options:{num_predict:1024}});if(typeof result.message?.content!=="string"||result.message.content.length>1000000)throw Error("Invalid Ollama response.");return result.message.content;}
 return {models,chat};
}
module.exports=localAIService();
