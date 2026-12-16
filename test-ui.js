// Simulación de la lógica DOM de app.js con tablas reales y gráficos sustituidos.
// No sustituye una prueba de renderizado/navegación en un navegador Android.
const fs=require("fs"),assert=require("assert").strict,G=require("./engine.js");
const tables=G.validateTables(Object.fromEntries(Object.entries(G.files).map(([k,f])=>[k,G.parseTable(fs.readFileSync(f,"utf8"))])));
class E{
 constructor(tag="div",cls=""){this.tag=tag;this.className=cls;this.children=[];this.value="";this.textContent="";this.listeners={};this.attrs={};
 this.classList={contains:c=>this.className.split(/\s+/).includes(c),add:c=>{if(!this.classList.contains(c))this.className+=" "+c},remove:c=>{this.className=this.className.split(/\s+/).filter(x=>x!==c).join(" ")},toggle:(c,v)=>v?this.classList.add(c):this.classList.remove(c)}}
 append(...c){this.children.push(...c)} replaceChildren(...c){this.children=c;this.textContent=""} setAttribute(k,v){this.attrs[k]=v} addEventListener(k,f){(this.listeners[k]??=[]).push(f)}
 fire(k,e={}){for(const f of this.listeners[k]||[])f({preventDefault(){},...e})} focus(){} scrollIntoView(){} querySelectorAll(){return []}
}
const html=fs.readFileSync("index.html","utf8"),nodes={};
for(const m of html.matchAll(/<(\w+)[^>]*\bid="([^"]+)"[^>]*>/g))nodes[m[2]]=new E(m[1],m[0].match(/class="([^"]+)"/)?.[1]||"");
const $=id=>nodes[id],win=new E();global.document={getElementById:$,createElement:t=>new E(t)};
Object.assign(global,{window:win,GrowthCharts:{draw:()=>new E("canvas")},GrowthReport:{download:()=>{downloads++}},matchMedia:()=>({matches:false})});
Object.defineProperty(global,"navigator",{value:{},configurable:true});win.Growth={...G,loadTables:async()=>tables};let downloads=0;
$("assessment").reset=()=>Object.values(nodes).filter(n=>["input","select","textarea"].includes(n.tag)).forEach(n=>n.value="");
const selected=()=>["input","results","family"].find(t=>$("tab-"+t).attrs["aria-selected"]==="true");
const show=id=>!$(id).classList.contains("hidden");
function fill(values){for(const [id,v] of Object.entries(values))$(id).value=String(v);$("assessment").fire("input")}
function submit(){$("assessment").fire("submit")}
require("./app.js");
(async()=>{
 await Promise.resolve();await Promise.resolve();
 const base={sex:"F",dob:"2025-12-01",evalDate:"2026-12-01",gaWeeks:39,gaDays:0,birthWeight:3300,weight:9200,height:75.1,hc:45.1,position:"recumbent"};
 assert($("birthAdequacyStatus").textContent.includes("Pendiente"));
 fill({gaWeeks:39,gaDays:0});assert.equal($("conditionStatus").textContent,"De término");assert($("birthAdequacyStatus").textContent.includes("peso al nacer"));
 fill({birthWeight:2600});assert($("birthAdequacyStatus").textContent.startsWith("PEG"));assert($("birthAdequacyDetail").textContent.includes("P3"));assert.equal($("birthAdequacyCard").attrs["data-zone"],"review");
 fill({birthWeight:3300});assert($("birthAdequacyStatus").textContent.startsWith("AEG"));assert.equal($("birthAdequacyCard").attrs["data-zone"],"within");
 fill({birthWeight:4200});assert($("birthAdequacyStatus").textContent.startsWith("GEG"));
 fill({birthWeight:"",gaDays:""});assert($("birthAdequacyStatus").textContent.includes("Pendiente"));
 fill({gaWeeks:32,gaDays:3,birthWeight:1750});assert.equal($("conditionStatus").textContent,"Prematuro/a");assert($("birthAdequacyStatus").textContent.startsWith("AEG"));
 fill({gaWeeks:23,gaDays:5,birthWeight:500});assert.equal($("birthAdequacyStatus").textContent,"No evaluable");assert($("birthAdequacyDetail").textContent.includes("fuera de las tablas"));
 fill({gaWeeks:32,gaDays:3,birthWeight:99});assert($("birthAdequacyStatus").textContent.includes("Revisa"));
 fill({birthWeight:1750.5});assert($("birthAdequacyStatus").textContent.includes("Revisa"));
 fill({birthWeight:1750,gaDays:7});assert($("birthAdequacyStatus").textContent.includes("Pendiente"));
 console.log("PASS clasificación PEG/AEG/GEG en tiempo real: término, pretérmino, datos incompletos, fuera de rango y peso inválido");
 fill(base);submit();assert.equal(selected(),"results");assert(show("results"));assert.equal($("indicatorResults").children.length,5);
 assert($("indicatorResults").children.every(pair=>pair.children[1].children.some(c=>c.tag==="canvas")));
 console.log("PASS calcular abre resultados con 5 pares indicador-curva");
 $("tab-family").fire("click");assert.equal(selected(),"family");assert(show("familyContent"));assert.equal($("familyItems").children.length,5);assert($("familyOverview").textContent.length>0);
 $("tab-input").fire("click");assert.equal($("weight").value,"9200");$("tab-results").fire("click");assert(show("results"));
 $("pdfBtn").fire("click");assert.equal(downloads,1);console.log("PASS pestañas conservan evaluación y permiten solicitar PDF");
 $("tab-input").fire("click");$("weight").value="9100";$("assessment").fire("input");assert(!show("results"));assert(show("resultsEmpty"));assert(show("familyEmpty"));assert($("pdfBtn").disabled);
 console.log("PASS modificar datos invalida resultados anteriores");
 $("clearBtn").fire("click");assert.equal(selected(),"input");assert.equal($("weight").value,"");assert($("birthAdequacyStatus").textContent.includes("Pendiente"));submit();assert(show("formErrors"));assert.equal(selected(),"input");
 console.log("PASS limpiar y validar errores");
 fill({...base,dob:"2026-01-01",evalDate:"2026-06-01",gaWeeks:33,birthWeight:1750,weight:5800,height:59,hc:39});submit();
 const cards=$("ageResults").children.map(c=>c.children.map(n=>n.textContent));assert.equal(cards.filter(c=>c[0]==="Edad corregida").length,1);assert.equal(cards.find(c=>c[0]==="Fecha probable de parto")[1],"19/02/2026");assert($("familyCorrection").textContent.length>0);
 console.log("PASS edad corregida única y FPP dd/mm/aaaa, resumen prematuridad");
 fill({...base,dob:"2026-01-01",evalDate:"2026-02-01",gaWeeks:33,birthWeight:1750,weight:2350,height:45,hc:32});submit();assert.equal(selected(),"results");assert.equal($("indicatorResults").children.length,3);assert($("indicatorResults").children.every(pair=>pair.children[1].children.some(c=>c.tag==="canvas")));$("tab-family").fire("click");assert.equal($("familyItems").children.length,3);console.log("PASS flujo prematuro nacional: tres gráficos y resumen familiar");
 win.fire("pagehide");assert.equal($("dob").value,"");assert(!show("results"));assert(show("familyEmpty"));console.log("PASS limpiar al salir");
})().catch(e=>{console.error(e);process.exitCode=1});
