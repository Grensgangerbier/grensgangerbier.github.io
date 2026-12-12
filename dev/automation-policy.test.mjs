import test from 'node:test';
import assert from 'node:assert/strict';
import {automationPlan,pushPreview} from './automation-policy.mjs';
test('production automation denied',()=>assert.throws(()=>automationPlan({environment:'PROD'})));
test('updates require backup, tests and approval',()=>{
 for(const key of ['backupVerified','testsPassed','approved']){
 const options={environment:'DEV',backupVerified:true,testsPassed:true,approved:true};options[key]=false;
 assert.equal(automationPlan(options).update,'blocked');
 }
 assert.equal(automationPlan({environment:'DEV',backupVerified:true,testsPassed:true,approved:true}).update,'eligible-for-dev-review');
});
test('push preview never accepts real messages',()=>{
 assert.throws(()=>pushPreview({message:'real'}));
 assert.equal(pushPreview({simulated:true,message:'Testalarm',severity:'alarm'}).urgent,true);
});
