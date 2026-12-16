(() => {
  "use strict";
  const $ = id => document.getElementById(id);
  const form = $("assessment");
  const results = $("results");
  const messages = $("messages");
  let deferredInstall = null;

  function daysBetween(a,b){ return Math.floor((Date.UTC(b.getFullYear(),b.getMonth(),b.getDate())-Date.UTC(a.getFullYear(),a.getMonth(),a.getDate()))/86400000); }
  function parseDate(value){ if(!value) return null; const [y,m,d]=value.split("-").map(Number); const date=new Date(y,m-1,d); return Number.isNaN(date.getTime())?null:date; }
  function addCalendarMonths(date, months){ const d=new Date(date.getFullYear(),date.getMonth(),date.getDate()); const day=d.getDate(); d.setDate(1); d.setMonth(d.getMonth()+months); const last=new Date(d.getFullYear(),d.getMonth()+1,0).getDate(); d.setDate(Math.min(day,last)); return d; }
  function ageLabel(days){
    if(days < 0) return "Fecha inválida";
    const weeks=Math.floor(days/7), rem=days%7;
    const months=Math.floor(days/30.4375);
    const years=Math.floor(months/12), m=months%12;
    return `${years ? years+" a " : ""}${m} m · ${weeks} sem + ${rem} días`;
  }
  function addMessage(text,type){ const el=document.createElement("div");el.className=`message ${type}`;el.textContent=text;messages.appendChild(el); }
  function numeric(id){const v=$(id).value.trim();return v===""?null:Number(v);}
  function clearOutput(){messages.replaceChildren();$("ageResults").replaceChildren();results.classList.add("hidden");}
  function card(label,value){const el=document.createElement("div");el.className="age-card";const small=document.createElement("small");small.textContent=label;const strong=document.createElement("strong");strong.textContent=value;el.append(small,strong);$("ageResults").append(el);}

  form.addEventListener("submit", e => {
    e.preventDefault(); clearOutput();
    const dob=parseDate($("dob").value), evalDate=parseDate($("evalDate").value);
    const sex=$("sex").value, gw=numeric("gaWeeks"), gd=numeric("gaDays"), bw=numeric("birthWeight");
    const weight=numeric("weight"), height=numeric("height"), hc=numeric("hc"), position=$("position").value;
    let errors=[];
    if(!sex) errors.push("Selecciona el sexo de referencia.");
    if(!dob || !evalDate) errors.push("Ingresa ambas fechas.");
    if(dob && evalDate && daysBetween(dob,evalDate)<0) errors.push("La fecha de evaluación no puede ser anterior al nacimiento.");
    if(gw!==null && (!Number.isInteger(gw)||gw<20||gw>42)) errors.push("La edad gestacional en semanas debe estar entre 20 y 42.");
    if(gd!==null && (!Number.isInteger(gd)||gd<0||gd>6)) errors.push("Los días de edad gestacional deben estar entre 0 y 6.");
    if((gw===null)!==(bw===null)) errors.push("Para evaluar prematuridad, ingresa tanto edad gestacional como peso al nacer.");
    if(bw!==null && (bw<300||bw>6500)) errors.push("Revisa el peso al nacer: está fuera del rango de digitación configurado.");
    if(weight!==null && (weight<300||weight>40000)) errors.push("Revisa el peso actual: está fuera del rango de digitación configurado.");
    if(height!==null && (height<30||height>130)) errors.push("Revisa la longitud/talla: está fuera del rango de digitación configurado.");
    if(hc!==null && (hc<20||hc>65)) errors.push("Revisa el perímetro cefálico: está fuera del rango de digitación configurado.");
    if((height!==null)!==(position!=="")) errors.push("Selecciona la posición de medición cuando ingreses longitud/talla.");
    if(gw!==null && gw>=37) errors.push("La edad gestacional ingresada no indica prematuridad; verifica el antecedente si esperabas una edad corregida.");
    if(errors.length){errors.forEach(x=>addMessage(x,"error"));results.classList.remove("hidden");return;}

    const chronologicalDays=daysBetween(dob,evalDate);
    if(chronologicalDays>1827){addMessage("La edad supera el alcance de esta aplicación (hasta 5 años). No se calcularán indicadores.", "error");results.classList.remove("hidden");return;}
    addMessage("Validación básica de fechas y rangos de digitación completada. Esto no equivale a validar clínicamente las mediciones.", "ok");
    card("Edad cronológica",ageLabel(chronologicalDays));

    if(gw!==null && gw<37){
      const gestDays=gw*7+(gd||0), prematurityDays=280-gestDays;
      const pmaDays=gestDays+chronologicalDays;
      const correctedDays=chronologicalDays-prematurityDays;
      let category, correctionMonths;
      if(bw<1500 || gw<32){category="RN muy bajo peso";correctionMonths=24;}
      else if(gw>=32 && gw<34 && bw>1500){category="Prematuro moderado";correctionMonths=12;}
      else if(gw>=34 && gw<37 && bw>=1500){category="Prematuro tardío";correctionMonths=6;}
      else {category="Categoría no resuelta";correctionMonths=0;}
      card("Edad postmenstrual",ageLabel(pmaDays));
      card("Edad corregida",correctedDays>=0?ageLabel(correctedDays):"Aún no alcanza FPP");
      addMessage(`Antecedente: ${category}. Según la tabla MINSAL 2021, el período de corrección aplicable es hasta ${correctionMonths} meses de edad corregida.`, "ok");
      if(pmaDays<280) addMessage("Menor de 40 semanas postmenstruales: corresponde revisar la curva intrauterina nacional Alarcón–Pittaluga. Esta versión aún no la calcula.", "error");
      if(correctedDays<0) addMessage("La edad postmenstrual aún es menor de 40 semanas; no se aplican aquí los indicadores OMS de edad corregida.", "error");
      const estimatedDueDate = new Date(dob.getFullYear(),dob.getMonth(),dob.getDate()+prematurityDays);
      const correctionEndDate = addCalendarMonths(estimatedDueDate, correctionMonths);
      if(correctionMonths>0 && evalDate<=correctionEndDate) addMessage("La edad corregida se encuentra dentro del período MINSAL indicado para esta categoría.", "ok");
      if(correctionMonths>0 && evalDate>correctionEndDate) addMessage("Se superó el período MINSAL de corrección para esta categoría: la evaluación debe considerar edad cronológica.", "ok");
    } else {
      card("Edad postmenstrual","No aplica");
      card("Edad corregida","No aplica");
    }
    if(weight!==null && height!==null && position){
      const expected = position==="recumbent" ? "longitud acostado/a" : "talla de pie";
      addMessage(`Medición registrada como ${expected}. La coherencia entre posición y edad/estatura se verificará en la siguiente etapa.`, "ok");
    }
    results.classList.remove("hidden");
    results.scrollIntoView({behavior:"smooth",block:"start"});
  });

  $("clearBtn").addEventListener("click",()=>{form.reset();$("gaDays").value="0";clearOutput();$("dob").value="";$("evalDate").value="";});
  window.addEventListener("pagehide",()=>{form.reset();});
  if("serviceWorker" in navigator && location.protocol!=="file:"){window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));}
  window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();deferredInstall=e;$("installBtn").classList.remove("hidden");});
  $("installBtn").addEventListener("click",async()=>{if(!deferredInstall)return;deferredInstall.prompt();await deferredInstall.userChoice;deferredInstall=null;$("installBtn").classList.add("hidden");});
})();