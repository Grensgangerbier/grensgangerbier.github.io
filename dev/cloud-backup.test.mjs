import test from 'node:test';
import assert from 'node:assert/strict';
import {createCloudBackup} from './cloud-backup.mjs';
import {createBackup} from './backup.mjs';
const json=createBackup({devices:[],readings:[],notifications:[]});
test('cloud adapter refuses production',()=>assert.throws(()=>createCloudBackup({projectId:'grensganger-bier',uid:'test',write:()=>{},read:()=>{}})));
test('cloud backup writes only isolated path and verifies readback',async()=>{
 const store=new Map();const b=createCloudBackup({projectId:'grensganger-bier-dev',uid:'test',write:async(p,v)=>store.set(p,v),read:async p=>store.get(p)});
 await b.save(json);assert.deepEqual([...store.keys()],['private/dev-backup-test']);assert.equal((await b.preview()).simulated,true);
});
test('cloud backup detects corrupted readback',async()=>{
 const b=createCloudBackup({projectId:'grensganger-bier-dev',uid:'test',write:async()=>{},read:async()=>({json:'invalid'})});
 await assert.rejects(b.save(json),/verificatie/);
});
