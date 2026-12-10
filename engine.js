(() => {
"use strict";
const language=globalThis.codeCityLanguage, market=globalThis.neonMarket, assessment=globalThis.codeCityAssessment;
const registry=globalThis.codeCityRegistry;
const assessmentWords=()=>assessment.words(locale());
const certificationLabel=()=>locale()==="en"?"Certifications":locale()==="es"?"Certificaciones":"Certificacions";
const locale=()=>language?.current??"val";
const marketCopy=()=>globalThis.neonContent[locale()];
const marketAttempts={};

const t=language?.t??(text=>text);
let d=language?.content()??globalThis.landscape;
const version=1, key=d.id+":passport";
const reflectionQuestions={"E1":"Tria dos passos del protocol i explica per què un ha d’anar abans de l’altre. Després, tria un dels passos i explica la diferència entre descriure’l en l’algorisme i escriure’l en un programa que el terminal puga executar.","E2":"1. Escriu els tres primers moviments de la teua ruta. Abans d’executar-los, anota en quina fila i columna creus que quedarà el robot.\n2. Prem «Executa un pas» tres voltes. Si el robot es bloqueja abans, para. Anota en quina fila i columna ha quedat.\n3. Ha quedat on pensaves? Si no, explica què ha passat.","E3":"A04. Tria una línia que hages afegit o modificat i explica per a què servix.\nA05. Si intercanvies els dos primers print, què canviarà en els missatges que apareixen? Per què?","E4":"A06. Després de corregir el codi, què has fet per comprovar-lo i què ha passat?"};
const reflectionCriteria={E1:"A01, A02",E2:"A03",E3:"A04, A05",E4:"A06"};
const fresh=()=>({version,landscape:d.id,alias:"",plan:[],records:{},drafts:{},extensions:{},reflections:{}});
const object=x=>x!==null&&typeof x==="object"&&!Array.isArray(x);
const strings=x=>Array.isArray(x)&&x.every(s=>typeof s==="string"&&s.length<=50000);
const ids=d.mission.map(m=>m.id);
function decode(raw,onInvalid){
  function invalid(message){
    if(!onInvalid)throw Error(message);
    onInvalid();
  }
  const x=JSON.parse(raw);
  if(!object(x)||x.version!==version||x.landscape!==d.id||typeof x.alias!=="string"||x.alias.length>100||!Array.isArray(x.plan)||!x.plan.every(id=>ids.includes(id))) throw Error(t("El passaport no correspon a esta versió o paisatge."));
  const clean={...fresh(),alias:x.alias,plan:[...new Set(x.plan)]};
  for(const name of ["records","drafts","extensions"]){
    if(!object(x[name])){
      invalid(t("Falten dades del passaport."));
      continue;
    }
    for(const [id,value] of Object.entries(x[name])){
      const m=d.mission.find(item=>item.id===id);
      if(!m){
        invalid(t("Missió desconeguda."));
        continue;
      }
      const valid=name==="extensions"?m.lever&&typeof value==="string"&&value.trim()&&value.length<=50000:
        name==="drafts"?m.fields&&strings(value)&&value.length===m.fields.length:
        m.type==="order"?object(value)&&orderPass(value.order,value.answers):
        m.type==="robot"?object(value)&&Array.isArray(value.program)&&value.program.length<=120&&value.program.every(step=>Object.hasOwn(d.moves,step))&&simulate(value.program).state==="goal":
        object(value)&&strings(value.fields)&&value.fields.length===m.fields.length&&value.fields.every(s=>s.trim());
      if(valid)clean[name][id]=value;
      else invalid(t("Hi ha una evidència amb un format no vàlid."));
    }
  }
  if(x.practice!==undefined&&object(x.practice)){
    const {order,answers,program}=x.practice;
    const validOrder=Array.isArray(order)&&order.length===d.order.length&&new Set(order).size===order.length&&order.every(i=>Number.isInteger(i)&&i>=0&&i<d.order.length);
    const validAnswers=Array.isArray(answers)&&answers.length===d.questions.length&&answers.every((i,q)=>Number.isInteger(i)&&i>=-1&&i<d.questions[q][1].length);
    const validProgram=Array.isArray(program)&&program.length<=120&&program.every(step=>Object.hasOwn(d.moves,step));
    clean.practice={...(validOrder&&validAnswers?{order,answers}:{}),...(validProgram?{program}:{})};
  }
  if(x.reflections!==undefined){
    if(!object(x.reflections))invalid(t("Hi ha una evidència amb un format no vàlid."));
    else for(const [id,value] of Object.entries(x.reflections)){
      if(Object.hasOwn(reflectionQuestions,id)&&typeof value==="string"&&value.length<=4000)clean.reflections[id]=value;
      else invalid(t("Hi ha una evidència amb un format no vàlid."));
    }
  }
  if(x.corrections!==undefined&&assessment){
    try {clean.corrections=assessment.decodeHistory(x.corrections);} catch {invalid(assessmentWords()[7]);}
  }
  if(x.market!==undefined&&market){
    try {clean.market=market.validate(x.market);} catch {invalid(t("Hi ha una evidència amb un format no vàlid."));}
  }
  if(x.registry!==undefined&&registry){
    try {clean.registry=registry.validate(x.registry);} catch {invalid(t("Hi ha una evidència amb un format no vàlid."));}
  }
  return clean;
}
function coverage(plan){return [...new Set(d.mission.filter(m=>plan.includes(m.id)).flatMap(m=>m.cover))].sort((a,b)=>a-b);}
function orderPass(order,answers){return Array.isArray(order)&&order.length===d.order.length&&order.every((x,i)=>x===i)&&Array.isArray(answers)&&answers.length===d.questions.length&&answers.every((x,i)=>x===d.questions[i][2]);}
const board=d.board;
const start=[board.find(row=>row.includes("R")).indexOf("R"),board.findIndex(row=>row.includes("R"))];
function simulate(program){
  let [x,y]=start;
  for(const [i,command] of program.entries()){
    if(!Object.hasOwn(d.moves,command)) return {x,y,state:"blocked",step:i+1};
    const [dx,dy]=d.moves[command], cell=board[y+dy]?.[x+dx];
    if(!cell||cell==="#") return {x,y,state:"blocked",step:i+1};
    x+=dx;y+=dy;
  }
  return {x,y,state:board[y][x]==="T"?"goal":"moving",step:program.length};
}
if(typeof document==="undefined"){
  globalThis.engineCore={fresh,decode,coverage,orderPass,simulate,start};
  return;
}
const el=id=>document.getElementById(id);
const esc=value=>String(value??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const welcomeKey=key+":welcome-dismissed";
let p=fresh(), storageNotice="", message="", welcomed=false;
const recoveryNotice={
  val:"S’ha recuperat el progrés llegible del passaport. Algunes dades locals eren incompatibles.",
  es:"Se ha recuperado el progreso legible del pasaporte. Algunos datos locales eran incompatibles.",
  en:"Readable passport progress was restored. Some local data was incompatible."
};
try {
  const saved=localStorage.getItem(key);
  if(saved){
    p=decode(saved,()=>{storageNotice=recoveryNotice[locale()];});
    welcomed=true;
  }
} catch {storageNotice=t("No s’ha pogut llegir el passaport local. Importa una còpia si en tens una.");}
function save(next=p){
  p=next;
  try {
    const data=JSON.stringify(p);
    localStorage.setItem(key,data);
    if(localStorage.getItem(key)!==data)throw Error("storage");
    storageNotice="";
  } catch {storageNotice=t("El navegador no ha guardat els canvis. Exporta el JSON abans de tancar.");}
  if(el("storage"))el("storage").textContent=storageNotice;
  return !storageNotice;
}
const session={demo:0};
function loadPractice(){
  Object.assign(session,{
    order:[...(p.practice?.order??p.records.E1?.order??d.shuffle)],
    answers:[...(p.practice?.answers??p.records.E1?.answers??d.questions.map(()=>-1))],
    program:[...(p.practice?.program??p.records.E2?.program??[])],
    cursor:0,running:false
  });
}
function savePractice(){
  p.practice={order:[...session.order],answers:[...session.answers],program:[...session.program]};
  save();
}
loadPractice();
let activeMissions=d.mission.filter(m=>d.route.includes(m.id));
const pages={city:"Ciutat",map:"Districte 00",bank:"Data Bank",plan:"Ruta",passport:"Passaport"};
const objective=n=>"A"+String(n).padStart(2,"0");
const card=n=>"DB00."+String(n).padStart(2,"0");
const link=(id,label)=>'<a class="button" href="#'+id+'">'+esc(label)+'</a>';
const button=(action,label,disabled=false)=>'<button type="button" data-action="'+action+'"'+(disabled?" disabled":"")+'>'+esc(label)+'</button>';
const missionState=m=>p.records[m.id]?(m.fields?(assessment?.reviewState(p,"00",m.cover.map(objective),locale())||t("Pendent de validació")):t("Superada")):p.drafts[m.id]?.some(s=>s.trim())?t("Esborrany"):m.id==="M1"||m.id==="X1"?t("Alternativa disponible"):t("Disponible");
const title=(small,big)=>'<p class="eyebrow">'+esc(small)+'</p><h1>'+esc(big)+'</h1>';
const dbLinks=m=>'<div class="actions">'+m.db.map(n=>link("db-"+n,card(n))).join("")+'</div>';
function clara(text){return '<aside class="panel"><div class="chip">C.L.A.R.A.</div><p>'+esc(text)+'</p></aside>';}
const districtLabel=n=>String(n).padStart(2,"0");
const hasPassport=()=>Boolean(p.alias.trim()||p.plan.length||Object.keys(p.records).length||Object.keys(p.drafts).length||Object.keys(p.extensions).length||Object.keys(p.reflections).length||p.market||p.registry||p.corrections?.length||p.practice?.order||p.practice?.program?.length);
try {welcomed=welcomed||localStorage.getItem(welcomeKey)==="1";} catch {}
function dismissWelcome(){
  welcomed=true;
  try {localStorage.setItem(welcomeKey,"1");} catch {}
  render();
  el("main").querySelector(".node.active")?.focus({preventScroll:true});
}
function languagePicker(){
  if(!language)return "";
  return '<div class="language-picker" role="group" aria-label="'+esc(t("Llengua"))+'">'+Object.entries(language.choices).map(([id,name])=>'<button type="button" lang="'+(id==="val"?"ca-valencia":id)+'" data-action="language-'+id+'" aria-pressed="'+(id===language.current)+'">'+name+'</button>').join("")+'</div>';
}
function city(){
  const nodes=d.city.pins.map(([x,y],n)=>{
    const label=districtLabel(n), name=n===1?"Central de Registre":n===2?"Neon Market":d.city.names[n], description=t("Districte ")+label+(name?" · "+name:"");
    const style=' style="--x:'+x+'%;--y:'+y+'%"';
    return n===1&&registry?'<a class="node active" href="#registry"'+style+' aria-label="'+esc(description)+'"><span>'+label+'</span><strong>'+esc(name)+'</strong></a>':n===2&&market?'<a class="node active" href="#neon"'+style+' aria-label="'+esc(description)+'"><span>'+label+'</span><strong>'+esc(name)+'</strong></a>':n===0?'<a class="node active" href="#map"'+style+' aria-label="'+esc(description)+'"><span>'+label+'</span><strong>'+esc(name)+'</strong></a>':'<button type="button" class="node" data-action="district-'+n+'"'+style+' aria-label="'+esc(description+t(" · en preparació"))+'" aria-pressed="false">'+label+'</button>';
  }).join("");
  const c01=assessment?'<a class="node certification-node" href="#C01" style="--x:38%;--y:35%" aria-label="C01 · System Operator">C01</a>':"";
  return '<section class="city-map" aria-label="'+esc(t("Mapa interactiu dels districtes"))+'"><div class="city-title">'+title(t("ANY ")+d.year,d.city.name)+'</div>'+nodes+c01+languagePicker()+(assessment?'<div class="city-certifications">'+link("certifications",certificationLabel())+'</div>':"")+'<p class="district-caption" id="district-status" role="status">'+esc(t("00 · Senyal actiu"))+'</p></section>'+
    (!hasPassport()&&!welcomed?'<dialog id="welcome" aria-labelledby="welcome-title"><form id="onboard">'+languagePicker()+'<p class="eyebrow">'+esc(t("TRANSMISSIÓ ENTRANT"))+'</p><h2 id="welcome-title">C.L.A.R.A.</h2><p>'+esc(d.city.welcome)+'</p><p>'+esc(d.city.onboarding)+'</p><label>'+esc(t("Nom o àlies"))+'<input name="name" id="welcome-name" required maxlength="100" type="text" autocomplete="nickname" autofocus></label><div class="actions"><button type="submit" class="primary">'+esc(t("Crea el passaport"))+'</button><label class="file-button button">'+esc(t("Ja tinc un passaport"))+'<input id="import" type="file" accept=".json,application/json"></label>'+button("skip-welcome",t("Continua al mapa"))+'</div><p id="welcome-status" class="error" role="status"></p></form></dialog>':"");
}
function map(){
  return '<section class="hero district-art">'+title(t("DISTRICT 00 / ANY ")+d.year,d.title)+'<p class="eyebrow">PROTOCOL 00 / INITIALIZATION</p><p>'+esc(d.goal)+'</p>'+link("plan",t("Vore la ruta E1–E4"))+'</section>'+clara(d.intro)+'<h2>'+esc(t("Mapa de missions"))+'</h2><section class="grid">'+activeMissions.map(m=>'<article class="panel"><span class="chip">'+m.id+' / '+missionState(m)+'</span><h2>'+esc(m.name)+'</h2><p>'+esc(m.brief)+'</p>'+link(m.id,t("Obri ")+m.id)+'</article>').join("")+'</section>';
}
function bank(selected){
  return title(t("ARXIU DEL DISTRICTE"),"Data Bank")+'<div class="actions">'+d.cards.map((_,i)=>link("db-"+(i+1),card(i+1))).join("")+'</div><p></p>'+d.cards.map(([name,body,code],i)=>selected&&selected!==i+1?"":'<article class="panel"><p class="chip">'+card(i+1)+'</p><h2>'+esc(name)+'</h2><p>'+esc(body)+'</p>'+(code?'<pre>'+esc(code)+'</pre>':"")+(i===3?'<pre aria-live="polite">'+esc(d.demo.slice(0,session.demo).join("\n")||t("Eixida buida"))+'</pre><div class="actions">'+button("demo",t("Executa instrucció"),session.demo>=d.demo.length)+button("demoReset",t("Reinicia"))+'</div>':"")+'</article>').join("");
}
function plan(){
  const objectives=d.objectives.map((label,i)=>[objective(i+1),label]);
  const missions=activeMissions.map(m=>({
    id:m.id,name:m.id+" · "+m.name,state:missionState(m),done:Boolean(p.records[m.id]),cover:m.cover.map(objective)
  }));
  return title(t("DISTRICTE 00"),t("Ruta E1–E4"))+
    assessment.routeTable(p,objectives,missions,locale(),esc)+assessment.districtLink("00",locale(),{link});
}
function ordering(){
  return '<h2>'+esc(t("Ordena el protocol"))+'</h2><ol class="order">'+session.order.map((n,i)=>'<li>'+esc(d.order[n])+' '+button("up-"+i,t("↑ Puja"),i===0)+button("down-"+i,t("↓ Baixa"),i===session.order.length-1)+'</li>').join("")+'</ol><h2>'+esc(t("Comprova les dependències"))+'</h2>'+d.questions.map(([q,options],i)=>'<fieldset><legend>'+esc(q)+'</legend>'+options.map((a,j)=>'<label><input type="radio" name="q'+i+'" data-question="'+i+'" value="'+j+'" '+(session.answers[i]===j?"checked":"")+'> '+esc(a)+'</label>').join("")+'</fieldset>').join("")+button("checkOrder",t("Comprova E1"));
}
function robot(){
  const active=session.running?session.program.slice(0,session.cursor):[], result=simulate(active);
  const cells=board.flatMap((row,y)=>[...row].map((c,x)=>{
    const at=result.x===x&&result.y===y;
    return '<span class="cell'+(c==="#"?" wall":"")+(c==="T"?" goal":"")+(at?" robot":"")+'">'+(at?"R":c==="#"?"■":c==="T"?"T":"·")+'</span>';
  }));
  const description=esc(t("Robot a la fila {row}, columna {col}. R és el robot, T el terminal i ■ un mur.",{row:result.y+1,col:result.x+1}));
  const edit=session.running?button("robotEdit",t("Torna a editar el programa")):Object.entries(d.moves).map(([k,v])=>button("move-"+k,v[2],session.program.length>=120)).join("")+button("undo",t("Desfés"),!session.program.length);
  const done=result.state==="blocked"||session.cursor>=session.program.length;
  return '<div class="robot-art" aria-hidden="true"></div><h2>Robot R-01</h2><p>'+description+'</p><div class="board" aria-hidden="true" style="grid-template-columns:repeat('+board[0].length+',1fr)">'+cells.join("")+'</div><details><summary>'+esc(t("Mapa en text"))+'</summary><pre>'+esc(board.join("\n"))+'</pre></details><h3>'+esc(t("Pseudocodi"))+'</h3><pre>'+esc([t("INICI"),...session.program.map(cmd=>"  "+d.moves[cmd][2]),t("FI")].join("\n"))+'</pre><p>'+esc(t("Pas "))+session.cursor+' / '+session.program.length+'</p><div class="actions">'+edit+button("step",t("Executa un pas"),!session.program.length||(session.running&&done))+button("run",t("Executa la resta"),!session.program.length||(session.running&&done))+button("robotReset",t("Reinicia"))+'</div>';
}
function evidence(m){
  const fields=p.drafts[m.id]||p.records[m.id]?.fields||[];
  return '<form id="evidence"><h2>'+esc(t("Evidències"))+'</h2><p>'+esc(t("L’esborrany es guarda mentre escrius. Guarda l’evidència completa quan estiga preparada."))+'</p>'+m.fields.map((s,i)=>'<label>'+esc(s)+'<textarea required rows="4" maxlength="50000" name="field'+i+'">'+esc(fields[i])+'</textarea></label>').join("")+'<button class="primary">'+esc(t("Guarda l’evidència"))+'</button></form>';
}
function godotSetup(){
  const g=d.godot;
  return '<section class="panel"><h2>'+esc(t("Prepara Godot"))+'</h2><ol>'+g.steps.map(step=>'<li>'+esc(step)+'</li>').join("")+'</ol><div class="actions"><a class="button" href="'+g.download+'" target="_blank" rel="noopener">'+esc(t("Descarrega Godot 4"))+'</a><a class="button primary" href="'+g.starter+'" download>'+esc(t("Descarrega el projecte base (ZIP)"))+'</a><a class="button" href="'+g.manual+'" target="_blank" rel="noopener">'+esc(t("Guia oficial d’importació"))+'</a></div></section>';
}
function reflection(m){
  if(!Object.hasOwn(reflectionQuestions,m.id))return "";
  return '<section class="panel"><h2>'+esc(t("Evidència per al nivell 3"))+'</h2><p id="reflection-help">'+esc(t("La resposta es guarda mentre escrius i s’inclou en l’informe per a Aules."))+'</p><label>'+esc(t(reflectionQuestions[m.id])).replaceAll("\n","<br>")+'<textarea id="reflection" aria-describedby="reflection-help" rows="5" maxlength="4000">'+esc(p.reflections[m.id])+'</textarea></label></section>';
}
function mission(m){
  return title(m.id+" / "+missionState(m),m.name)+(m.transmission?clara(m.transmission):"")+'<p>'+esc(m.brief)+'</p>'+dbLinks(m)+(m.starterScript?'<div class="actions"><a class="button primary" href="'+esc(m.starterScript)+'" download="exercise.gd">'+esc(t("Descarrega exercise.gd amb els errors"))+'</a></div>':d.godot.missions.includes(m.id)?godotSetup():"")+(m.code?'<h3>'+esc(t("Codi inicial"))+'</h3><pre>'+esc(m.code)+'</pre>':"")+(m.output?'<h3>'+esc(t("Eixida prevista"))+'</h3><pre>'+esc(m.output)+'</pre>':"")+
  '<details id="mission-hints"><summary>'+esc(t("Ancles · pistes sense penalització"))+'</summary>'+m.hints.map((hint,i)=>'<details><summary>'+esc(t("Pista "))+(i+1)+'</summary><p>'+esc(hint)+'</p></details>').join("")+'</details>'+
  '<section class="panel">'+({order:ordering,robot,evidence}[m.type])(m)+'</section>'+reflection(m);
}
function progress(n){
  const corrected=assessment?.status(p,objective(n),locale());
  if(corrected)return corrected;
  const relevant=activeMissions.filter(m=>m.cover.includes(n));
  if(relevant.some(m=>!m.fields&&p.records[m.id]))return t("Demostrat en activitat web");
  if(relevant.some(m=>p.records[m.id]))return t("Pendent de validació");
  if(relevant.some(m=>p.drafts[m.id]?.some(s=>s.trim())))return t("En procés");
  return t("Per iniciar");
}
const pending=()=>d.mission.reduce((sum,m)=>sum+(p.extensions[m.id]?m.lever[1]:0),0);
function passport(){
  const missing=d.objectives.map((_,i)=>i+1).filter(n=>progress(n)===t("Per iniciar"));
  const assessmentLinks=assessment?'<div class="actions">'+link("global-route",assessment.globalLabel(locale()))+link("data-sync",assessmentWords()[0])+link("certifications",certificationLabel())+'</div>':"";
  const marketLink=market?'<div class="actions">'+link("registry-route","01 · Central de Registre")+link("neon-route","02 · Neon Market")+'</div>':"";
  return title(d.district,t("Passaport"))+assessmentLinks+marketLink+'<label>'+esc(t("Àlies"))+'<input id="alias" maxlength="100" type="text" value="'+esc(p.alias)+'"></label>'+(pending()?'<p class="status">'+pending()+esc(t(" XP+ pendents de versions anteriors"))+'</p>':'')+'<div class="actions">'+button("json",t("Exporta passaport JSON"))+button("report",t("Exporta informe per a Aules"))+'</div><label>'+esc(t("Importa un JSON i substituïx el passaport local"))+'<input id="import" type="file" accept=".json,application/json"></label><section class="grid"><article class="panel"><h2>'+esc(t("Missions"))+'</h2><ul>'+activeMissions.map(m=>'<li><a href="#'+m.id+'">'+m.id+' · '+esc(m.name)+'</a><br>'+missionState(m)+'</li>').join("")+'</ul></article><article class="panel"><h2>'+esc(t("Soc capaç de…"))+'</h2><ul>'+d.objectives.map((s,i)=>'<li>'+objective(i+1)+' · '+esc(s)+'<br><span class="status">'+progress(i+1)+'</span></li>').join("")+'</ul></article></section>'+clara(missing.length?t("Tens aprenentatges per iniciar: {items}. Consulta la ruta E1–E4.",{items:missing.map(objective).join(", ")}):t("Revisa les evidències i prepara el Mission Report."))+'<p>'+esc(t("La certificació i la qualificació es gestionen en Aules després de la revisió docent."))+'</p>';
}
function report(){
  const out=[d.district+" / 00.1 Mission Report",t("Àlies: ")+(p.alias||"—"),t("Ruta: ")+d.route.join(" → "),"", t("APRENENTATGES"),...d.objectives.map((s,i)=>objective(i+1)+" "+s+" — "+progress(i+1))];
  for(const m of activeMissions){
    const r=p.records[m.id];
    out.push("",m.id+" · "+m.name+" — "+missionState(m));
    const justification=p.reflections[m.id]?.trim();
    if(justification)out.push("",t("Evidència per al nivell 3")+" · "+reflectionCriteria[m.id],
      t(reflectionQuestions[m.id]),justification,"");
    if(!r)continue;
    out.push(t("Criteris d’aprenentatge vinculats a esta evidència"));
    for(const n of m.cover){
      const assessment=m.fields?t("Per revisar en Aules"):t("Comprovat en l’activitat web");
      out.push("  "+objective(n)+" · "+d.objectives[n-1]+" — "+assessment);
    }
    out.push(t("Evidència registrada"));

    if(m.type==="order")out.push(...r.order.map((n,i)=>(i+1)+". "+d.order[n]),...r.answers.map((n,i)=>d.questions[i][0]+" "+d.questions[i][1][n]));
    if(m.type==="robot")out.push(t("INICI"),...r.program.map(n=>"  "+d.moves[n][2]),t("FI"),t("El robot ha arribat al terminal."));
    if(m.fields)out.push(...m.fields.map((s,i)=>s+"\n"+r.fields[i]));
  }
  if(pending())out.push("",t("00.3 Beyond the Mission · XP+ pendents: ")+pending());
  for(const m of d.mission)if(p.extensions[m.id])out.push(m.id+" · "+m.lever[0]+" (+"+m.lever[1]+" XP+)\n"+p.extensions[m.id]);
  return out.join("\n")+"\n";
}
function download(name,data,type){
  const alias=p.alias.normalize("NFC").trim().replace(/[^\p{L}\p{M}\p{N}]+/gu,"-").slice(0,80).replace(/^-+|-+$/g,"");
  if(alias){
    const extension=name.lastIndexOf(".");
    name=name.slice(0,extension)+"-"+alias+name.slice(extension);
  }
  const url=URL.createObjectURL(new Blob([data],{type}));
  const a=document.createElement("a");a.href=url;a.download=name;document.body.append(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(url),2000);
}
function route(){return location.hash.slice(1)||"city";}
function selected(){return activeMissions.find(m=>m.id===route());}
function districtObjectives(){
  return [
    {id:"00",name:"The Underground",objectives:d.objectives.map((label,i)=>[objective(i+1),label])},
    {id:"01",name:"Central de Registre",objectives:registry.objectives(locale())},
    {id:"02",name:"Neon Market",objectives:marketCopy().objectives.map((label,i)=>[assessment.criteria["02"][i],label])}
  ];
}
function render(){
  const r=route(), m=selected(), db=/^db-(\d+)$/.exec(r);
  const inCity=r==="city"||r==="main", inMarket=market?.matches(r);
  document.body.classList.toggle("city-screen",inCity);
  document.documentElement.lang=language?.current==="val"?"ca-valencia":language?.current||"ca-valencia";
  el("nav").setAttribute("aria-label",t("Navegació"));
  el("skip").textContent=t("Ves al contingut");
  const navigation=registry?.matches(r)?{city:"Ciutat",registry:"Central de Registre","registry-bank":"Data Bank","registry-route":"Ruta",passport:"Passaport"}:inMarket?{city:"Ciutat",neon:marketCopy().nav[0],"neon-bank":marketCopy().nav[1],"neon-route":marketCopy().nav[2],passport:"Passaport"}:{...pages};
  if(assessment&&!inCity){
    navigation["global-route"]=assessment.globalLabel(locale());
    navigation.certifications=certificationLabel();
  }
  el("nav").innerHTML=inCity?"":Object.entries(navigation).map(([id,label])=>'<a href="#'+id+'"'+(r===id||(id==="bank"&&db)||(id==="map"&&m)?' aria-current="page"':'')+'>'+esc(t(label))+'</a>').join("");
  const focus=document.activeElement, action=focus?.dataset.action, imported=focus?.id==="import";
  el("main").innerHTML='<p id="storage" class="error" role="status">'+esc(storageNotice)+'</p><p id="feedback" class="status" role="status">'+esc(message)+'</p>'+(!inCity?languagePicker():"")+(assessment&&r==="C01"?assessment.c01(locale(),{esc,link,title},districtObjectives()):assessment&&r==="global-route"?assessment.globalRoute(p,locale(),{esc,link,title},districtObjectives()):assessment&&r==="data-sync"?assessment.page(p,locale(),{esc,link,title}):assessment&&r==="certifications"?assessment.certification(locale(),{esc,title}):registry?.matches(r)?registry.page(r,p,locale(),{esc,link,title,clara})+(assessment&&r==="registry-route"?assessment.districtLink("01",locale(),{link}):""):inMarket?market.interfaceFor(r,p,locale(),{esc,link,title,clara},marketAttempts)+(assessment&&r==="neon-route"?assessment.districtLink("02",locale(),{link}):""):m?mission(m):inCity?city():r==="plan"?plan():r==="passport"?passport():r==="bank"||db?bank(db?Number(db[1]):0):map());
  if(action)el("main").querySelector('[data-action="'+action+'"]:not(:disabled)')?.focus({preventScroll:true});
  if(imported)el("import")?.focus({preventScroll:true});
  const welcome=el("welcome");
  if(welcome){welcome.addEventListener("cancel",event=>{event.preventDefault();dismissWelcome();});welcome.showModal();}
}
function feedback(value){message=value;render();if(value)el("feedback").scrollIntoView({block:"nearest"});}
function missionFeedback(value, reaction, offerHints=false){
  message=value;
  render();
  el("main").insertAdjacentHTML("beforeend",'<dialog id="mission-feedback" aria-labelledby="mission-feedback-title" aria-describedby="mission-feedback-text"><h2 id="mission-feedback-title">C.L.A.R.A.</h2><p id="mission-feedback-text">'+esc(reaction)+' '+esc(value)+'</p><div class="actions">'+(offerHints?button("show-hints",t("Vore les pistes")):"")+button("close-mission-feedback",t("Tanca"))+'</div></dialog>');
  el("mission-feedback").showModal();
}
function runRobot(all){
  session.running=true;
  const limit=all?session.program.length:session.cursor+1;
  let result;
  do {session.cursor++;result=simulate(session.program.slice(0,session.cursor));} while(session.cursor<limit&&result.state!=="blocked");
  if(result.state==="blocked"){missionFeedback(t("Pas {step} bloquejat. Revisa la ruta.",{step:result.step}),t("Confirmat: els murs continuen sent sòlids."),true);return;}
  if(session.cursor<session.program.length){feedback(t("Pas {step} executat.",{step:session.cursor}));return;}
  if(result.state==="goal"){
    p.records[selected().id]={program:[...session.program]};save();missionFeedback(t("Terminal assolit. Pseudocodi registrat."),t("R-01 ha arribat sencer. El taller et dona les gràcies."));return;
  }
  missionFeedback(t("Programa acabat. El robot encara no és al terminal."),t("Un passeig preciós. El terminal, mentrestant, continua esperant."),true);
}
el("main").addEventListener("click",event=>{
  const a=event.target.closest("[data-action]")?.dataset.action;if(!a)return;
  if(a==="close-mission-feedback"||a==="show-hints"){
    el("mission-feedback").close();
    if(a==="show-hints"){
      const hints=el("mission-hints");
      hints.open=true;
      hints.querySelector("summary").focus();
      hints.scrollIntoView({block:"start"});
    }
    return;
  }
  message="";
  if(a==="skip-welcome"){dismissWelcome();return;}
  if(a.startsWith("language-")){
    const name=el("welcome-name")?.value;
    language.select(a.slice(9));d=language.content();activeMissions=d.mission.filter(m=>d.route.includes(m.id));
    render();
    if(name!==undefined&&el("welcome-name"))el("welcome-name").value=name;
    return;
  }
  if(a.startsWith("district-")){
    const n=Number(a.slice(9));
    const placement=assessment?.marker(districtLabel(n),locale());
    el("district-status").textContent=districtLabel(n)+(d.city.names[n]?" · "+d.city.names[n]:"")+t(" · Districte en preparació")+(placement?" · "+placement:"");
    for(const node of el("main").querySelectorAll("button.node"))node.setAttribute("aria-pressed",String(node.dataset.action===a));
    return;
  }
  if(a==="registry-report"){download("central-de-registre-mission-report.txt",registry.report(p),"text/plain;charset=utf-8");return;}
  if(a==="neon-report"){download("neon-market-mission-report.txt",market.report(p,locale()),"text/plain;charset=utf-8");return;}
  if(a==="json"){download("passport.json",JSON.stringify(p,null,2),"application/json");return;}
  if(a==="report"){download("mission-report.txt",report(),"text/plain;charset=utf-8");return;}
  if(a==="checkOrder"){
    if(orderPass(session.order,session.answers)){p.records[selected().id]={order:[...session.order],answers:[...session.answers]};save();missionFeedback(t("Protocol recuperat. Evidència registrada."),t("L’antena s’ha encés i no ha eixit fum. M’agrada este torn."));}
    else missionFeedback(session.order.every((x,i)=>x===i)?t("Revisa les respostes."):session.answers.every((x,i)=>x===d.questions[i][2])?t("Revisa l’ordre de les instruccions."):t("Revisa l’ordre de les instruccions i les respostes."),t("L’antena encara no està convençuda. Obri una pista i torna-ho a provar."),true);
    return;
  }
  if(a==="step"||a==="run"){runRobot(a==="run");return;}
  if(a==="demo")session.demo++;
  if(a==="demoReset")session.demo=0;
  if(a==="robotEdit"||a==="robotReset"){session.running=false;session.cursor=0;if(a==="robotReset")session.program=[];}
  if(a==="undo")session.program.pop();
  if(a.startsWith("move-"))session.program.push(a.slice(5));
  if(a==="undo"||a==="robotReset"||a.startsWith("move-"))savePractice();
  const swap=/^(up|down)-(\d+)$/.exec(a);
  if(swap){const i=Number(swap[2]),j=i+(swap[1]==="up"?-1:1);[session.order[i],session.order[j]]=[session.order[j],session.order[i]];savePractice();render();el("main").querySelector('[data-action="'+swap[1]+"-"+j+'"]:not(:disabled)')?.focus({preventScroll:true});return;}
  render();
});
el("main").addEventListener("input",event=>{
  const t=event.target;
  if(t.id==="alias"){p.alias=t.value;save();}
  if(t.id==="reflection"){
    const id=selected()?.id;
    if(id&&Object.hasOwn(reflectionQuestions,id)){
      if(t.value.trim())p.reflections[id]=t.value;
      else delete p.reflections[id];
      save();
    }
  }
  if(t.form?.dataset.neonForm==="work"){
    p.market??=market.newState();
    p.market.draft=[...new FormData(t.form).values()];
    save();
  }
  if(t.form?.id==="evidence"){p.drafts[selected().id]=[...new FormData(t.form).values()];save();}
});
el("main").addEventListener("change",async event=>{
  const input=event.target;
  if(input.dataset.question!==undefined){
    session.answers[Number(input.dataset.question)]=Number(input.value);
    savePractice();
  }
  if(input.id==="correction-import"&&assessment){
    const file=input.files[0];
    if(!file)return;
    const words=assessmentWords();
    try{
      if(file.size>500000)throw Error("format");
      const history=p.corrections??[];
      const updated=assessment.merge(history,JSON.parse(await file.text()),p.alias);
      if(updated===history){feedback(words[4]);return;}
      p.corrections=updated;
      feedback(save()?words[3]:storageNotice);
    }catch(error){feedback(words[error.message==="name"?5:error.message==="conflict"?6:7]);}
    return;
  }
  const file=input.id==="import"&&input.files[0];if(!file)return;
  try{
    if(file.size>5_000_000)throw Error(t("El fitxer supera 5 MB."));
    const verified=decode(await file.text());
    const different=p.alias.trim()&&p.alias!==verified.alias;
    const prompt=different?t("El fitxer porta un nom diferent: {name}. Vols substituir el passaport local?",{name:verified.alias||t("sense nom")}):t("Substituïxes el passaport local per este fitxer?");
    if(confirm(prompt)){welcomed=true;const saved=save(verified);loadPractice();feedback(saved?t("Passaport importat."):storageNotice);}
    else input.value="";
  }catch(e){const status=el("welcome-status");if(status){status.textContent=t("No s’ha importat el passaport.")+" "+(e instanceof SyntaxError?t("Hi ha una evidència amb un format no vàlid."):e.message);input.value="";}else feedback(t("No s’ha importat el passaport.")+" "+(e instanceof SyntaxError?t("Hi ha una evidència amb un format no vàlid."):e.message));}
});
el("main").addEventListener("submit",event=>{
  event.preventDefault();
  if(event.target.id==="onboard"){
    const input=el("welcome-name"), name=input.value.trim();
    if(!name){el("welcome-status").textContent=t("Escriu un nom o àlies.");input.focus();return;}
    p.alias=name;welcomed=true;save();render();
    el("main").querySelector(".node.active").focus({preventScroll:true});
    return;
  }
  const values=[...new FormData(event.target).values()].map(s=>s.trim());
  const registryId=event.target.dataset.registryForm;
  if(registryId&&registry?.matches(route())){
    if(values.some(value=>!value))return feedback(t("Completa tots els camps."));
    p.registry=registry.validate({...p.registry,[registryId]:values});
    feedback(save()?t("Guardat. Pendent de validació docent."):storageNotice);
    return;
  }
  const marketForm=event.target.dataset.neonForm;
  if(marketForm&&market?.matches(route())){
    const labels=marketCopy().feedback;
    if(values.some(s=>!s))return missionFeedback(labels[5],"",["types","totals"].includes(marketForm));
    if(["types","totals","compact"].includes(marketForm)){
      marketAttempts[marketForm]=values;
      const correct=market.response(marketForm,values);
      if(correct){p.market??=market.newState();p.market[marketForm]=values;save();}
      const index=(marketForm==="types"?0:2)+(correct?1:0);
      const remark=marketForm==="compact"?marketCopy().challenges[correct?7:8]:labels[index];
      return missionFeedback(remark,"",!correct);
    }
    if(["work","extra","basket"].includes(marketForm)){
      p.market??=market.newState();
      if(marketForm==="work"){p.market.work=values;p.market.draft=[];}
      else p.market[marketForm]=values[0];
      save();return missionFeedback(labels[4],"");
    }
    return;
  }
  const m=selected();
  if(!m||values.some(s=>!s))return feedback(t("Completa tots els camps."));
  if(event.target.id==="evidence"){p.records[m.id]={fields:values};delete p.drafts[m.id];}
  save();missionFeedback(t("Guardat. Pendent de validació docent."),t("Evidència arxivada. Fins i tot jo deixe que algú revise el meu treball. De tant en tant."));
});
addEventListener("hashchange",()=>{if(route()==="main"){el("main").focus();return;}message="";render();el("main").focus();scrollTo(0,0);});
render();
})();
