(() => {
"use strict";
const criteria = {
  R01: "Distingir l’entrada, les variables i l’eixida.",
  R02: "Triar i justificar String, int, float i bool.",
  R03: "Triar controls i llegir-ne les dades quan s’activa un botó.",
  R04: "Mostrar els valors en pantalla i comprovar el resultat."
};
const translatedCriteria={
 es:["Distinguir la entrada, las variables y la salida.","Elegir y justificar String, int, float y bool.","Elegir controles y leer sus datos al pulsar un botón.","Mostrar los valores en pantalla y comprobar el resultado."],
 en:["Distinguish inputs, variables and outputs.","Choose and justify String, int, float and bool.","Choose controls and read their values when a button is pressed.","Display values on screen and check the result."]
};
const objectives=locale=>Object.entries(criteria).map(([id,label],i)=>[id,translatedCriteria[locale]?.[i]??label]);
const missions = [
  ["01-E1", "Què entra i què ix?", "Una visitant escriu Ada. En prémer el botó, la fitxa mostra Ada. Indica què fa d’entrada, què guarda la variable i què fa d’eixida.", ["L’entrada, la variable i l’eixida"], ["R01"]],
  ["01-E2", "Cada dada al seu lloc", "Assigna un tipus a cadascuna d’estes dades: codi 0074, 3 persones, pes 2.5 i material fràgil marcat. Explica per què el codi ha de conservar els zeros.", ["Tipus de les quatre dades i justificació del codi"], ["R02"]],
  ["01-E3", "Prova el botó", "Obri el projecte base. Prova que el botó copia el codi a la fitxa. Identifica el control d’entrada, la propietat que llig el programa i el senyal del botó. Fes que l’àlies també aparega a la fitxa.", ["Controls, propietat, senyal i línies afegides per a l’àlies"], ["R03","R04"]],
  ["01-E4", "Terminal de visitants", "Completa la terminal base. Llig el codi i l’àlies com a String, el nombre de persones com a int, el pes com a float i la casella com a bool. Mostra totes les dades en la fitxa. Prova dos visitants amb dades diferents, conserva un codi amb zeros i comprova la casella marcada i desmarcada.", ["Explica què entra, on es guarda i com ix. Justifica els tipus i els controls.", "Script GDScript", "Dues proves amb entrades, resultat esperat i resultat obtingut"], Object.keys(criteria)],
  ["01-M1", "Compactació · Terminal de préstec", "Pots començar directament ací des d’un projecte buit. Crea una pantalla que demane un codi de material (amb zeros inicials), unitats, pes i si cal protecció. Dissenya els controls, connecta el botó i mostra les quatre dades en una fitxa. Fes dues proves que canvien totes les dades, inclosa la casella.", ["Què entra, què es guarda i què ix. Justifica els quatre tipus i controls.", "Script i arbre de nodes amb el senyal connectat", "Dues proves amb entrades, resultat esperat i resultat obtingut"], Object.keys(criteria)],
  ["01-X1", "XP · Fitxa de visita ampliada", "Afig al teu projecte un desplegable per triar la zona de destinació. Llig l’opció seleccionada quan es prem el botó i mostra-la a la fitxa. Prova dues zones i explica quina diferència hi ha entre la posició seleccionada i el text que veu el visitant.", ["Línies afegides, dues proves i explicació"], ["R03","R04"]]
];
const matches = route => ["registry","registry-bank","registry-route"].includes(route) || missions.some(([id]) => id === route);
const validate = raw => {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) throw Error("registry");
  return Object.fromEntries(Object.entries(raw).map(([id, fields]) => {
    const mission = missions.find(item => item[0] === id);
    if (!mission || !Array.isArray(fields) || fields.length !== mission[3].length ||
        fields.some(value => typeof value !== "string" || value.length > 12000)) throw Error("registry");
    return [id, fields];
  }));
};
function page(route, p, locale, {esc, link, title, clara}) {
  const menu = '<div class="actions">'+link("registry","Districte 01")+link("registry-bank","Teoria")+link("registry-route","Ruta i informe")+'</div>';
  const download = '<a class="button" href="Central-de-Registre-Godot.zip" download>Descarrega el projecte base Godot</a>';
  const coverage = ids => '<ul>'+ids.map(id => '<li>'+id+' · '+esc(criteria[id])+'</li>').join("")+'</ul>';
  const heading = title("01 / 2186","Central de Registre")+menu;
  if (route === "registry-bank") return heading+`<section class="panel"><h2>De la pantalla a la variable</h2>
  <p>Per a provar el projecte base, descomprimix el ZIP. En el gestor de projectes de Godot 4 tria Importa, obri project.godot i prem F6 amb terminal.tscn oberta o F5 per executar el projecte.</p>
  <p>En una escena amb arrel Control, crea els camps, un Button per confirmar i un Label per mostrar el resultat. En la pestanya Senyals del botó, connecta pressed al script de l’escena. Godot executarà la funció cada volta que es prema el botó.</p>
  <ul><li>LineEdit.text és String, fins i tot si hi escrius 0074.</li><li>SpinBox.value és float. Per a unitats, posa step a 1 i usa int() en llegir-lo. Per a pes, posa step a 0.1.</li><li>CheckBox.button_pressed és bool.</li><li>OptionButton.selected dona la posició. get_item_text() recupera el text de l’opció.</li><li>Label.text mostra el resultat. Usa str() per convertir números o booleans en text.</li></ul>
  <pre>func _on_registra_pressed() -&gt; void:
    var codi: String = $Codi.text
    $CodiMostrat.text = codi</pre>
  <p>En el projecte base els camps estan dins de Panell/Formulari, i el script inclou eixe camí. En este exemple, els dos nodes són fills directes del node amb el script. Prova 0074 i comprova que la fitxa conserve tots els dígits.</p></section>`+download;
  const mission = missions.find(item => item[0] === route);
  if (mission) {
    const [id,name,brief,fields,ids] = mission;
    const shared=["01-E4","01-M1"].includes(id)
      ? '<p>El script i les proves poden demostrar també A04 i A05 de The Underground.</p>' : "";
    return title(id,name)+menu+clara(brief)+shared+(id === "01-E3" || id === "01-E4" ? download : "")+
      '<h2>Aprenentatges</h2>'+coverage(ids)+(id === "01-X1" ? '<p>10 XP pendents de validació docent · R03</p>' : "")+
      '<form class="panel" data-registry-form="'+id+'">'+fields.map((label,i) => '<label>'+esc(label)+'<textarea required maxlength="12000" name="field'+i+'">'+esc(p.registry?.[id]?.[i])+'</textarea></label>').join("")+'<button>Guarda l’evidència</button></form>';
  }
  if (route === "registry-route") {
    const assessment=globalThis.codeCityAssessment;
    const labels={val:["Disponible","Evidència guardada"],es:["Disponible","Evidencia guardada"],en:["Available","Evidence saved"]};
    const [available,saved]=labels[locale]??labels.val;
    const rows=missions.map(([id,name,,,cover])=>{
      const done=Boolean(p.registry?.[id]?.length);
      return {id,name:id+" · "+name,cover,done,state:done?(assessment.reviewState(p,"01",cover,locale)||saved):available};
    });
    return heading+assessment.routeTable(p,Object.entries(criteria),rows,locale,esc)+
      '<button data-action="registry-report">Exporta informe per a Aules</button>';
  }
  return heading+clara("El pont ja té senyal. Ara podem registrar visitants. Bé, si algú arregla la terminal: considera que 0074 i 74 són la mateixa targeta. Que li ho explique a la persona que s’ha quedat fora.")+
    '<p>Fes els exercicis curts i la missió guiada, o demostra tots els aprenentatges directament amb la compactació.</p>'+
    '<div class="grid">'+missions.map(([id,name,brief]) => '<article class="panel"><h2>'+esc(name)+'</h2><p>'+esc(brief)+'</p>'+link(id,"Obri "+id)+'</article>').join("")+'</div>';
}
function report(p) {
  const lines = ["01 / CENTRAL DE REGISTRE / Mission Report", p.alias || "—"];
  for (const [id,name,,labels,ids] of missions) {
    const evidence = p.registry?.[id];
    if (!evidence?.length) continue;
    lines.push("", id+" · "+name, ...ids.map(code => code+" · "+criteria[code]));
    if (id === "01-X1") lines.push("10 XP pendents de validació · R03");
    evidence.forEach((value,i) => lines.push(labels[i],value));
  }
  return lines.join("\n")+"\n";
}
globalThis.codeCityRegistry = {matches, validate, page, report, objectives};
})();
