/* Crecimiento Infantil | Matrona Karina Romero
 * Computational adaptation of the WHO anthro (GPL-3) reference algorithm.
 * Development version: not clinically validated.
 */
(function (root) {
  "use strict";
  const files = { WFA:"weianthro.txt", HFA:"lenanthro.txt", HCFA:"hcanthro.txt", WFL:"wflanthro.txt", WFH:"wfhanthro.txt", BMI:"bmianthro.txt" };
  const meta = {
    WFA:{label:"Peso para la edad",short:"P/E",unit:"kg",flag:[-6,5],adjust:true},
    HFA:{label:"Longitud/talla para la edad",short:"T/E",unit:"cm",flag:[-6,6],adjust:false},
    HCFA:{label:"Perímetro cefálico para la edad",short:"PCe/E",unit:"cm",flag:[-5,5],adjust:false},
    WFL:{label:"Peso para la longitud",short:"P/L",unit:"kg",flag:[-5,5],adjust:true},
    WFH:{label:"Peso para la talla",short:"P/T",unit:"kg",flag:[-5,5],adjust:true},
    BMI:{label:"IMC para la edad",short:"IMC/E",unit:"kg/m²",flag:[-5,5],adjust:true}
  };
  const DAY=86400000, MONTH=30.4375, MAX_AGE=1826;
  // MINSAL 2021, Tabla III-12. Explicit ambiguity at 1500 g, 32–33+6 weeks.
  const policy={version:"MINSAL 2021 · Tabla III-12",veryLow:{beforeWeeks:32,belowGrams:1500,months:24},moderate:{fromWeeks:32,toWeeks:34,aboveGrams:1500,months:12},late:{fromWeeks:34,toWeeks:37,minGrams:1500,months:6}};
  function parseTable(text) {
    const lines=text.trim().split(/\r?\n/);
    const out={M:new Map(),F:new Map()};
    for (const line of lines.slice(1)) {
      const [s,x,l,m,sd]=line.split("\t").map(Number);
      if(![s,x,l,m,sd].every(Number.isFinite)||![1,2].includes(s)||m<=0||sd<=0) throw Error("Tabla inválida");
      out[s===1?"M":"F"].set(x,{l,m,s:sd});
    }
    return out;
  }
  function validateTables(t) {
    for(const key of Object.keys(files)) {
      const length=key==="WFL"?651:key==="WFH"?551:1827;
      const first=key==="WFL"?45:key==="WFH"?65:0;
      const step=(key==="WFL"||key==="WFH")?0.1:1;
      for(const sex of ["M","F"]) {
        const map=t[key]?.[sex];
        if(!map||map.size!==length)throw Error("Tabla incompleta: "+key+" "+sex);
        for(let i=0;i<length;i++){const x=step===1?first+i:Math.round((first+i*step)*10)/10;if(!map.has(x))throw Error("Fila ausente: "+key+" "+sex+" "+x);}
      }
    }
    return t;
  }
  async function loadTables() {
    const ent=await Promise.all(Object.entries(files).map(async([key,name])=>{
      const r=await fetch("./"+name,{cache:"default",credentials:"omit"});
      if(!r.ok)throw Error("No se pudo cargar "+name+" ("+r.status+")");
      return [key,parseTable(await r.text())];
    }));
    return validateTables(Object.fromEntries(ent));
  }
  function date(value) {
    if(!/^\d{4}-\d{2}-\d{2}$/.test(value||""))return null;
    const d=new Date(value+"T00:00:00Z"); 
    return Number.isFinite(+d)&&d.toISOString().slice(0,10)===value?d:null;
  }
  function addDays(d,n){return new Date(+d+n*DAY);}
  function addMonths(d,n){const x=new Date(+d), day=x.getUTCDate();x.setUTCDate(1);x.setUTCMonth(x.getUTCMonth()+n);const last=new Date(Date.UTC(x.getUTCFullYear(),x.getUTCMonth()+1,0)).getUTCDate();x.setUTCDate(Math.min(day,last));return x;}
  function daysBetween(a,b){return Math.round((+b-+a)/DAY);}
  function ageLabel(n){return n<0?"Aún no alcanza la FPP":Math.floor(n/7)+" sem + "+n%7+" días ("+n+" días)";}
  function calendarLabel(a,b){
    let m=(b.getUTCFullYear()-a.getUTCFullYear())*12+b.getUTCMonth()-a.getUTCMonth();
    if(+addMonths(a,m)>+b)m--;
    if(m<0)return "Aún no alcanza la FPP";
    return Math.floor(m/12)+" a "+(m%12)+" m "+daysBetween(addMonths(a,m),b)+" d";
  }
  // Gestational condition is derived solely from the completed gestational weeks and days.
  function birthCondition(weeks,days){
    if(!Number.isInteger(weeks)||weeks<20||weeks>45||!Number.isInteger(days)||days<0||days>6)return {code:"unknown",label:"Pendiente: ingresa semanas y días gestacionales"};
    const gest=weeks*7+days;
    return gest<259?{code:"preterm",label:"Prematuro/a"}:gest<294?{code:"term",label:"De término"}:{code:"postterm",label:"Postérmino"};
  }
  function classifyPreterm(weeks,grams,p=policy){
    if(weeks<p.veryLow.beforeWeeks || grams<p.veryLow.belowGrams)return {label:"Prematuro de alto riesgo / muy bajo peso según criterio MINSAL",months:p.veryLow.months};
    if(weeks>=p.moderate.fromWeeks && weeks<p.moderate.toWeeks && grams>p.moderate.aboveGrams)return {label:"Prematuro moderado",months:p.moderate.months};
    if(weeks>=p.late.fromWeeks&&weeks<p.late.toWeeks&&grams>=p.late.minGrams)return {label:"Prematuro tardío",months:p.late.months};
    return null;
  }
  function ageDetails(dob,ev,condition,gw,gd,bw){
    const chrono=daysBetween(dob,ev);
    const out={chrono,chronoLabel:calendarLabel(dob,ev),effective:chrono,effectiveLabel:calendarLabel(dob,ev),mode:"cronológica",blocked:null,notes:[],underOne:+ev<+addMonths(dob,12)};
    if(condition==="preterm"){
      const gest=gw*7+gd, missing=280-gest;
      const pma=gest+chrono, corrected=chrono-missing, due=addDays(dob,missing), cat=classifyPreterm(gw,bw);
      Object.assign(out,{pma,corrected,correctedLabel:corrected>=0?calendarLabel(due,ev):"Aún no alcanza la FPP",due:due.toISOString().slice(0,10),missing,category:cat?.label||"No resuelta",months:cat?.months??null});
      if(pma<280){out.blocked="Menor de 40 semanas postmenstruales. MINSAL indica utilizar las curvas intrauterinas nacionales. No están integradas: no se calculan indicadores OMS ni se extrapolan curvas.";}
      else if(!cat){out.blocked="La tabla III-12 no resuelve expresamente esta combinación (32–33+6 semanas y exactamente 1.500 g). Requiere criterio clínico y confirmación normativa.";}
      else if(+ev<+addMonths(due,cat.months)){
        out.effective=corrected;out.effectiveLabel=out.correctedLabel;out.mode="corregida";out.underOne=+ev<+addMonths(due,12);
        out.notes.push("Corrección de edad hasta cumplir "+cat.months+" meses corregidos, según tabla III-12.");
      }else out.notes.push("Período de corrección cumplido ("+cat.months+" meses corregidos); se aplica edad cronológica.");
    }else if(condition==="unknown")out.blocked="Antecedente de prematuridad no confirmado. Verifica el nacimiento antes de aplicar curvas por edad.";
    if(chrono<0||chrono>MAX_AGE)out.blocked="Edad cronológica fuera del rango de esta versión OMS (0 a 1826 días, menor de 60 meses).";
    if(out.effective<0||out.effective>MAX_AGE)out.blocked=out.blocked||"Edad de referencia fuera de tabla OMS.";
    return out;
  }
  function params(t,key,sex,x){
    const map=t[key]?.[sex];
    if(!map||!Number.isFinite(x))return null;
    if(key!=="WFL"&&key!=="WFH")return Number.isInteger(x)?map.get(x)||null:null;
    const min=key==="WFL"?45:65,max=key==="WFL"?110:120;
    if(x<min-1e-8||x>max+1e-8)return null;
    const n=x*10,a=Math.floor(n+1e-8),f=n-a,p=map.get(a/10);
    if(!p)return null;
    if(Math.abs(f)<1e-8)return p;
    const q=map.get((a+1)/10);
    if(!q)return null;
    return {l:p.l+(q.l-p.l)*f,m:p.m+(q.m-p.m)*f,s:p.s+(q.s-p.s)*f};
  }
  const lmsValue=(p,z)=>p.l===0?p.m*Math.exp(p.s*z):p.m*Math.pow(1+p.l*p.s*z,1/p.l);
  function rawZ(y,p,adjust=false){
    if(!p||!Number.isFinite(y)||y<=0)return null;
    let z=p.l===0?Math.log(y/p.m)/p.s:Math.expm1(p.l*Math.log(y/p.m))/(p.s*p.l);
    if(adjust&&z>3){const v3=lmsValue(p,3);z=3+(y-v3)/(v3-lmsValue(p,2));}
    if(adjust&&z< -3){const v3=lmsValue(p,-3);z=-3+(y-v3)/(lmsValue(p,-2)-v3);}
    return Number.isFinite(z)?z:null;
  }
  // Normal CDF approximation; percentiles labelled as derived from Z.
  function percentile(z){
    const a=Math.abs(z),t=1/(1+0.2316419*a),p=1-Math.exp(-a*a/2)/Math.sqrt(2*Math.PI)*t*(0.319381530+t*(-0.356563782+t*(1.781477937+t*(-1.821255978+t*1.330274429))));
    return 100*(z>=0?p:1-p);
  }
  const round2=z=>Math.round((z+Number.EPSILON)*100)/100;
  function standardHeight(age,position,height){
    if(height==null)return {value:null,reason:"No ingresada"};
    if(position==="standing"&&age/MONTH<9)return {value:null,reason:"Medición de pie antes de 9 meses: requiere verificar y repetir longitud acostado/a (control de calidad WHO Anthro)."};
    if(age<731&&position==="standing")return{value:height+0.7,reason:"Se sumaron 0,7 cm para convertir talla a longitud."};
    if(age>=731&&position==="recumbent")return{value:height-0.7,reason:"Se restaron 0,7 cm para convertir longitud a talla."};
    if(position!=="standing"&&position!=="recumbent")return{value:null,reason:"Posición no informada."};
    return{value:height,reason:"Sin conversión"};
  }
  function result(t,key,sex,x,y,reason){
    const m=meta[key];
    const fail=why=>({key,...m,x,y,z:null,percentile:null,flag:false,reason:why});
    if(reason)return fail(reason);
    if(y==null)return fail("Medición no ingresada.");
    const p=params(t,key,sex,x);
    if(!p)return fail("Fuera del rango de la tabla OMS. No se extrapola.");
    const raw=rawZ(y,p,m.adjust);
    if(raw==null)return fail("No se pudo calcular un valor válido.");
    const z=round2(raw),flag=z<m.flag[0]||z>m.flag[1];
    return {key,...m,x,y,z,raw,percentile:percentile(raw),flag,reason:flag?"Alerta de plausibilidad OMS: confirmar la medición; no interpretar como clasificación clínica.":null};
  }
  function stat(z){return z<=-2?"Talla baja":z<=-1?"Talla normal baja":z<1?"Normal":z<2?"Talla normal alta":"Talla alta";}
  function deficit(z){return z<=-2?"Desnutrición":z<=-1?"Riesgo de desnutrir":z<1?"Normal / eutrófico":"Por encima de +1 DE: complementar con P/T.";}
  function weightLength(z){return z<=-2?"Desnutrición":z<=-1?"Riesgo de desnutrir":z<1?"Normal / eutrófico":z<2?"Sobrepeso":"Obesidad";}
  function valid(r){return r&&r.z!==null&&!r.flag;}
  // MINSAL, Norma Técnica 2021, II-32/33/35. The WHO growth standard supplies Z.
  // Nutrition classification for < 1 year uses WFA except WFL >= +1.
  function minsalClassification(key,z,underOne){
    if(key==="HFA")return stat(z);
    if(key==="HCFA")return z<=-2?"PCe bajo · criterio de microcefalia (confirmar)":z>=2?"PCe alto · requiere corrección por talla (confirmar)":"Normal";
    if(key==="WFA")return underOne?deficit(z):z<=-2?"Peso/edad bajo (complementario)":z<=-1?"Peso/edad bajo, entre −2 y −1 DE (complementario)":z<1?"Entre −1 y +1 DE (complementario)":"Peso/edad elevado; no define exceso de peso";
    if(key==="BMI")return "Complementario OMS; no determina calificación MINSAL antes de 5 años";
    return underOne&&z<1?(z<=-2?"P/T ≤ −2 DE":z<=-1?"P/T entre −2 y −1 DE":"P/T entre −1 y +1 DE")+" · complementario; el déficit se clasifica por P/E":weightLength(z);
  }
  // WHO, Infant and young child feeding counselling: integrated course, Growth problems chart, p. 35.
  // "Above" and "below" are strict boundaries; use same Z rounded to 2 decimals as displayed.
  // HCFA is not given a disease class in this chart; report only position in the WHO reference.
  function whoClassification(key,z){
    if(key==="HFA")return z< -3?"Talla/edad muy baja (retraso grave del crecimiento)":z< -2?"Talla/edad baja (retraso del crecimiento)":z>3?"Talla muy alta · revisar contexto":"Dentro del rango de referencia";
    if(key==="WFA")return z< -3?"Peso/edad muy bajo":z< -2?"Peso/edad bajo":z>3?"Peso/edad muy alto; evaluar P/T o IMC/E":"Dentro del rango de referencia";
    if(key==="HCFA")return z< -2?"Por debajo de −2 DE":z>2?"Por encima de +2 DE":"Entre −2 y +2 DE";
    return z< -3?"Emaciación grave":z< -2?"Emaciación":z>3?"Obesidad":z>2?"Sobrepeso":z>1?"Posible riesgo de sobrepeso":"Dentro del rango de referencia";
  }
  function evaluate(t,input,ages){
    if(ages.blocked)return {items:[],summary:"No evaluable: "+ages.blocked,notes:[]};
    const a=ages.effective,s=input.sex,weight=input.weight==null?null:input.weight/1000;
    const h=standardHeight(a,input.position,input.height),k=a<731?"WFL":"WFH";
    const blockedWeight=input.oedema==="yes"?"Edema bilateral informado: los indicadores de peso no son interpretables.":input.oedema==="unknown"?"Edema no confirmado: verificar antes de interpretar indicadores de peso.":null;
    const heightReason=h.value===null?h.reason:null;
    const rows=[
      result(t,"WFA",s,a,weight,blockedWeight),
      result(t,"HFA",s,a,h.value,heightReason),
      result(t,k,s,h.value,weight,blockedWeight||heightReason),
      result(t,"HCFA",s,a,input.hc,null),
      result(t,"BMI",s,a,weight!==null&&h.value!==null?weight/(h.value/100)**2:null,blockedWeight||heightReason)
    ];
    for(const r of rows){
      const unavailable=r.flag?"Revisar medición":"No calculado";
      r.minsal=valid(r)?minsalClassification(r.key,r.z,ages.underOne):unavailable;
      r.who=valid(r)?whoClassification(r.key,r.z):unavailable;
      r.classification=r.minsal; // compatibility with earlier consumers
    }
    const [w,l,p,hc,bmi]=rows;
    let summary;
    if(ages.underOne){
      if(valid(p)&&p.z>=1)summary=weightLength(p.z)+" (prima P/T o P/L).";
      else if(valid(w)&&valid(p))summary=deficit(w.z)+" (P/E, menor de 1 año).";
      else summary="No se puede establecer la calificación orientativa: se requiere P/E y P/T válidos para descartar la excepción de exceso.";
    }else summary=valid(p)?weightLength(p.z)+" (P/T o P/L, desde 1 año).":"No evaluable: falta P/T o P/L válido.";
    const notes=["Calificación nutricional orientativa principal MINSAL 2021 (II-32, II-33, II-35), con comparación OMS: ambas interpretan el mismo Z obtenido de la referencia OMS 2006.","OMS: cuadro Growth problems de Infant and young child feeding counselling (p. 35). PCe/E se expresa por posición en la referencia, no como diagnóstico OMS.","Los Z se calculan con edad exacta en días y la clasificación usa Z a dos decimales, no la aproximación mensual del registro manual MINSAL.","El IMC/E es complementario OMS en esta edad, no el indicador primario MINSAL.","La aplicación no evalúa edema ni retención de líquidos: si están presentes, los indicadores dependientes del peso y el resumen nutricional no se deben interpretar. Confirmar clínicamente antes de utilizar los resultados."];
    if(h.value!==null&&h.reason!=="Sin conversión")notes.push(h.reason);
    if(a>=3*365)notes.push("El control rutinario de PCe según MINSAL se realiza hasta los tres años; después es complementario si se dispone de la medición.");
    if(valid(hc)&&hc.z>=2)notes.push("Para PCe alto MINSAL requiere interpretar con edad equivalente a la talla mediana. Este ajuste especial no está automatizado; requiere revisión profesional.");
    return {items:rows,summary,notes,standardHeight:h};
  }
  // Presentation-only helpers: calculation dates remain ISO/UTC.
  function formatDateCL(value){
    const d=date(value);
    return d?String(d.getUTCDate()).padStart(2,"0")+"/"+String(d.getUTCMonth()+1).padStart(2,"0")+"/"+d.getUTCFullYear():"—";
  }
  function familyAge(label){
    const m=/^(\d+) a (\d+) m (\d+) d$/.exec(label||"");
    if(!m)return "Aún no llega a su fecha probable de parto";
    const n=m.slice(1).map(Number);
    const parts=n.map((v,i)=>v? v+" "+([["año","años"],["mes","meses"],["día","días"]][i][v===1?0:1]):null).filter(Boolean);
    return parts.length?parts.join(", "):"0 días";
  }
  function familySummary(input,ages,evaluation){
    const dateLabel=formatDateCL(input.evalDate);
    const context="La edad desde su nacimiento es de "+familyAge(ages.chronoLabel)+".";
    const correction=input.condition==="preterm"?(ages.mode==="corregida"?"Como nació antes de tiempo, para comparar su crecimiento usamos una edad ajustada de "+familyAge(ages.correctedLabel)+", calculada desde la fecha en que se esperaba su nacimiento.":ages.pma<280?"Nació antes de tiempo y aún no ha llegado a su fecha probable de parto. Se necesita una referencia especial de crecimiento.":ages.blocked?"Nació antes de tiempo; esta evaluación necesita revisión profesional antes de comparar su crecimiento.":"Nació antes de tiempo; para estas curvas ya corresponde usar la edad desde el nacimiento."):"Para comparar su crecimiento se utiliza la edad desde el nacimiento.";
    const items=[];
    if(ages.blocked||!evaluation.items.length)return {date:dateLabel,context,correction,overview:"Aún no es posible comparar estas mediciones con las curvas disponibles. La matrona debe revisar los antecedentes y utilizar la referencia correspondiente.",items,meaning:"Las curvas nos ayudan a comparar el crecimiento con un patrón de referencia. Cada niño o niña crece a su propio ritmo; una medición aislada no muestra cómo ha ido creciendo.",caution:"Este resumen es un borrador informativo pendiente de validación. No reemplaza la evaluación de salud ni debe entregarse a familias para decisiones clínicas."};
    const by=Object.fromEntries(evaluation.items.map(r=>[r.key,r]));
    const pw=by.WFL||by.WFH, primary=ages.underOne?(valid(pw)&&pw.z>=1?pw:valid(pw)&&valid(by.WFA)?by.WFA:null):valid(pw)?pw:null;
    let overview="No hay suficientes mediciones válidas para hacer una comparación nutricional completa. Podemos revisar lo que sí se pudo medir.";
    if(primary){
      if(primary.key==="WFA"&&primary.z>=1)overview="El peso para su edad está por encima del centro del rango; para comprenderlo es necesario revisar cómo se relaciona con su estatura y con su crecimiento previo.";
      else if(primary.z<=-2)overview="En esta medición, el indicador de peso está por debajo del rango de referencia que utiliza el Ministerio de Salud. Conviene que la matrona confirme la medición y la revise junto con su historia de crecimiento.";
      else if(primary.z<=-1)overview="En esta medición, el indicador de peso se encuentra en una zona baja de referencia. La matrona podrá revisar cómo ha ido creciendo en controles anteriores.";
      else if(primary.z>=1)overview="En esta medición, el peso en relación con su estatura está por encima del rango de referencia que utiliza el Ministerio de Salud. La matrona lo interpretará junto con los otros datos de crecimiento.";
      else overview="En esta medición, el indicador de peso que utiliza el Ministerio de Salud está dentro del rango de referencia. Esto no reemplaza la revisión de su salud ni de cómo ha crecido a lo largo del tiempo.";
    }
    const titles={WFA:"Peso según su edad",HFA:"Estatura según su edad",WFL:"Peso en relación con su estatura",WFH:"Peso en relación con su estatura",HCFA:"Tamaño de su cabeza",BMI:"Relación entre peso y estatura (IMC)"};
    const meanings={WFA:"Compara cuánto pesa con niños y niñas de la misma edad. Por sí solo no determina exceso de peso.",HFA:"Compara su estatura o longitud con la que se observa habitualmente a su edad.",WFL:"Ayuda a comprender si su peso guarda relación con su longitud.",WFH:"Ayuda a comprender si su peso guarda relación con su estatura.",HCFA:"Es la medida alrededor de la cabeza y ayuda a observar su crecimiento.",BMI:"Relaciona el peso con la estatura. En esta etapa se usa como información complementaria."};
    for(const r of evaluation.items){
      let finding,tone="neutral";
      if(r.z===null||r.flag){finding="No se dispone de una comparación válida para esta medición. Necesita revisión profesional.";tone="review";}
      else if(r.key==="HCFA"){
        if(r.z<=-2||r.z>=2){finding="La medida está "+(r.z<=-2?"por debajo":"por encima")+" del rango de referencia. La matrona debe verificarla"+(r.z>=2?" y considerar su estatura":"")+".";
          tone="review";
        }else{finding="La medida se encuentra dentro del rango de referencia en esta evaluación.";tone="within";}
      }else if(r.key==="BMI"){
        if(r.z< -2||r.z>1){finding="La relación entre peso y estatura está "+(r.z< -2?"en una zona baja":"en una zona alta")+" de la referencia OMS. Se interpreta como un dato complementario.";tone="review";}
        else{finding="Se encuentra dentro de la franja de referencia OMS para este indicador complementario.";tone="within";}
      }else if(r.key==="WFA"&&r.z>=1){
        finding="Su peso está por encima del centro de la referencia para su edad. Para entenderlo también debemos mirar su estatura.";tone="neutral";
      }else if(r.z<=-1){
        finding=r.z<=-2?"La medición está en una zona baja de la referencia. Conviene confirmar el dato y revisar su crecimiento previo.":"La medición está en la parte baja de la referencia. Es importante observar cómo cambia en cada control.";tone="review";
      }else if(r.z>=1){
        finding=r.z>=2?"La medición está en una zona alta de referencia. La matrona debe interpretarla junto con su crecimiento previo y sus antecedentes.":"La medición está en la parte alta de la referencia. La interpretamos junto con las demás mediciones.";tone=r.key==="HFA"&&r.z<2?"neutral":"review";
      }else{finding="En esta medición se encuentra dentro del rango de referencia.";tone="within";}
      const measure=r.y==null?"Medición no ingresada":(r.y.toLocaleString("es-CL",{minimumFractionDigits:r.unit==="cm"?1:2,maximumFractionDigits:r.unit==="cm"?1:2})+" "+r.unit);
      items.push({title:titles[r.key]||r.label,measure,meaning:meanings[r.key]||"",finding,tone});
    }
    return {date:dateLabel,context,correction,overview,items,meaning:"Los gráficos comparan la medición de hoy con una referencia de crecimiento. El punto indica dónde se ubica; las líneas no son metas que deba alcanzar exactamente. Importa observar su propia evolución a lo largo de los controles, no solo un número.",caution:"Este resumen es informativo y está pendiente de validación clínica. No reemplaza el control de salud, ni se deben entregar sus resultados a familias para decisiones clínicas. Si existe edema o retención de líquidos, los resultados de peso necesitan revisión."};
  }
  const api={files,meta,policy,parseTable,validateTables,loadTables,date,addDays,addMonths,daysBetween,ageLabel,calendarLabel,birthCondition,classifyPreterm,ageDetails,params,rawZ,lmsValue,percentile,round2,standardHeight,result,minsalClassification,whoClassification,evaluate,formatDateCL,familyAge,familySummary,MONTH,MAX_AGE};
  if(typeof module!=="undefined"&&module.exports)module.exports=api;else root.Growth=api;
})(typeof globalThis!=="undefined"?globalThis:this);
