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
