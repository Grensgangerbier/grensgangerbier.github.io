import test from 'node:test';
import assert from 'node:assert/strict';
import {createNotifications} from './notifications.mjs';
import {createBackup,previewRestore} from './backup.mjs';
test('beer readiness requires confirmation and is not duplicated',()=>{
 const n=createNotifications();assert.equal(n.emit({id:'b',type:'beerReady'}),null);
 assert.equal(n.emit({id:'b',type:'beerReady',confirmed:true}).message,'HOPPA JE BIER IS KLAAR !!!🍻 🥳');
 assert.equal(n.emit({id:'b',type:'beerReady',confirmed:true}),null);
});
test('notification preferences and alarm severity',()=>{
 const n=createNotifications();n.setEnabled('agenda',false);assert.equal(n.emit({id:'a',type:'agenda'}),null);
 assert.equal(n.emit({id:'x',type:'offline'}).severity,'alarm');
});
test('backup preview is read only and rejects non DEV data',()=>{
 const data={devices:[{id:'d',simulated:true}],readings:[],notifications:[]};
 const json=createBackup(data,123);assert.deepEqual(previewRestore(json),{simulated:true,devices:1,readings:0,notifications:0,time:123});
 assert.throws(()=>previewRestore(json.replace('"DEV"','"PROD"')));
 assert.throws(()=>createBackup({...data,devices:[{id:'d',simulated:false}]}));
});
