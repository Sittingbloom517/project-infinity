'use strict';
function workspace(base){
 const limit=1000000;
 const pathOf=function pathsSafe(s){if(typeof s!=="string"||s.length>160||!s.split("/").every(p=>/^[a-zA-Z0-9_][a-zA-Z0-9_. -]*$/.test(p)&&!p.endsWith(".")&&!p.endsWith(" ")&&!/^(con|prn|aux|nul|com[0-9]|lpt[0-9])$/i.test(p.split(".")[0].trim())))throw Error("Invalid portable file path.");return s;};
 const starter={app:"index.html",web:"index.html",game:"game.json",computer:"main.asm",ai:"prompt.txt",code:"main.js"};
 const initial={app:"<h1>My app</h1>\n<p>Build your interface here.</p>",web:"<!doctype html>\n<html><body><h1>Hello Infinity</h1></body></html>",game:'{"width":640,"height":360,"speed":220,"player":"#a78bfa","target":"#34d399","background":"#161927"}',computer:"SET 5\nADD 7\nPRINT\nHALT",ai:"You are a helpful assistant.",code:"console.log('Hello Infinity');\n"};
 function validate(p){
  if(!p||typeof p!=="object")throw Error("Invalid project.");
  const old=base.validate({...p,content:p.content??""});
  const files=p.files??[{path:starter[old.type],text:old.content}];
  if(!Array.isArray(files)||files.length<1||files.length>128)throw Error("Projects require 1–128 files.");
  const normalized=files.map(f=>{if(!f||typeof f.text!=="string"||f.text.length>limit)throw Error("Invalid file.");return {path:pathOf(f.path),text:f.text};});
  const keys=normalized.map(f=>f.path.toLowerCase());if(new Set(keys).size!==keys.length||keys.some(k=>keys.some(q=>q.startsWith(k+"/"))))throw Error("Conflicting file paths.");
  if(normalized.reduce((n,f)=>n+f.text.length,0)>limit)throw Error("Project exceeds one million characters.");
  const active=normalized.some(f=>f.path===p.active)?p.active:normalized[0].path;
  return {...old,content:normalized[0].text,files:normalized,active};
 }
 function make(name,type,id,now){const p=base.make(name,type,id,now);return validate({...p,files:[{path:starter[type],text:initial[type]}]});}
 function parse(raw){const a=JSON.parse(raw);if(!Array.isArray(a)||a.length>4096)throw Error("Invalid workspace.");const out=a.map(validate);if(new Set(out.map(p=>p.id)).size!==out.length)throw Error("Duplicate project IDs.");return out;}
 function selectFile(p,path){if(!p.files.some(f=>f.path===path))throw Error('File not found.');return validate({...p,active:path});}
 function add(p,path,text=""){return validate({...p,files:[...p.files,{path:pathOf(path),text}],active:path});}
 function edit(p,text){return validate({...p,files:p.files.map(f=>f.path===p.active?{...f,text}:f)});}
 function rename(p,path){return validate({...p,files:p.files.map(f=>f.path===p.active?{...f,path:pathOf(path)}:f),active:path});}
 function remove(p){if(p.files.length===1)throw Error("Keep at least one file.");return validate({...p,files:p.files.filter(f=>f.path!==p.active),active:null});}
 function importProject(raw,id,now){const d=JSON.parse(raw);if(!d||![1,2].includes(d.schema))throw Error("Unsupported backup format.");return validate({...validate(d.project),id,updated:now});}
 function exportProject(p){const clean=validate(p);const {content,...project}=clean;return JSON.stringify({schema:2,project},null,2);}
 function template(raw,id,now){const t=JSON.parse(raw);if(!t||t.schema!==1||typeof t.name!=="string"||!Array.isArray(t.files))throw Error("Invalid template manifest.");return validate({...make(t.name,t.type,id,now),files:t.files,active:null});}
 function replace(text,find,replacement){if(!find)throw Error("Enter text to find.");const pieces=text.split(find);if(text.length+(pieces.length-1)*(replacement.length-find.length)>limit)throw Error("Replacement exceeds file limit.");return pieces.join(replacement);}
 return {...base,validate,make,parse,selectFile,add,edit,rename,remove,importProject,exportProject,template,replace};
}
const infinityWorkspace=workspace(typeof module!=='undefined'?require('./core'):infinityCore);
if(typeof module!=='undefined')module.exports=infinityWorkspace;
