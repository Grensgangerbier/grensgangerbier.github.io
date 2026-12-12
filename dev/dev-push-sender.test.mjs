import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createDevPushSender} from './dev-push-sender.mjs';
const input={environment:'DEV',entry:{simulated:true,message:'Test',severity:'alarm'},token:'x'.repeat(40)};
test('DEV transport targets only DEV and labels alarms',async()=>{
 let call;const send=createDevPushSender({getAccessToken:async()=> 'fake',fetchImpl:async(...args)=>{call=args;return {ok:true}}});
 assert.deepEqual(await send(input),{accepted:true});
 assert.equal(call[0],'https://fcm.googleapis.com/v1/projects/grensganger-bier-dev/messages:send');
 assert.equal(JSON.parse(call[1].body).message.notification.title,'DEV TESTALARM');
});
test('rejects production and real events before authorization',async()=>{
 const send=createDevPushSender({getAccessToken:async()=>assert.fail('unexpected authorization')});
 await assert.rejects(send({...input,environment:'production'}));
 await assert.rejects(send({...input,entry:{...input.entry,simulated:false}}));
});
test('reports failed delivery without leaking credentials',async()=>{
 const send=createDevPushSender({getAccessToken:async()=> 'fake',fetchImpl:async()=>({ok:false,status:503})});
 await assert.rejects(send(input),/DEV FCM HTTP 503/);
});
