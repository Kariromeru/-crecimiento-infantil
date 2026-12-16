const fs=require("fs"),path=require("path"),assert=require("assert"),{createCanvas}=require("@napi-rs/canvas");
global.document={createElement:()=>{const c=createCanvas(820,470);c.setAttribute=()=>{};return c;}};
global.Growth=require("../engine.js");require("../charts.js");require("../report.js");
const G=global.Growth,t=G.validateTables(Object.fromEntries(Object.entries(G.files).map(([k,f])=>[k,G.parseTable(fs.readFileSync(path.join(__dirname,"../data",f),"utf8"))])));
const input={sex:"F",dob:"2025-12-01",evalDate:"2026-12-01",condition:"term",gw:39,gd:0,bw:3300,weight:9200,height:75.1,hc:45.1,position:"recumbent",oedema:"no"};
const ages=G.ageDetails(G.date(input.dob),G.date(input.evalDate),input.condition,input.gw,input.gd,input.bw),evaluation=G.evaluate(t,input,ages);
const charts=evaluation.items.filter(r=>r.z!==null).map(row=>({row,canvas:GrowthCharts.draw(t,input.sex,row)}));
assert.equal(charts.length,5);
(async()=>{const blob=GrowthReport.build({input,ages,evaluation,charts},"Ejemplo ficticio para pruebas técnicas. No corresponde a un paciente.");const buf=Buffer.from(await blob.arrayBuffer());assert(buf.subarray(0,8).toString()==="%PDF-1.4");fs.writeFileSync("/tmp/crecimiento-prueba.pdf",buf);console.log("PASS cinco gráficos generados; PDF "+buf.length+" bytes.");})();
