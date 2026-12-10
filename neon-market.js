(() => {
"use strict";
const ids=["02-E1","02-E2","02-E3"];
const typeAnswers=["String","int","float","bool"];
const tickets=[[250,3,1000],[175,4,700]];
const codes=["N01","N02","N03","N04"];
const cover=[[0],[1],[0,1,2,3]];
const results=tickets.map(([price,quantity,paid])=>[price*quantity,paid-price*quantity]);
const compactTicket=[320,2,900];
const newState=()=>({types:[],totals:[],compact:[],work:[],draft:[],extra:"",basket:""});
const response=(name,values)=>{
  const expected=name==="types"?typeAnswers:name==="totals"?results.flat():[...typeAnswers,640,260];
  return values.length===expected.length&&values.every((v,i)=>typeof expected[i]==="number"?/^\d+$/.test(v)&&Number(v)===expected[i]:v===expected[i]);
};
function validate(raw){
  if(!raw||typeof raw!=="object"||Array.isArray(raw))throw Error();
  const state=newState();
  for(const name of ["types","totals","compact","work","draft"]){
    const value=name==="compact"?(raw[name]??[]):raw[name];
    if(!Array.isArray(value)||!value.every(v=>typeof v==="string"&&v.length<=12000))throw Error();
    if(value.length&&((["types","totals","compact"].includes(name))?!response(name,value):value.length!==3||(name==="work"&&!value.every(s=>s.trim()))))throw Error();
    state[name]=value;
  }
  for(const name of ["extra","basket"]){
    const value=name==="basket"?(raw[name]??""):raw[name];
    if(typeof value!=="string"||value.length>12000)throw Error();
    state[name]=value;
  }
  return state;
}
const challengeRoutes=["neon-challenges","neon-challenges-compact","neon-challenges-basket","neon-challenges-extra"];
const matches=route=>route==="neon"||route==="neon-bank"||route==="neon-route"||challengeRoutes.includes(route)||ids.includes(route);
function interfaceFor(route,p,lang,h,attempts={}){
  const c=globalThis.neonContent[lang]??globalThis.neonContent.val, d=p.market??newState();
  const {esc,link,title,clara}=h;
  const [available,completed,pending,draft,check,save,hints,starter,exportReport,objectives,choose,receipt,criteria,cxpPending]=c.ui;
  const [challenges,compactTitle,compactBrief,covered,basketTitle,basketBrief,basketField]=c.challenges;
  const assessment=globalThis.codeCityAssessment;
  const review=d.work.length?assessment?.reviewState(p,"02",codes,lang):"";
  const state=[d.types.length?completed:d.compact.length?covered:available,d.totals.length?completed:d.compact.length?covered:available,d.work.length?(review||pending):d.draft.some(s=>s.trim())?draft:available];
  const actions=(links)=>'<div class="actions">'+links.join("")+'</div>';
  const names=c.names.map((name,i)=>ids[i]+" · "+name);
  const marker=i=>state[i]===completed||state[i]===pending||state[i]===covered||(i===2&&review)?"✓ ":"";
  const objectiveList=indices=>'<ul>'+indices.map(i=>'<li>'+codes[i]+' · '+esc(c.objectives[i])+'</li>').join("")+'</ul>';
  const challengeCards=(withHeading=true)=>{
    const [compactName,basketName,extraName,compactLine,basketLine,extraLine]=c.challengeCards;
    const cards=[
      [challengeRoutes[1],compactName,compactLine,d.compact.length?"✓ "+completed:available],
      [challengeRoutes[2],basketName,basketLine,d.basket.trim()?pending:available],
      [challengeRoutes[3],extraName,extraLine,d.extra.trim()?pending:available]
    ];
    return (withHeading?'<h2>'+esc(challenges)+'</h2>':"")+'<section class="grid">'+cards.map(([id,name,brief,status])=>'<article class="panel"><div class="chip">'+esc(status)+'</div><h3>'+esc(name)+'</h3><p>'+esc(brief)+'</p>'+link(id,name)+'</article>').join("")+'</section>';
  };
  if(route==="neon"){
    return '<section class="hero" style="background:linear-gradient(90deg,#091116f0,#09111645),url(neon-market.jpg) center/cover">'+title("02 / 2186","Neon Market")+'<p>'+esc(c.goal)+'</p>'+actions([link("neon-bank",c.nav[1]),link("neon-route",c.nav[2]),link("neon-challenges",challenges)])+'</section>'+clara(c.intro)+'<section class="grid">'+ids.map((id,i)=>'<article class="panel"><div class="chip">'+id+' / '+esc(marker(i)+state[i])+'</div><h2>'+esc(c.names[i])+'</h2><p>'+esc(c.briefs[i])+'</p>'+link(id,c.names[i])+'</article>').join("")+'</section>'+challengeCards();
  }
  if(route==="neon-bank")return title("NEON MARKET",c.nav[1])+c.cards.map(([name,body,code])=>'<article class="panel"><h2>'+esc(name)+'</h2><p>'+esc(body)+'</p><pre>'+esc(code)+'</pre></article>').join("");
  if(route==="neon-route")return title("NEON MARKET",c.nav[2])+assessment.routeTable(p,codes.map((code,i)=>[code,c.objectives[i]]),[
    ...ids.map((id,i)=>({id,name:names[i],state:state[i],done:Boolean(marker(i)),cover:cover[i].map(index=>codes[index])})),
    ...[
      [c.challengeCards[0],d.compact.length,completed,["N01","N02"]],
      [c.challengeCards[1],d.basket.trim(),pending,["N02"]],
      [c.challengeCards[2],d.extra.trim(),pending,["N04"]]
    ].map(([name,saved,status,cover],i)=>({id:challengeRoutes[i+1],name,state:saved?status:available,done:Boolean(saved),cover}))
  ],lang,esc)+'<div class="actions"><button type="button" data-action="neon-report">'+esc(exportReport)+'</button></div>'+(d.extra.trim()?'<p class="status">10 '+esc(cxpPending)+' · N04</p>':"")+(d.basket.trim()?'<p class="status">15 '+esc(cxpPending)+' · N02</p>':"")+actions([link('neon-challenges',challenges)]);
  const i=ids.indexOf(route);
  const form=(name,body,label)=>'<form class="panel" data-neon-form="'+name+'">'+body+'<button class="primary">'+esc(label)+'</button></form>';
  const types=values=>c.typeFields.map((label,j)=>'<label>'+esc(label)+'<select required name="type'+j+'"><option value="">'+esc(choose)+'</option>'+["int","String","bool","float"].map(type=>'<option'+(values[j]===type?" selected":"")+'>'+type+'</option>').join("")+'</select></label>').join("");
  const numbers=(values,offset)=>c.caseFields.slice(3).map((label,k)=>'<label>'+esc(label)+'<input required type="text" inputmode="numeric" pattern="[0-9]+" maxlength="8" name="calc'+(offset+k)+'" value="'+esc(values[offset+k])+'"></label>').join("");
  const ticketLine=ticket=>ticket.map((value,k)=>esc(c.caseFields[k])+": "+value).join(" · ");
  const extension=(id,name,brief,label)=>form(id,'<h2>'+esc(name)+'</h2><p>'+esc(brief)+'</p><label>'+esc(label)+'<textarea required name="evidence" rows="4" maxlength="12000">'+esc(d[id])+'</textarea></label>'+(d[id].trim()?'<p class="status">'+esc(cxpPending)+'</p>':""),save);
  if(challengeRoutes.includes(route)){
    const values=attempts.compact??d.compact;
    const compact='<h2>'+esc(compactTitle)+'</h2><p>'+esc(compactBrief)+'</p>'+types(values)+'<p>'+esc(c.units)+'</p><p>'+ticketLine(compactTicket)+'</p>'+numbers(values,4)+(d.compact.length?'<p class="status">✓ '+esc(completed)+'</p>':"");
    const help='<details id="mission-hints"><summary>'+esc(hints)+'</summary>'+c.hints.slice(0,2).map(hint=>'<p>'+esc(hint)+'</p>').join("")+'</details>';
    const [overview,compactPage,basketPage]=challengeRoutes;
    const menu=actions([link("neon-route",c.nav[2]),...(route===overview?[]:[link(overview,challenges)])]);
    if(route===compactPage)return title("NEON MARKET",c.challengeCards[0])+menu+help+form("compact",compact,check);
    if(route===basketPage)return title("NEON MARKET",c.challengeCards[1])+menu+extension("basket",basketTitle,basketBrief,basketField);
    if(route!==overview)return title("NEON MARKET",c.challengeCards[2])+menu+extension("extra",...c.cxp);
    return title("NEON MARKET",challenges)+menu+challengeCards(false);

  }
  const help='<details id="mission-hints"><summary>'+esc(hints)+'</summary><p>'+esc(c.hints[i])+'</p></details>';
  let work;
  if(i===0){
    work=form("types",types(attempts.types??d.types),check);
  } else if(i===1){
    work=form("totals",'<p>'+esc(c.units)+'</p>'+tickets.map((ticket,j)=>'<fieldset><legend>'+esc(receipt)+' '+(j===0?"A":"B")+'</legend><p>'+ticket.map((value,k)=>esc(c.caseFields[k])+": "+value).join(" · ")+'</p>'+c.caseFields.slice(3).map((label,k)=>'<label>'+esc(label)+'<input required type="text" inputmode="numeric" pattern="[0-9]+" maxlength="8" name="field'+(2*j+k)+'" value="'+esc((attempts.totals??d.totals)[2*j+k])+'"></label>').join("")+'</fieldset>').join(""),check);
  } else {
    const values=d.draft.length?d.draft:d.work;
    const field=(label,j)=>'<label>'+esc(label)+'<textarea required name="field'+j+'" rows="5" maxlength="12000">'+esc(values[j])+'</textarea></label>';
    work='<section class="panel"><p>'+esc(c.codeBrief)+'</p><p>'+esc(c.cases)+'</p><a class="button" href="Central-de-Registre-Godot.zip" download>'+esc(starter)+'</a></section>'+form("work",c.fields.map(field).join(""),save);
  }
  return title(route+" / "+state[i],c.names[i])+clara(c.voice[i])+actions([link("neon-bank",c.nav[1]),link("neon-route",c.nav[2]),link("neon-challenges",challenges)])+help+work+'<h2>'+esc(criteria)+'</h2>'+objectiveList(cover[i]);
}
function report(p,lang){
  const c=globalThis.neonContent[lang]??globalThis.neonContent.val, d=p.market??newState();
  const labels=c.ui, evidence=[d.types.map((v,i)=>c.typeFields[i]+": "+v),d.totals.map((v,i)=>c.ui[11]+" "+(i<2?"A":"B")+" / "+c.caseFields[3+i%2]+": "+v),d.work.map((v,i)=>c.fields[i]+"\n"+v)];
  const lines=["02 / NEON MARKET / Mission Report",p.alias||"—"];
  for(const [i,name] of c.names.entries()){
    lines.push("",ids[i]+" · "+name+" — "+(evidence[i].length?labels[i===2?2:1]:i<2&&d.compact.length?c.challenges[3]:labels[0]));
    if(evidence[i].length)lines.push(...cover[i].map(j=>codes[j]+" · "+c.objectives[j]),...evidence[i]);
  }
  if(d.compact.length)lines.push("",c.challenges[1]+" — "+labels[1],
    ...d.compact.slice(0,4).map((v,i)=>c.typeFields[i]+": "+v),
    ...d.compact.slice(4).map((v,i)=>c.caseFields[3+i]+": "+v));
  if(d.basket.trim())lines.push("", "N02 · 15 "+labels[13],d.basket);
  if(d.extra.trim())lines.push("", "N04 · 10 "+labels[13],d.extra);
  return lines.join("\n")+"\n";
}
globalThis.neonMarket={matches,interfaceFor,report,newState,validate,response};
})();