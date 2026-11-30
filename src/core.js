'use strict';
function createCore(){
  const types=Object.freeze({app:{label:"App Studio",starter:"// Your application starts here.\n"},game:{label:"Game Studio",starter:"// Your game starts here.\n"},web:{label:"Web Studio",starter:"<!doctype html>\n<html><body><h1>Hello Infinity</h1></body></html>\n"},computer:{label:"Computer Studio",starter:"// Design your virtual computer here.\n"},ai:{label:"AI Studio",starter:"// Design your AI assistant here.\n"},code:{label:"Code Studio",starter:"console.log('Hello Infinity');\n"}});
  const validType=t=>Object.prototype.hasOwnProperty.call(types,t);
  function nameOf(name){if(typeof name!=="string"||!name.trim()||name.trim().length>80)throw Error("Enter a project name of 1–80 characters.");return name.trim();}
  function make(name,type,id,now){if(!validType(type))throw Error("Unknown studio.");return validate({id,name:nameOf(name),type,content:types[type].starter,updated:now});}
  function validate(p){if(!p||typeof p.id!=="string"||!p.id||!validType(p.type)||typeof p.content!=="string"||p.content.length>1000000||typeof p.updated!=="string"||!Number.isFinite(Date.parse(p.updated)))throw Error("Invalid project data.");return {id:p.id,name:nameOf(p.name),type:p.type,content:p.content,updated:p.updated};}
  function parse(raw){const a=JSON.parse(raw);if(!Array.isArray(a))throw Error("Invalid workspace.");const out=a.map(validate);if(new Set(out.map(p=>p.id)).size!==out.length)throw Error("Duplicate project IDs.");return out;}
  function importProject(raw,id,now){const data=JSON.parse(raw);if(!data||data.schema!==1)throw Error("Unsupported backup format.");return validate({...validate(data.project),id,updated:now});}
  function exportProject(p){return JSON.stringify({schema:1,project:validate(p)},null,2);}
  return {types,make,validate,parse,importProject,exportProject,nameOf};
}
const infinityCore=createCore();
if(typeof module!=='undefined')module.exports=infinityCore;
