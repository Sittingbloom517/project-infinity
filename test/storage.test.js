'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs/promises');
const os=require('node:os');
const path=require('node:path');
const {randomUUID}=require('node:crypto');
const core=require('../src/workspace');
const createStore=require('../storage');
test('disk storage serializes writes, persists data and protects corrupt input',async()=>{
 const dir=await fs.mkdtemp(path.join(os.tmpdir(),'infinity-test-'));
 try{
 const store=createStore(fs,path,core,randomUUID,dir);
 assert.equal(await store.read(),null);
 const p=core.make('First','code','a',new Date().toISOString());
 const a=JSON.stringify([p]),b=JSON.stringify([{...p,name:'Second'}]);
 await Promise.all([store.write(a),store.write(b)]);
 assert.equal(JSON.parse(await store.read())[0].name,'Second');
 await assert.rejects(store.write('broken'));assert.equal(JSON.parse(await store.read())[0].name,'Second');
 await fs.writeFile(path.join(dir,'workspace.json'),'bad');
 await assert.rejects(store.read());await assert.rejects(store.write(a));assert.equal(await store.readRaw(),'bad');
 }finally{await fs.rm(dir,{recursive:true,force:true});}
});

test('previous valid snapshot survives replacement failure and transient Windows errors retry',async()=>{
 const dir=await fs.mkdtemp(path.join(os.tmpdir(),'infinity-retry-'));
 try{
 const p=core.make('First','code','a',new Date().toISOString());
 const a=JSON.stringify([p]),b=JSON.stringify([{...p,name:'Second'}]),c=JSON.stringify([{...p,name:'Third'}]);
 let failures=0,block=false;
 const injected={...fs,rename:async(from,to)=>{if(to.endsWith('workspace.json')&&(block||failures++<2)){const e=Error('sharing violation');e.code='EPERM';throw e;}return fs.rename(from,to);}};
 const store=createStore(injected,path,core,randomUUID,dir,{platform:'win32',pause:async()=>{}});
 await store.write(a);assert.ok(failures>=3);
 await store.write(b);assert.equal(JSON.parse(await store.readPrevious())[0].name,'First');
 block=true;await assert.rejects(store.write(c));assert.equal(JSON.parse(await store.read())[0].name,'Second');assert.equal(JSON.parse(await store.readPrevious())[0].name,'Second');
 }finally{await fs.rm(dir,{recursive:true,force:true});}
});

test('explicit corrupt workspace restore preserves original and rejects replacing healthy data',async()=>{const dir=await fs.mkdtemp(path.join(os.tmpdir(),'infinity-restore-'));try{const store=createStore(fs,path,core,randomUUID,dir);const p=core.make('Restored','web','1',new Date().toISOString()),raw=JSON.stringify([p]);await fs.writeFile(path.join(dir,'workspace.json'),'damaged');const result=await store.restoreCorrupt(raw);assert.equal(await fs.readFile(result.rescue,'utf8'),'damaged');assert.equal(JSON.parse(await store.read())[0].name,'Restored');await assert.rejects(store.restoreCorrupt(raw));}finally{await fs.rm(dir,{recursive:true,force:true});}});
