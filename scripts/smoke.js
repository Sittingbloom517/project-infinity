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
 await wait("document.querySelector('#status').textContent==='Saved to disk.'");
 await js("[...document.querySelectorAll('#tabs button')].find(x=>x.textContent==='index.html').click()");
 await wait("document.querySelector('#content').value==='<h1>Smoke preview</h1>'");
 await js("[...document.querySelectorAll('#toolControls button')].find(x=>x.textContent==='Static HTML preview').click()");
 await wait("!!document.querySelector('#toolOutput iframe')");
 let verified=false;
 for(let i=0;i<100;i++){
  const frame=wc.mainFrame.frames.find(f=>f.url.startsWith('infinity-preview:'));
  if(frame){try{if(await frame.executeJavaScript("document.querySelector('h1')?.textContent")==='Smoke preview'){verified=true;break;}}catch{}}
  await delay(100);
 }
 assert.ok(verified,'Preview frame loaded');
 const loaded=JSON.parse(await js("window.infinityAI.readWorkspace()"));assert.equal(loaded[0].files.find(f=>f.path==='style.css').text,'h1 {color:red}');
 const reloaded=new Promise(resolve=>wc.once('did-finish-load',resolve));wc.reload();await reloaded;
 await wait("document.body.dataset.ready==='true' && document.querySelector('#projects button')?.textContent.includes('Smoke project')");
 await js("document.querySelector('#projects button').click()");
 await wait("document.querySelector('#content').value==='<h1>Smoke preview</h1>'");
}
module.exports={run};
