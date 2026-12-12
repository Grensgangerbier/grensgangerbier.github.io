import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createPushQueue} from './push-queue.mjs';
const entry={id:'event-1',simulated:true,message:'Test'};
const allowedToken='x'.repeat(40);
test('concurrent duplicate events only send once',async()=>{
 let count=0;const q=createPushQueue({allowedToken,send:async()=>{count++;return {accepted:true}}});
 await Promise.all([q.dispatch(entry),q.dispatch(entry)]);
 assert.equal(count,1);assert.deepEqual(await q.dispatch(entry),{status:'accepted'});
});
test('uncertain delivery is not blindly repeated',async()=>{
 let count=0;const q=createPushQueue({allowedToken,send:async()=>{count++;throw Error('network')}});
 assert.deepEqual(await q.dispatch(entry),{status:'uncertain'});
 await q.dispatch(entry);assert.equal(count,1);
});
test('real events rejected before sending',async()=>{
 const q=createPushQueue({allowedToken,send:async()=>assert.fail('unexpected send')});
 await assert.rejects(q.dispatch({...entry,simulated:false}));
});
