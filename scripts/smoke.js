'use strict';
const assert=require('node:assert/strict');
const {setTimeout:delay}=require('node:timers/promises');
async function run(win){
 const wc=win.webContents;
 async function js(code){try{new Function(code);return await wc.executeJavaScript(code,true);}catch(e){throw Error('Renderer test failed: '+code+'; '+e.message);}}
 async function wait(code){for(let i=0;i<100;i++){if(await js(code))return;await delay(100);}throw Error('Timed out: '+code+'; status: '+await js("document.querySelector('#status')?.textContent")+'; output: '+await js("document.querySelector('#toolOutput')?.textContent"));}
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
 async function click(label){await js("[...document.querySelectorAll('button')].find(x=>x.textContent==="+JSON.stringify(label)+").click()");}
 await click('Run isolated project');
 await wait("document.querySelector('#status').textContent==='Project running in isolated window.'");
 const running=require('electron').BrowserWindow.getAllWindows().find(w=>w.id!==win.id);
 assert.ok(running);const debug=running.webContents.debugger;debug.attach('1.3');try{const result=await debug.sendCommand('Runtime.evaluate',{expression:"document.querySelector('h1')?.textContent",returnByValue:true});assert.equal(result.result.value,'Smoke preview');const safe=await debug.sendCommand('Runtime.evaluate',{expression:'typeof window.require',returnByValue:true});assert.equal(safe.result.value,'undefined');}finally{debug.detach();}
 await click('Stop isolated project');
 await click('Visual layout designer');
 await wait("!!document.querySelector('#toolOutput .studio-panel')");
 await click('Add component');
 await click('Save layout & generated HTML');
 await wait("!![...document.querySelectorAll('#tabs button')].find(x=>x.textContent==='infinity-layout.html')");await click('infinity-layout.html');await wait("document.querySelector('#content').value.includes('Hello Infinity')");
 assert.match(await js("document.querySelector('#content').value"),/Hello Infinity/);
 await click('Declarative plugins');
 await click('Review plugin');
 await click('Apply reviewed action');
 await wait("document.querySelector('#content').value.includes('// note')");
 async function make(name,type){
  await js("document.querySelector('#new').click();document.querySelector('#name').value="+JSON.stringify(name)+";document.querySelector('#type').value="+JSON.stringify(type)+";document.querySelector('#createForm').requestSubmit()");
  await wait("document.querySelector('#heading').textContent==="+JSON.stringify(name));
 }
 await make('CPU smoke','computer');await click('CPU debugger');await click('Run');
 await wait("document.querySelector('#toolOutput pre')?.textContent.includes('Output: 12')");
 await make('Game smoke','game');await click('Scene editor / isometric');await wait("!!document.querySelector('#toolOutput canvas')");await click('Add object');await click('Perspective 3D view');await click('Orbit right');await click('Play 3D (Space to jump)');await click('Stop scene');await click('Save scene');await wait("document.querySelector('#content').value.includes('objects')");
 await make('AI smoke','ai');await click('Conversation studio');await wait("!!document.querySelector('#toolOutput textarea')");await click('Save conversation');await wait("document.querySelector('#content').value==='[]'");
 await click('Template library');await click('JavaScript utilities · Code Studio');await wait("document.querySelector('#heading').textContent==='JavaScript utilities'");await click('Code tools');await click('Go to line');assert.equal(await js("document.querySelector('#content').selectionStart"),0);
 await js("document.querySelector('#content').value='console.log(123456789)';document.querySelector('#content').dispatchEvent(new Event('input'))");await wait("document.querySelector('#status').textContent==='Saved to disk.'");await click('Run isolated project');await wait("document.querySelector('#toolOutput pre')?.textContent.includes('123456789')");await click('Stop isolated project');
}
module.exports={run};
