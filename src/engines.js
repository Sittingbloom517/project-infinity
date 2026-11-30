'use strict';
function engines(){
 function escapeHTML(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
 function component(kind,text){const safe=escapeHTML(text);switch(kind){case "heading":return "<h2>"+safe+"</h2>";case "paragraph":return "<p>"+safe+"</p>";case "button":return '<button type="button">'+safe+"</button>";case "input":return '<label>'+safe+' <input type="text"></label>';case "card":return "<section><h3>"+safe+"</h3><p>Card content</p></section>";default:throw Error("Unknown component.");}}
 function insert(html,markup){return /<\/body\s*>/i.test(html)?html.replace(/<\/body\s*>/i,()=>markup+"\n</body>"):html+"\n"+markup;}
 function game(raw){const d=JSON.parse(raw);if(!d||typeof d!=="object")throw Error("Invalid game configuration.");for(const [k,min,max] of [["width",240,1200],["height",180,800],["speed",20,600]])if(!Number.isInteger(d[k])||d[k]<min||d[k]>max)throw Error("Invalid "+k+" ("+min+"–"+max+").");for(const k of ["player","target","background"])if(typeof d[k]!=="string"||!/^#[0-9a-f]{6}$/i.test(d[k]))throw Error("Invalid color: "+k);return d;}
 function frame(s,keys,dt,c,random){const x=Math.max(12,Math.min(c.width-12,s.x+((keys.right?1:0)-(keys.left?1:0))*c.speed*dt)),y=Math.max(12,Math.min(c.height-12,s.y+((keys.down?1:0)-(keys.up?1:0))*c.speed*dt));return Math.hypot(x-s.tx,y-s.ty)<24?{x,y,tx:24+random()*(c.width-48),ty:24+random()*(c.height-48),score:s.score+1}:{...s,x,y};}
 function vm(source,max=10000){
  const lines=source.split(/\r?\n/).map(x=>x.split(";")[0].trim()).filter(Boolean),labels=new Map(),code=[];
  for(const l of lines){if(/^[A-Za-z_]\w*:$/.test(l)){const k=l.slice(0,-1).toUpperCase();if(labels.has(k))throw Error("Duplicate label "+k);labels.set(k,code.length);}else code.push(l);}
  let a=0,pc=0,steps=0,halted=false;const memory=new Int32Array(256),output=[];
  const number=v=>{if(!/^-?\d+$/.test(v??"")||!Number.isSafeInteger(Number(v)))throw Error("Invalid integer: "+v);return Number(v)|0;};
  const addr=v=>{const n=Number(v);if(!/^\d+$/.test(v??"")||!Number.isInteger(n)||n<0||n>255)throw Error("Address outside memory");return n;};
  const jump=v=>{const k=(v??"").toUpperCase();if(!labels.has(k))throw Error("Unknown label "+v);return labels.get(k);};
  while(pc<code.length&&!halted){if(++steps>max)throw Error("Instruction limit reached.");const [op,arg,...rest]=code[pc++].split(/\s+/);if(rest.length||(["PRINT","HALT"].includes(op.toUpperCase())?arg!==undefined:arg===undefined))throw Error("Invalid operands: "+op);switch(op.toUpperCase()){case "SET":a=number(arg);break;case "ADD":a=(a+number(arg))|0;break;case "SUB":a=(a-number(arg))|0;break;case "MUL":a=Math.imul(a,number(arg));break;case "STORE":memory[addr(arg)]=a;break;case "LOAD":a=memory[addr(arg)];break;case "JMP":pc=jump(arg);break;case "JZ":if(a===0)pc=jump(arg);break;case "PRINT":output.push(a);break;case "HALT":halted=true;break;default:throw Error("Unknown instruction "+op);}}
  return {a,pc,steps,halted,output,memory:Array.from(memory)};
 }
 return {component,insert,game,frame,vm};
}
const infinityEngines=engines();
if(typeof module!=='undefined')module.exports=infinityEngines;
