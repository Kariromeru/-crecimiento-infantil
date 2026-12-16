const fs=require("fs"),path=require("path"),assert=require("assert"),{createCanvas}=require("@napi-rs/canvas");
global.document={createElement:()=>{const c=createCanvas(820,470);c.setAttribute=()=>{};return c;}};
global.Growth=require("./engine.js");require("./charts.js");require("./report.js");
const G=global.Growth,t=G.validateTables(Object.fromEntries(Object.entries(G.files).map(([k,f])=>[k,G.parseTable(fs.readFileSync(path.join(__dirname,f),"utf8"))])));
const fixtures=[
{label:"OMS",file:"/tmp/crecimiento-oms-v050.pdf",count:5,input:{sex:"F",dob:"2025-12-01",evalDate:"2026-12-01",condition:"term",gw:39,gd:0,bw:3300,weight:9200,height:75.1,hc:45.1,position:"recumbent"}},
{label:"Alarcón–Pittaluga",file:"/tmp/crecimiento-ap-v050.pdf",count:3,input:{sex:"M",dob:"2026-01-01",evalDate:"2026-01-15",condition:"preterm",gw:30,gd:0,bw:1250,weight:1750,height:42.7,hc:31,position:"recumbent"}}
];
(async()=>{for(const f of fixtures){
const i=f.input,a=G.ageDetails(G.date(i.dob),G.date(i.evalDate),i.condition,i.gw,i.gd,i.bw),e=G.evaluate(t,i,a);
const charts=e.items.filter(r=>r.reference==="AP"?r.available:r.z!==null).map(row=>({row,canvas:GrowthCharts.draw(t,i.sex,row)}));
assert.equal(charts.length,f.count);
const blob=GrowthReport.build({input:i,ages:a,evaluation:e,charts},"Caso ficticio de comprobación técnica.");
const buf=Buffer.from(await blob.arrayBuffer());assert(buf.subarray(0,8).toString()==="%PDF-1.4");fs.writeFileSync(f.file,buf);
console.log("PASS "+f.label+": "+charts.length+" gráficos y PDF "+buf.length+" bytes.");
if(e.reference==="AP")fs.writeFileSync("/tmp/grafica-ap-v050.png",charts[0].canvas.toBuffer("image/png"));
}})().catch(e=>{console.error(e);process.exitCode=1;});
