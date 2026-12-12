import test from 'node:test';
import assert from 'node:assert/strict';
import {periodBounds,selectHistory,historyStats,exportHistory} from './history.mjs';
const rows=[{time:100,id:'a',batch:'test',temperature:20,simulated:true},{time:200,id:'a',batch:'test',temperature:null,simulated:true},{time:300,id:'b',batch:'other',temperature:24,simulated:true},{time:150,id:'a',temperature:99,simulated:false}];
test('quick periods and custom validation',()=>{assert.deepEqual(periodBounds(6,21600000),{from:0,to:21600000});assert.throws(()=>periodBounds(2));assert.throws(()=>selectHistory(rows,{from:200,to:100}));});
test('inclusive dates and device and batch filters',()=>{assert.deepEqual(selectHistory(rows,{from:100,to:200,device:'a',batch:'test'}),rows.slice(0,2));});
test('missing readings not counted as zero',()=>{assert.deepEqual(historyStats(rows.slice(0,3)),{count:3,missing:1,min:20,max:24,average:22});assert.equal(historyStats([]).average,null);});
test('export excludes non-simulated readings',()=>{const x=JSON.parse(exportHistory(rows));assert.equal(x.environment,'DEV');assert.equal(x.readings.length,3);});
