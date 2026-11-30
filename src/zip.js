'use strict';
function zipFiles(files){
 function utf8(s){const out=[];for(const c of s){let n=c.codePointAt(0);if(n>=0xd800&&n<=0xdfff)n=0xfffd;if(n<128)out.push(n);else if(n<2048)out.push(192|(n>>6),128|(n&63));else if(n<65536)out.push(224|(n>>12),128|((n>>6)&63),128|(n&63));else out.push(240|(n>>18),128|((n>>12)&63),128|((n>>6)&63),128|(n&63));}return Uint8Array.from(out);}
 const chunks=[],central=[];let offset=0,centralSize=0;
 const table=Uint32Array.from({length:256},(_,i)=>{let n=i;for(let j=0;j<8;j++)n=n&1?0xedb88320^(n>>>1):n>>>1;return n>>>0;});
 function crc(b){let c=0xffffffff;for(const x of b)c=table[(c^x)&255]^(c>>>8);return (c^0xffffffff)>>>0;}
 function header(size,values){const b=new Uint8Array(size),v=new DataView(b.buffer);for(const [at,n,width] of values)width===2?v.setUint16(at,n,true):v.setUint32(at,n,true);return b;}
 if(!Array.isArray(files)||files.length>128||!files.length)throw Error("Invalid ZIP files.");
 for(const f of files){if(typeof f.path!=="string"||typeof f.text!=="string"||!f.path.split("/").every(p=>/^[a-zA-Z0-9_][a-zA-Z0-9_. -]*$/.test(p)))throw Error("Invalid ZIP entry.");const n=utf8(f.path),d=utf8(f.text),c=crc(d);
 const local=header(30,[[0,0x04034b50,4],[4,20,2],[6,0x800,2],[12,33,2],[14,c,4],[18,d.length,4],[22,d.length,4],[26,n.length,2]]);
 const cd=header(46,[[0,0x02014b50,4],[4,20,2],[6,20,2],[8,0x800,2],[14,33,2],[16,c,4],[20,d.length,4],[24,d.length,4],[28,n.length,2],[42,offset,4]]);
 chunks.push(local,n,d);central.push(cd,n);offset+=local.length+n.length+d.length;centralSize+=cd.length+n.length;
 }
 const end=header(22,[[0,0x06054b50,4],[8,files.length,2],[10,files.length,2],[12,centralSize,4],[16,offset,4]]);
 const out=new Uint8Array(offset+centralSize+22);let cursor=0;for(const b of [...chunks,...central,end]){out.set(b,cursor);cursor+=b.length;}return out;
}
if(typeof module!=='undefined')module.exports=zipFiles;
