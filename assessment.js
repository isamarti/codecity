(() => {
"use strict";
const criteria={"00":["A01","A02","A03","A04","A05","A06"],"01":["N01","N02","N03","N04"]};
const schedule=[
 {id:"C01",name:"System Operator",units:["00","01","02"],topics:["Algorismes, variables, tipus i operadors","Algoritmos, variables, tipos y operadores","Algorithms, variables, types and operators"]},
 {id:"C02",name:"Security Agent",units:["03"],topics:["Condicionals i operadors lògics","Condicionales y operadores lógicos","Conditionals and logical operators"]},
 {id:"C03",name:"Automation Specialist",units:["04","05"],topics:["Bucles i arrays","Bucles y arrays","Loops and arrays"]},
 {id:"C04",name:"Software Engineer",units:["06","07"],topics:["Funcions, paràmetres, nodes i escenes","Funciones, parámetros, nodos y escenas","Functions, parameters, nodes and scenes"]},
 {id:"C05",name:"Interface Architect",units:["08","09"],topics:["Interfícies i senyals","Interfaces y señales","Interfaces and signals"]},
 {id:"C06",name:"Game Developer",units:["10","11"],topics:["Moviment, col·lisions i física","Movimiento, colisiones y física","Movement, collisions and physics"]}
];
const districts=schedule.flatMap(item=>item.units);
const scheduleCopy={
 val:["Certificacions","Les proves es fan fora de línia quan ho indique el professorat. Carrega el retorn d’Aules al passaport després de la correcció.","Districtes","Després del districte","Certificació del bloc","Importa el retorn"],
 es:["Certificaciones","Las pruebas se hacen sin conexión cuando lo indique el profesorado. Carga la devolución de Aules en el pasaporte tras la corrección.","Distritos","Después del distrito","Certificación del bloque","Importa la devolución"],
 en:["Certifications","Take the assessment offline when your teacher schedules it. Import the feedback from Aules into your passport after marking.","Districts","After District","Block certification","Import feedback"]
};
const scheduleLabels=locale=>scheduleCopy[locale]??scheduleCopy.val;
const certificationFor=id=>schedule.find(item=>item.units.includes(id));
const validCriterion=(id,units)=>units.some(unit=>criteria[unit]?criteria[unit].includes(id):new RegExp("^"+unit+"-[A-Z][A-Z0-9]{0,15}$").test(id));

const lang={
val:["Correccions i certificacions","Carrega el JSON de correcció d’Aules","El nom o àlies del JSON ha de coincidir amb el del teu passaport.","Correcció incorporada.","Este fitxer ja estava incorporat.","El nom del fitxer no coincidix amb el del passaport.","Altra correcció per al mateix intent. Demana una nova revisió al professorat.","El format, la versió o el districte del JSON no són vàlids.","Historial de correccions","XP validats","Aprofundiments demostrats","Encara no hi ha correccions importades.","Certificat","Assolit segons la correcció","En procés segons la correcció","Per demostrar segons la correcció","Supervisada","Entrenament","Aprofundiment"],
es:["Correcciones y certificaciones","Carga el JSON de corrección de Aules","El nombre o alias del JSON debe coincidir con el de tu pasaporte.","Corrección incorporada.","Este archivo ya estaba incorporado.","El nombre del archivo no coincide con el del pasaporte.","Existe otra corrección para el mismo intento. Pide una nueva revisión al profesorado.","El formato, la versión o el distrito del JSON no son válidos.","Historial de correcciones","XP validados","Profundizaciones demostradas","Todavía no hay correcciones importadas.","Certificado","Alcanzado según la corrección","En proceso según la corrección","Por demostrar según la corrección","Supervisada","Entrenamiento","Profundización"],
en:["Corrections and certifications","Upload the correction JSON from Aules","The name or alias in the JSON must match your passport.","Correction imported.","This file was already imported.","The name in the file does not match your passport.","There is a different correction for this attempt. Ask your teacher for a new revision.","The JSON format, version or district is not valid.","Correction history","Validated XP","Advanced learning demonstrated","No corrections have been imported yet.","Certified","Achieved according to teacher feedback","Developing according to teacher feedback","Not yet demonstrated according to teacher feedback","Supervised","Practice","Extension"]};
const words=locale=>lang[locale]??lang.val;
const object=v=>v!==null&&typeof v==="object"&&!Array.isArray(v);
const short=(v,n)=>typeof v==="string"&&v.trim().length>0&&v.length<=n;
const token=v=>typeof v==="string"&&/^[a-zA-Z0-9][a-zA-Z0-9._-]{0,79}$/.test(v);
const normal=name=>name.normalize("NFC").trim().replace(/\s+/gu," ").toLocaleLowerCase("ca");
const dateOk=date=>typeof date==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(date)&&Number.isFinite(Date.parse(date))&&new Date(date).toISOString().slice(0,10)===date;
function validate(x){
 const fail=()=>{throw Error("format");};
 if(!object(x)||x.schemaVersion!==1||x.landscapeId!=="code-city"||!short(x.studentName,100)||!Number.isInteger(x.attempt)||x.attempt<1||x.attempt>999||!dateOk(x.date))fail();
 const categories=["mission_feedback","certification","extension"];
 if(!categories.includes(x.type)||typeof x.sourceId!=="string")fail();
 const certification=schedule.find(item=>item.id===x.sourceId);
 if(x.type==="certification"?!certification:!districts.includes(x.sourceId))fail();
 const finalDistrict=certification?.units.at(-1);
 const allowed=x.type==="certification"?districts.filter(id=>id<=finalDistrict):[x.sourceId];
 if(!object(x.outcomes)||!Array.isArray(x.xp)||!Array.isArray(x.advanced)||x.xp.length>30||x.advanced.length>30||typeof x.feedback!=="string"||x.feedback.length>4000)fail();
 const outcomes={};
 for(const [id,level] of Object.entries(x.outcomes)){
   if(!validCriterion(id,allowed)||!Number.isInteger(level)||level<0||level>3)fail();
   outcomes[id]=level;
 }
 const keys=new Set();
 const entries=(items,kind)=>items.map(item=>{
   if(!object(item)||!token(item.id)||!validCriterion(item.criterion,allowed)||!short(item.label,200)||keys.has(kind+item.id))fail();
   keys.add(kind+item.id);
   if(kind==="xp"&&(!Number.isInteger(item.points)||item.points<1||item.points>1000))fail();
   return {id:item.id,criterion:item.criterion,label:item.label,...(kind==="xp"?{points:item.points}:{})};
 });
 return {schemaVersion:1,landscapeId:"code-city",type:x.type,sourceId:x.sourceId,studentName:x.studentName.trim(),attempt:x.attempt,date:x.date,outcomes:Object.fromEntries(Object.entries(outcomes).sort()),xp:entries(x.xp,"xp").sort((a,b)=>a.id.localeCompare(b.id)),advanced:entries(x.advanced,"advanced").sort((a,b)=>a.id.localeCompare(b.id)),feedback:x.feedback};
}
function merge(history,raw,alias){
 const record=validate(raw);
 if(!alias.trim()||normal(record.studentName)!==normal(alias))throw Error("name");
 const old=history.find(r=>normal(r.studentName)===normal(alias)&&r.type===record.type&&r.sourceId===record.sourceId&&r.attempt===record.attempt);
 if(old){
   if(JSON.stringify(old)===JSON.stringify(record))return history;
   throw Error("conflict");
 }
 if(history.length>=200)throw Error("format");
 return [...history,record];
}
function decodeHistory(history){
 if(!Array.isArray(history)||history.length>200)throw Error("format");
 return history.reduce((acc,r)=>merge(acc,r,r?.studentName??""),[]);
}
function records(p){return (p.corrections??[]).filter(r=>normal(r.studentName)===normal(p.alias));}
function outcomeLabel(level,locale,certified=false){
 const l=words(locale);
 return level>=2?(certified?l[12]:l[13]):level===1?l[14]:l[15];
}
function reviewState(p,district,ids,locale){
 const reviewed=new Set(records(p).filter(r=>r.type==="mission_feedback"&&r.sourceId===district).flatMap(r=>Object.keys(r.outcomes)));
 const count=ids.filter(id=>reviewed.has(id)).length;
 if(!count)return "";
 const complete=count===ids.length;
 const labels={val:["Revisada parcialment","Revisada"],es:["Revisada parcialmente","Revisada"],en:["Partly reviewed","Reviewed"]};
 return (labels[locale]??labels.val)[Number(complete)];
}
function outcomeMark(p,id,locale,esc){
 const label=status(p,id,locale), l=words(locale);
 const achieved=label===l[12]||label===l[13];
 if(achieved)return '<span class="criterion-achieved" role="img" aria-label="'+esc(label)+'" title="'+esc(label)+'">✓</span>';
 if(label)return '<span role="img" aria-label="'+esc(label)+'" title="'+esc(label)+'">–</span>';
 return '<span role="img" aria-label="'+esc(({val:"Criteri treballat",es:"Criterio trabajado",en:"Covered criterion"})[locale]??"Criteri treballat")+'">○</span>';
}
function status(p,id,locale){
 const evidence=records(p).filter(r=>Object.hasOwn(r.outcomes,id));
 if(!evidence.length)return "";
 const l=words(locale);
 if(evidence.some(r=>r.type==="certification"&&r.outcomes[id]>=2))return l[12];
 const highest=Math.max(...evidence.map(r=>r.outcomes[id]));
 return outcomeLabel(highest,locale);
}
function routePanel(p,ids,locale,esc){
 const outcomes=ids.map(id=>[id,status(p,id,locale)]).filter(([,label])=>label);
 return outcomes.length?'<section class="panel"><h2>'+esc(words(locale)[0])+'</h2><ul>'+outcomes.map(([id,label])=>'<li>'+id+' · <span class="status">'+esc(label)+'</span></li>').join("")+'</ul></section>':"";
}
function page(p,locale,h){
 const l=words(locale), {esc,title,link}=h;
 const history=records(p).slice().sort((a,b)=>b.date.localeCompare(a.date)||b.attempt-a.attempt);
 const xp=new Map(), advanced=new Map();
 for(const r of history){
   for(const award of r.xp)if(!xp.has(award.id)||xp.get(award.id).points<award.points)xp.set(award.id,award);
   for(const skill of r.advanced)if(!advanced.has(skill.id))advanced.set(skill.id,skill);
 }
 const list=(items,show)=>'<ul>'+[...items.values()].map(item=>'<li>'+esc(item.criterion+" · "+item.label)+(show?' · '+item.points+' XP':"")+'</li>').join("")+'</ul>';
 const types={certification:l[16],mission_feedback:l[17],extension:l[18]};
 return title("C.L.A.R.A. / DATA SYNC",l[0])+link("passport",locale==="en"?"Passport":locale==="es"?"Pasaporte":"Passaport")+
 '<section class="panel"><p>'+esc(l[2])+'</p><label>'+esc(l[1])+' <input id="correction-import" type="file" accept=".json,application/json"></label></section>'+
 '<div class="grid"><section class="panel"><h2>'+esc(l[9])+' · '+[...xp.values()].reduce((sum,x)=>sum+x.points,0)+'</h2>'+list(xp,true)+'</section><section class="panel"><h2>'+esc(l[10])+'</h2>'+list(advanced,false)+'</section></div>'+
 routePanel(p,[...new Set(history.flatMap(r=>Object.keys(r.outcomes)))].sort(),locale,esc)+
 '<section class="panel"><h2>'+esc(l[8])+'</h2>'+(history.length?history.map(r=>'<details><summary>'+esc(r.sourceId+" · "+types[r.type]+" · "+r.date+" · #"+r.attempt)+'</summary><p>'+esc(r.feedback)+'</p><ul>'+Object.entries(r.outcomes).map(([id,level])=>'<li>'+id+' · '+esc(outcomeLabel(level,locale,r.type==="certification"))+'</li>').join("")+'</ul></details>').join(""):'<p>'+esc(l[11])+'</p>')+'</section>';
}
function marker(id,locale){
 const record=certificationFor(id);
 return record&&record.units.at(-1)===id?scheduleLabels(locale)[3]+" "+id+" · "+record.id:"";
}
function districtLink(id,locale,h){
 const record=certificationFor(id);
 if(!record)return "";
 return h.link("certifications",scheduleLabels(locale)[4]+" · "+record.id);
}
function certification(locale,h){
 const copy=scheduleLabels(locale),{esc,title,link}=h,index=locale==="es"?1:locale==="en"?2:0;
 return title("CODE CITY",copy[0])+'<p>'+esc(copy[1])+'</p><div class="actions">'+link("data-sync",copy[5])+'</div><ol>'+
 schedule.map(item=>'<li class="panel"><h2>'+esc(item.id+" · "+item.name)+'</h2><p>'+esc(copy[2]+" "+item.units.join(" · ")+" / "+copy[3]+" "+item.units.at(-1))+'</p><p>'+esc(item.topics[index])+'</p></li>').join("")+'</ol>';
}
globalThis.codeCityAssessment={words,validate,merge,decodeHistory,status,routePanel,reviewState,outcomeMark,page,certification,criteria,marker,districtLink};
})();
