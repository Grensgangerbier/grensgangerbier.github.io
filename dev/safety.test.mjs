import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read = p => readFileSync(new URL(p,import.meta.url),'utf8');
test('main DEV entry remains fail closed',()=>{
 const s=read('../index.html');
 assert.match(s,/throw new Error\("DEV veiligheidsstop/);
 assert.match(s,/connect-src 'none'/);
 assert.doesNotMatch(s,/grensganger-bier\.firebaseapp\.com|grensganger-inkbird\.yordiwubkes\.workers\.dev/);
});
test('simulator has no external connections',()=>{
 const s=read('./index.html');
 assert.match(s,/connect-src 'none'/);
 assert.match(s,/worker-src 'none'/);
 for(const p of ['./dashboard.mjs','./mock-inkbird.mjs','./devices.mjs','./device-registry.mjs']) assert.doesNotMatch(read(p),/fetch\s*\(|https?:\/\/|firebase|WebSocket|XMLHttpRequest/);
});
test('production push disabled',()=>{
 assert.doesNotMatch(read('../firebase-messaging-sw.js'),/initializeApp|importScripts|firebase\.messaging/);
});

test('device management entry is present',()=>{
 const s=read('./index.html');
 for(const id of ['devices','device-type','device-name','add-device','device-scenario','device-next','device-list','device-message']) assert.ok(s.includes('id="'+id+'"'));
 assert.ok(s.includes('src="./devices.mjs"'));
});
