import test from 'node:test';
import assert from 'node:assert/strict';
import {createRegistry} from './device-registry.mjs';
test('register supported devices and reject duplicates',()=>{
 const r=createRegistry(); r.add({id:'i',type:'inkbird',name:'Test Inkbird'});
 r.add({id:'p',type:'rapt-pill',name:'Test Pill'});
 assert.equal(r.list().length,2);
 assert.throws(()=>r.add({id:'i',type:'inkbird',name:'Duplicate'}));
 assert.throws(()=>r.add({id:'x',type:'unknown',name:'Unknown'}));
});
test('batch assignment and simulated readings',()=>{
 const r=createRegistry();r.add({id:'p',type:'rapt-pill',name:'Pill'});
 r.assign('p','TEST-001');assert.equal(r.read('p').batch,'TEST-001');
 assert.equal(r.read('p',{step:2}).sg,1.056);
 assert.equal(r.read('p',{scenario:'offline'}).sg,null);
 assert.equal(r.read('p',{scenario:'offline'}).temperature,null);
 assert.equal(r.read('p').simulated,true);
});
