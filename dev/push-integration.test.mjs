import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createDevPushSender} from './dev-push-sender.mjs';
import {createPushQueue} from './push-queue.mjs';
test('simulated event reaches DEV FCM transport once, with configured recipient',async()=>{
 const calls=[];const token='synthetic-token-'.repeat(3);
 const send=createDevPushSender({getAccessToken:async()=> 'synthetic-access',fetchImpl:async(url,options)=>{calls.push({url,body:JSON.parse(options.body)});return {ok:true}}});
 const queue=createPushQueue({send,allowedToken:token});
 const entry={id:'batch-ready-test',simulated:true,message:'HOPPA JE BIER IS KLAAR !!!🍻 🥳'};
 await Promise.all([queue.dispatch(entry),queue.dispatch(entry)]);
 assert.equal(calls.length,1);
 assert.equal(calls[0].url,'https://fcm.googleapis.com/v1/projects/grensganger-bier-dev/messages:send');
 assert.equal(calls[0].body.message.token,token);
 assert.equal(calls[0].body.message.notification.body,entry.message);
});
test('failed FCM response is uncertain, not successful',async()=>{
 const send=createDevPushSender({getAccessToken:async()=> 'synthetic-access',fetchImpl:async()=>({ok:false,status:403})});
 const queue=createPushQueue({send,allowedToken:'x'.repeat(40)});
 assert.deepEqual(await queue.dispatch({id:'failed',simulated:true,message:'Test'}),{status:'uncertain'});
});
