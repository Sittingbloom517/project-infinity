'use strict';
function previewService(){
 const policy="default-src 'none'; script-src 'none'; style-src 'unsafe-inline'; img-src data:; form-action 'none'; base-uri 'none'; frame-src 'none'; object-src 'none'; sandbox";
 const pages=new Map();
 function create(data,id){if(!data||typeof data.html!=="string"||typeof data.css!=="string"||data.html.length+data.css.length>1000000||!/^[a-f0-9-]{36}$/.test(id))throw Error("Invalid preview.");const url="infinity-preview://local/"+id;const css=data.css.replace(/<\/style/gi,"<\\/style");const html=data.html.replace(/<!doctype[^>]*>/i,"");if(pages.size>=16)pages.delete(pages.keys().next().value);pages.set(url,"<!doctype html><meta charset=utf-8><style>"+css+"</style>"+html);return url;}
 function get(url){return pages.get(url);}
 function release(url){pages.delete(url);}
 return {policy,create,get,release};
}
module.exports=previewService;
