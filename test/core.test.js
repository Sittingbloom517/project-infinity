const test=require('node:test');
const assert=require('node:assert/strict');
const core=require('../src/core');
function checks(c,assert,rejects){
 const now="2026-11-30T12:00:00Z",p=c.make(" Demo ","web","one",now);
 assert(p.name==="Demo");assert(p.content.includes("<html>"));assert(c.parse(JSON.stringify([p]))[0].id==="one");assert(c.importProject(c.exportProject(p),"two",now).id==="two");rejects(()=>c.make(" ","web","x",now));rejects(()=>c.make("X","toString","x",now));rejects(()=>c.parse(JSON.stringify([p,p])));rejects(()=>c.importProject('{"schema":2}',"x",now));rejects(()=>c.parse("{}"));assert(Object.keys(c.types).length===6);rejects(()=>c.validate({...p,content:"x".repeat(1000001)}));rejects(()=>c.validate({...p,updated:"invalid"}));
}
test('workspace validation and backup round trip (12 assertions)',()=>checks(core,assert.ok,assert.throws));
