// Standalone history demo, deliberately separate from live devices.
const $=id=>document.getElementById(id);
const now=Date.now(), rows=[];
for(let i=720;i>=0;i--)for(const id of ['inkbird','rapt-pill']){
 const missing=i%37===0;
 rows.push({time:now-i*3600000,id,batch:id==='inkbird'?'Testbrouwsel A':'Testbrouwsel B',temperature:missing?null:Math.round((20+Math.sin(i/5)*1.5)*10)/10,simulated:true});
}
const local=t=>{const d=new Date(t);return new Date(t-d.getTimezoneOffset()*60000).toISOString().slice(0,16)};
$('history-from').value=local(now-86400000);$('history-to').value=local(now);
let selected=[];
function render(){
 const custom=$('history-period').value==='custom';$('history-custom').hidden=!custom;
 try{
 const bounds=custom?{from:new Date($('history-from').value).getTime(),to:new Date($('history-to').value).getTime()}:periodBounds(Number($('history-period').value),Math.max(now,...rows.slice(-100).map(r=>r.time)));
 selected=selectHistory(rows,{...bounds,device:$('history-device').value||null,batch:$('history-batch').value||null});
 const s=historyStats(selected);
 $('history-summary').textContent=s.count+' metingen · '+s.missing+' ontbrekend · min '+fmt(s.min)+' · max '+fmt(s.max)+' · gemiddeld '+fmt(s.average);
 $('history-error').textContent='';$('history-export').disabled=!selected.length;
 const svg=$('history-chart');while(svg.firstChild)svg.removeChild(svg.firstChild);
 const ns='http://www.w3.org/2000/svg';
 function line(x1,y1,x2,y2,color){const e=document.createElementNS(ns,'line');for(const [k,v] of Object.entries({x1,y1,x2,y2,stroke:color,'stroke-width':1.5}))e.setAttribute(k,v);svg.appendChild(e)}
 line(0,60,300,60,'#999');
 for(const id of new Set(selected.map(r=>r.id))){
 let prev=null;for(const row of selected.filter(r=>r.id===id)){
 if(row.temperature===null){prev=null;continue}
 const point=[(row.time-bounds.from)/Math.max(1,bounds.to-bounds.from)*300,60-(row.temperature-20)*10];
 if(prev)line(...prev,...point,(row.type||id)==='inkbird'?'#17472f':'#a66a22');prev=point;
 }}
 $('history-json').hidden=true;$('history-json').value='';
 }catch(e){selected=[];$('history-error').textContent=e.message;$('history-summary').textContent='Geen geldige selectie';$('history-export').disabled=true;$('history-chart').textContent='';$('history-json').hidden=true;$('history-json').value=''}
}
function fmt(v){return v===null?'—':v.toFixed(1)+' °C'}
for(const id of ['history-period','history-device','history-batch','history-from','history-to'])$(id).addEventListener('change',render);
$('history-apply').addEventListener('click',render);
$('history-export').addEventListener('click',()=>{$('history-json').value=exportHistory(selected);$('history-json').hidden=false});
render();

document.addEventListener('dev-reading',e=>{
 const row=e.detail;if(!row||row.simulated!==true)return;
 rows.push(row);
 function option(id,value,label){const s=$(id);if(!Array.from(s.options).some(o=>o.value===value)){const o=document.createElement('option');o.value=value;o.textContent=label;s.appendChild(o)}}
 option('history-device',row.id,row.name);
 if(row.batch)option('history-batch',row.batch,row.batch);
 render();
});
