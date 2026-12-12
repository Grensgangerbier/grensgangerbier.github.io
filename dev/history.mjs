// Simulated readings only. No storage or network access.
export function periodBounds(hours,now=Date.now()){
 if(![1,3,6,12,24,48,168,720].includes(hours)||!Number.isFinite(now))throw new TypeError('Ongeldige periode');
 return {from:now-hours*3600000,to:now};
}
export function selectHistory(rows,{from,to,device=null,batch=null}){
 if(!Number.isFinite(from)||!Number.isFinite(to)||from>to)throw new TypeError('Ongeldige begin- of eindtijd');
 return rows.filter(r=>r.simulated===true&&Number.isFinite(r.time)&&r.time>=from&&r.time<=to&&(!device||r.id===device)&&(!batch||r.batch===batch)).sort((a,b)=>a.time-b.time);
}
export function historyStats(rows){
 const values=rows.map(r=>r.temperature).filter(Number.isFinite);
 return {count:rows.length,missing:rows.length-values.length,min:values.length?Math.min(...values):null,max:values.length?Math.max(...values):null,average:values.length?values.reduce((a,b)=>a+b,0)/values.length:null};
}
export function exportHistory(rows){
 return JSON.stringify({schemaVersion:1,environment:'DEV',simulated:true,readings:rows.filter(r=>r.simulated===true)},null,2);
}
