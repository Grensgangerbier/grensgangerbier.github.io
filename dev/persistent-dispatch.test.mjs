import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createPersistentDispatch} from './persistent-dispatch.mjs';
test('DEV dispatch rejects unauthorized callers and deduplicates across instances',async()=>{
 const rows=new Map();let sends=0;
 const config={store:{async claim(id){if(rows.has(id))return false;rows.set(id,'pending');return true;},async finish(id,status){rows.set(id,status);}},authorize:async p=>p==='owner',allowedToken:'x'.repeat(40),send:async()=>{sends++;return {accepted:true};}};
 const entry={id:'one',simulated:true,message:'Test'};
 await assert.rejects(createPersistentDispatch(config)({principal:'other',entry}),/Unauthorized/);
 assert.equal(rows.size,0);
 const results=await Promise.all([createPersistentDispatch(config)({principal:'owner',entry}),createPersistentDispatch(config)({principal:'owner',entry})]);
 assert.deepEqual(results.map(r=>r.status).sort(),['accepted','already-claimed']);
 assert.equal(sends,1);
 await assert.rejects(createPersistentDispatch(config)({principal:'owner',entry:{...entry,simulated:false}}),/DEV event/);
});
test('ambiguous delivery is not automatically repeated',async()=>{
 let claimed=false,sends=0;
 const config={store:{async claim(){if(claimed)return false;claimed=true;return true;},async finish(){}},authorize:async()=>true,allowedToken:'x'.repeat(40),send:async()=>{sends++;throw Error('network');}};
 const request={entry:{id:'two',simulated:true,message:'Test'}};
 assert.equal((await createPersistentDispatch(config)(request)).status,'uncertain');
 assert.equal((await createPersistentDispatch(config)(request)).status,'already-claimed');
 assert.equal(sends,1);
});
