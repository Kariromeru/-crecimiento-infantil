const fs=require("fs"),path=require("path"),assert=require("assert").strict,G=require("../engine.js");
const t=G.validateTables(Object.fromEntries(Object.entries(G.files).map(([k,f])=>[k,G.parseTable(fs.readFileSync(path.join(__dirname,"../data",f),"utf8"))])));
let pass=0;
function test(name,fn){try{fn();pass++;console.log("PASS "+name);}catch(e){console.error("FAIL "+name,e);process.exitCode=1;}}
function eq(a,b){assert.equal(a,b);}
test("17020 filas exactas, ambos sexos",()=>eq(Object.values(t).reduce((n,x)=>n+x.M.size+x.F.size,0),17020));
test("OMS R prueba publicada P/E femenino 1522 días 17 kg = 0.24",()=>eq(G.result(t,"WFA","F",1522,17).z,.24));
test("OMS R prueba publicada T/E varón 44 días 50 cm = fórmula publicada",()=>eq(G.result(t,"HFA","M",44,50).z,G.round2(((50/56.4833)-1)/.03492)));
test("OMS R prueba publicada T/E varón 987 días, longitud 72.86 ajustada = -6.09",()=>{const h=G.standardHeight(987,"recumbent",72.86);eq(G.result(t,"HFA","M",987,h.value).z,-6.09);eq(G.result(t,"HFA","M",987,h.value).flag,true);});
test("OMS R prueba publicada T/E niña 24 meses 77.5 cm = -2.55",()=>eq(G.result(t,"HFA","F",731,77.5).z,-2.55));
test("Medianas P/E, T/E, PCe/E y BMI verifican Z=0 en ambos sexos",()=>{for(const k of ["WFA","HFA","HCFA","BMI"])for(const s of ["M","F"])for(const a of [0,90,365,730,731,1500,1826])eq(G.result(t,k,s,a,G.params(t,k,s,a).m).z,0);});
test("Medianas peso/longitud y peso/talla",()=>{for(const k of ["WFL","WFH"])for(const s of ["M","F"]){const x=k==="WFL"?65.25:85.35;eq(G.result(t,k,s,x,G.params(t,k,s,x).m).z,0);}});
test("Z ±2 LMS por ambos sexos",()=>{for(const k of Object.keys(G.files))for(const s of ["M","F"]){const x=k==="WFL"?80:k==="WFH"?90:350;for(const z of [-2,0,2])eq(G.result(t,k,s,x,G.lmsValue(G.params(t,k,s,x),z)).z,z);}});
test("Ajuste prolongación lineal >3 y <−3",()=>{for(const s of ["M","F"]){const p=G.params(t,"WFA",s,300);eq(G.round2(G.rawZ(G.lmsValue(p,3)+(G.lmsValue(p,3)-G.lmsValue(p,2)),p,true)),4);eq(G.round2(G.rawZ(G.lmsValue(p,-3)-(G.lmsValue(p,-2)-G.lmsValue(p,-3)),p,true)),-4);}});
test("Conversión longitud/talla 730 y 731 días",()=>{eq(G.standardHeight(730,"standing",100).value,100.7);eq(G.standardHeight(731,"recumbent",100).value,99.3);});
test("Medición de pie antes 9 meses bloqueada",()=>eq(G.standardHeight(200,"standing",65).value,null));
test("Rangos P/L y P/T no extrapolan",()=>{for(const [k,a,b] of [["WFL",45,110],["WFH",65,120]]){assert(G.params(t,k,"F",a));assert(G.params(t,k,"M",b));eq(G.params(t,k,"M",a-.1),null);eq(G.params(t,k,"F",b+.1),null);}});
test("Fechas inválidas y límites",()=>{eq(G.date("2025-02-30"),null);assert(G.date("2024-02-29"));eq(G.params(t,"WFA","M",1827),null);eq(G.params(t,"WFA","F",-1),null);});
test("Prematuro 30+2, 1200 g y PMA 39 semanas: no OMS",()=>{let a=G.ageDetails(G.date("2026-01-01"),G.date("2026-03-01"),"preterm",30,2,1200);assert(a.blocked);eq(a.months,24);eq(a.pma,271);});
test("Prematuro moderado 33 semanas >1500g corregido hasta 12 meses",()=>{let a=G.ageDetails(G.date("2026-01-01"),G.date("2026-06-01"),"preterm",33,0,1750);eq(a.months,12);eq(a.mode,"corregida");eq(a.effective,102);});
test("Prematuro tardío 35 semanas 1500g: 6 meses",()=>{let a=G.ageDetails(G.date("2025-01-01"),G.date("2025-09-01"),"preterm",35,0,1500);eq(a.months,6);eq(a.mode,"cronológica");});
test("1500g exactos y 32-33+6: no inferir categoría",()=>eq(G.classifyPreterm(33,1500),null));
test("Nacido a término sin corrección",()=>{let a=G.ageDetails(G.date("2025-01-01"),G.date("2025-02-01"),"term",39,0,3300);eq(a.chrono,31);eq(a.effective,31);eq(a.blocked,null);});
test("Edema bloquea puntajes dependientes de peso",()=>{const a={effective:365,underOne:false,blocked:null};const e=G.evaluate(t,{sex:"M",weight:9500,height:75,position:"recumbent",hc:46,oedema:"yes"},a);eq(e.items[0].z,null);eq(e.items[2].z,null);eq(e.items[4].z,null);assert(e.items[1].z!==null);});
test("Datos faltantes no inventan medidas",()=>{const a={effective:365,underOne:false,blocked:null};const e=G.evaluate(t,{sex:"F",weight:null,height:null,position:"",hc:45,oedema:"no"},a);eq(e.items[0].z,null);eq(e.items[2].z,null);assert(e.items[3].z!==null);});
test("CDF normal valor central",()=>assert(Math.abs(G.percentile(0)-50)<.00001));
console.log(pass+" pruebas aprobadas.");
