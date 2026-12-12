import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
test('push files target DEV only and require permission',()=>{
 const client=readFileSync('dev/push.mjs','utf8'),sw=readFileSync('dev/push-sw.js','utf8');
 for(const source of [client,sw]){assert.match(source,/projectId:"grensganger-bier-dev"/);assert.match(source,/https:\/\/grensganger-bier-dev\.pages\.dev/);assert.doesNotMatch(source,/workers\.dev|service_account/)}
 assert.match(client,/Notification\.requestPermission/);assert.match(client,/deleteToken/);assert.match(client,/scope:'\.\/push-test\/'/);
});
