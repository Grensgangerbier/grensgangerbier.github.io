import {createHash} from 'node:crypto';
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
 for(const p of ['./dashboard.mjs','./mock-inkbird.mjs','./devices.mjs','./device-registry.mjs','./simulator.js']) assert.doesNotMatch(read(p),/fetch\s*\(|https?:\/\/|firebase|WebSocket|XMLHttpRequest/);
});
test('production push disabled',()=>{
 assert.doesNotMatch(read('../firebase-messaging-sw.js'),/initializeApp|importScripts|firebase\.messaging/);
});

test('device management entry is present',()=>{
 const s=read('./index.html');
 for(const id of ['devices','device-type','device-name','add-device','device-scenario','device-next','device-list','device-message']) assert.ok(s.includes('id="'+id+'"'));
 const script=read('./simulator.js');
 assert.ok(s.includes('<script>'+script+'</script>'));
 assert.ok(s.includes("script-src 'sha256-"+createHash('sha256').update(script).digest('base64')+"'"));
 assert.ok(s.includes('id="load-status"'));
});

test('classic simulator matches tested modules',()=>{
 const parts=['mock-inkbird','device-registry','dashboard','devices'].map(p=>read('./'+p+'.mjs').replace(/^import .*;\n/gm,'').replace(/^export /gm,''));
 assert.equal(read('./simulator.js'),"'use strict';\n(()=>{\n"+parts.slice(0,2).join('\n')+"\n{\n"+parts[2]+"\n}\n{\n"+parts[3]+"\n}\ndocument.getElementById('load-status').textContent='Simulator actief';\n})();\n");
});
