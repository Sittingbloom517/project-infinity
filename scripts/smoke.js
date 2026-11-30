'use strict';
const assert=require('node:assert/strict');
const {setTimeout:delay}=require('node:timers/promises');
async function run(win){
 const wc=win.webContents;
 async function js(code){return wc.executeJavaScript(code,true);}
 async function wait(code){for(let i=0;i<100;i++){if(await js(code))return;await delay(100);}throw Error('Timed out: '+code);}
 await wait("document.body.dataset.ready==='true'");
 assert.equal(await js("typeof window.infinityAI.writeWorkspace"),"function");
 assert.equal(await js("typeof window.require"),"undefined");
 await js("document.querySelector('#new').click();document.querySelector('#name').value='Smoke project';document.querySelector('#type').value='web';document.querySelector('#createForm').requestSubmit()");
 await wait("document.querySelector('#heading').textContent==='Smoke project'");
 await js("document.querySelector('#content').value='<h1>Smoke preview</h1>';document.querySelector('#content').dispatchEvent(new Event('input'))");
 await wait("document.querySelector('#status').textContent==='Saved to disk.'");
 await js("document.querySelector('#addFile').click();document.querySelector('#filePath').value='style.css';document.querySelector('#fileForm').requestSubmit()");
 await wait("document.querySelector('#tabs [aria-current=true]')?.textContent==='style.css'");
 await js("document.querySelector('#content').value='h1 {color:red}';document.querySelector('#content').dispatchEvent(new Event('input'))");
 await js("[...document.querySelectorAll('#tabs button')].find(x=>x.textContent==='index.html').click()");
 await wait("document.querySelector('#content').value==='<h1>Smoke preview</h1>'");
 await js("[...document.querySelectorAll('#toolControls button')].find(x=>x.textContent==='Static HTML preview').click()");
 await wait("!!document.querySelector('#toolOutput iframe')");
 const debuggerAPI=wc.debugger;
 debuggerAPI.attach('1.3');
 try {
  await debuggerAPI.sendCommand('DOM.enable');
  let verified=false,lastError='',lastFrames=[];
  const contains=(node)=>!!node&&(node.nodeName==='H1'&&(node.children??[]).some(c=>c.nodeValue==='Smoke preview')||[...(node.children??[]),node.contentDocument,...(node.shadowRoots??[])].filter(Boolean).some(contains));
  for(let i=0;i<100&&!verified;i++){
   try{
    const {root}=await debuggerAPI.sendCommand('DOM.getDocument',{depth:-1,pierce:true});
    verified=contains(root);
    const {targetInfos}=await debuggerAPI.sendCommand('Target.getTargets');
    lastFrames=targetInfos.filter(t=>t.type==='iframe').map(t=>t.url);
    for(const target of targetInfos.filter(t=>t.type==='iframe'&&t.url.startsWith('infinity-preview:'))){
     if(verified)break;
     const {sessionId}=await debuggerAPI.sendCommand('Target.attachToTarget',{targetId:target.targetId,flatten:true});
     try{
      await debuggerAPI.sendCommand('DOM.enable',{},sessionId);
      const child=await debuggerAPI.sendCommand('DOM.getDocument',{depth:-1,pierce:true},sessionId);
      verified=contains(child.root);
     }finally{await debuggerAPI.sendCommand('Target.detachFromTarget',{sessionId}).catch(()=>{});}
    }
   }catch(e){lastError=e.message;}
   if(!verified)await delay(100);
  }
  assert.ok(verified,'Preview DOM not found. Targets: '+JSON.stringify(lastFrames)+'; frame URLs: '+JSON.stringify(wc.mainFrame.frames.map(f=>f.url))+'; last CDP error: '+lastError);
 }finally{debuggerAPI.detach();}

 const loaded=JSON.parse(await js("window.infinityAI.readWorkspace()"));assert.equal(loaded[0].files.find(f=>f.path==='style.css').text,'h1 {color:red}');
 const reloaded=new Promise(resolve=>wc.once('did-finish-load',resolve));wc.reload();await reloaded;
 await wait("document.body.dataset.ready==='true' && document.querySelector('#projects button')?.textContent.includes('Smoke project')");
 await js("document.querySelector('#projects button').click()");
 await wait("document.querySelector('#content').value==='<h1>Smoke preview</h1>'");
}
module.exports={run};
