const assert=require("node:assert/strict");
require("./content.js");
require("./engine.js");
const d=globalThis.landscape,c=globalThis.engineCore;
const all=[1,2,3,4,5,6];
assert.deepEqual(c.coverage(["E1","E2","E3","E4"]),all);
assert.deepEqual(c.coverage(["M1"]),all);
assert.deepEqual(c.coverage(["X1"]),all);
assert.equal(c.orderPass([0,1,2,3],[0,1,1]),true);
assert.equal(c.orderPass(d.shuffle,[0,1,1]),false);
assert.equal(c.orderPass([0,1,2,3],[0,0,1]),false);
assert.equal(c.simulate(["N"]).state,"blocked");
assert.equal(c.simulate(["E","E"]).step,2);
assert.equal(c.simulate(["E"]).state,"moving");
const queue=[[]], visited=new Set();
let shortest;
for(const program of queue){
  const r=c.simulate(program);
  if(r.state==="goal"){shortest=program;break;}
  if(r.state==="blocked"||visited.has(r.x+","+r.y))continue;
  visited.add(r.x+","+r.y);
  for(const direction of Object.keys(d.moves))queue.push([...program,direction]);
}
assert.ok(shortest,"E2 ha de tindre una ruta");
const p=c.fresh();
p.alias="Prova <R-01>";
p.plan=["E1","E2","E3","E4"];
p.records.E1={order:[0,1,2,3],answers:[0,1,1]};
p.records.E2={program:shortest};
for(const m of d.mission.filter(m=>m.fields)){
  p.records[m.id]={fields:m.fields.map(s=>"Evidència · "+s)};
  p.drafts[m.id]=m.fields.map(()=> "");
}
p.extensions.E2="Camí mínim verificat";
const mockStorage=new Map();
mockStorage.set(d.id+":passport",JSON.stringify(p));
const read=()=>c.decode(mockStorage.get(d.id+":passport"));
assert.deepEqual(read(),p);
assert.deepEqual(c.decode(JSON.stringify(read())),p);
for(const value of [{...p,version:2},{...p,landscape:"altre"},{...p,records:{E2:{program:["N"]}}},{...p,extensions:{E1:"incorrecta"}}]){
  assert.throws(()=>c.decode(JSON.stringify(value)));
}
assert.throws(()=>c.decode("{"));
console.log("Motor verificat. Ruta mínima E2 ("+shortest.length+"): "+shortest.join(" "));