(function(){
  "use strict";
  const $=id=>document.getElementById(id), form=$("assessment"), G=window.Growth;
  let tables=null,state=null,deferredInstall=null;
  const today=()=>{const d=new Date();return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");};
  $("dob").max=today();$("evalDate").max=today();$("evalDate").value=today();
  function setStatus(id,text,cls=""){const el=$(id);el.textContent=text;el.className="status "+cls;}
  function msg(text,kind="ok"){const el=document.createElement("div");el.className="message "+kind;el.textContent=text;$("messages").append(el);}
  const tabNames=["input","results","family"];
  function openPane(name,focus=false,scroll=true){
    if(!tabNames.includes(name))name="input";
    for(const tab of tabNames){
      const active=tab===name;
      $("tab-"+tab).setAttribute("aria-selected",String(active));
      $("tab-"+tab).tabIndex=active?0:-1;
      $("pane-"+tab).classList.toggle("hidden",!active);
    }
    if(focus)$("tab-"+name).focus({preventScroll:true});
    if(scroll)$("pane-"+name).scrollIntoView({block:"start",behavior:"auto"});
  }
  for(const name of tabNames){
    const control=$("tab-"+name);
    control.addEventListener("click",()=>openPane(name));
    control.addEventListener("keydown",event=>{
      const pos=tabNames.indexOf(name);
      const next=event.key==="ArrowRight"?tabNames[(pos+1)%3]:event.key==="ArrowLeft"?tabNames[(pos+2)%3]:event.key==="Home"?"input":event.key==="End"?"family":null;
      if(next){event.preventDefault();openPane(next,true);}
    });
  }
  for(const [id,name] of [["goInput","input"],["editInput","input"],["goFamily","family"],["familyToInput","input"],["familyToResults","results"]])$(id).addEventListener("click",()=>openPane(name,true));
  function clearFormErrors(){$("formErrors").replaceChildren();$("formErrors").classList.add("hidden");}
  function showFormErrors(errors){
    const box=$("formErrors");box.replaceChildren();
    box.append(el("strong","","Revisa estos datos antes de calcular:"));
    const list=el("ul");for(const error of errors)list.append(el("li","",error));box.append(list);
    box.classList.remove("hidden");openPane("input",false,false);box.scrollIntoView({block:"center"});
  }
  function clearOutput(){
    state=null;clearFormErrors();
    for(const id of ["messages","ageResults","indicatorResults","clinicalNotes","familyItems"])$(id).replaceChildren();
    for(const id of ["familyDate","familyAge","familyCorrection","familyOverview","familyMeaning","familyCaution"])$(id).textContent="";
    for(const id of ["clinical","summary","results","familyContent"])$(id).classList.add("hidden");
    for(const id of ["resultsEmpty","familyEmpty"])$(id).classList.remove("hidden");
    $("observations").value="";$("pdfBtn").disabled=true;$("pdfStatus").textContent="";
  }
  function reset(setToday=false){form.reset();$("dob").value="";$("evalDate").value=setToday?today():"";$("gaDays").value="";refreshCondition();clearOutput();openPane("input",false,setToday);}
  const num=id=>$(id).value===""?null:Number($(id).value);
  function refreshCondition(){
    const weeks=num("gaWeeks"),days=num("gaDays"),weight=num("birthWeight");
    const c=G.birthCondition(weeks,days);
    $("conditionStatus").textContent=c.label;
    let label,detail="Referencia nacional Alarcón–Pittaluga",zone="pending";
    if(c.code==="unknown")label="Pendiente: ingresa semanas y días gestacionales";
    else if(weeks<24||weeks>42){label="No evaluable";detail="Edad gestacional fuera de las tablas nacionales (24–42 semanas completas).";}
    else if(weight===null)label="Pendiente: ingresa el peso al nacer";
    else if(!Number.isInteger(weight)||weight<100||weight>8000){label="Revisa el peso al nacer";detail="Ingresa el peso en gramos enteros, dentro del rango permitido (100–8000 g).";zone="review";}
    else{
      const birth=G.birthAdequacy(weeks,weight);
      if(birth){label=birth.label;detail="Percentil: "+birth.band+" · Alarcón–Pittaluga · "+weeks+" semanas completas";zone=birth.label.startsWith("AEG")?"within":"review";}
      else label="No evaluable con los datos ingresados";
    }
    $("birthAdequacyStatus").textContent=label;
    $("birthAdequacyDetail").textContent=detail;
    $("birthAdequacyCard").setAttribute("data-zone",zone);
    return c;
  }
  function card(label,value){const el=document.createElement("div"),l=document.createElement("small"),v=document.createElement("strong");el.className="age-card";l.textContent=label;v.textContent=value;el.append(l,v);$("ageResults").append(el);}
  function el(tag,cls,text){const e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e;}
  const fmt=(v,d=2)=>v===null||v===undefined?"—":Number(v).toLocaleString("es-CL",{minimumFractionDigits:d,maximumFractionDigits:d});
  const pct=p=>p==null?"—":p<.1?"<0,1":p>99.9?">99,9":fmt(p,1);
  function addIndicator(r){
    const block=el("article","indicator"+((r.flag||(r.reference==="AP"?(!r.available||r.zone!=="middle"):r.z===null))?" warning":""));
    block.append(el("h3","",r.short+" · "+r.label),el("p","observed","Valor utilizado: "+fmt(r.y,r.unit==="g"?0:r.unit==="cm"?1:2)+" "+r.unit));
    const metrics=el("div","metrics");
    if(r.reference==="AP"){
      for(const [label,v] of [["Tramo percentil",r.percentileLabel],["Semana de referencia",String(r.x)]]){const m=el("div","metric");m.append(el("strong","",v),el("span","",label));metrics.append(m);}
      const main=el("div","classification minsal-primary");main.append(el("span","criteria-label","MINSAL · referencia nacional"),el("strong","",r.minsal));
      block.append(metrics,main);
      if(r.reason)block.append(el("p","",r.reason));
      block.append(el("p","","Alarcón–Pittaluga · percentiles publicados; sin Z."));
      return block;
    }
    for(const [label,v] of [["Puntaje Z",fmt(r.z)],["Percentil derivado",pct(r.percentile)]]){const m=el("div","metric");m.append(el("strong","",v),el("span","",label));metrics.append(m);}
    const comparison=el("div","comparison");
    const main=el("div","classification minsal-primary");main.append(el("span","criteria-label","MINSAL · criterio principal"),el("strong","",r.minsal));
    const who=el("div","classification who-secondary");who.append(el("span","criteria-label","OMS · comparación"),el("strong","",r.who));
    comparison.append(main,who);block.append(metrics,comparison);
    if(r.reason)block.append(el("p","",r.reason));
    block.append(el("p","","Referencia de cálculo: OMS 2006"));
    return block;
  }
  function readInput(){
    return {sex:$("sex").value,dob:$("dob").value,evalDate:$("evalDate").value,condition:refreshCondition().code,gw:num("gaWeeks"),gd:num("gaDays"),bw:num("birthWeight"),weight:num("weight"),height:num("height"),hc:num("hc"),position:$("position").value};
  }
  function check(i){
    const errors=[],d=G.date(i.dob),ev=G.date(i.evalDate);
    if(!["M","F"].includes(i.sex))errors.push("Selecciona el sexo de referencia.");
    if(!d||!ev)errors.push("Ingresa ambas fechas válidas.");
    else{if(+ev<+d)errors.push("La evaluación no puede ser anterior al nacimiento.");if(i.evalDate>today())errors.push("La fecha de evaluación no puede ser futura.");}
    if(i.gw===null||i.gd===null)errors.push("Ingresa semanas y días de edad gestacional para calcular la condición de nacimiento.");
    function rng(v,a,b,label,integral=false){if(v!==null&&(!Number.isFinite(v)||v<a||v>b||(integral&&!Number.isInteger(v))))errors.push(label+" fuera del rango de digitación ("+a+"–"+b+").");}
    rng(i.gw,20,45,"Semanas gestacionales",true);rng(i.gd,0,6,"Días gestacionales",true);rng(i.bw,100,8000,"Peso al nacer en gramos",true);rng(i.weight,100,60000,"Peso actual en gramos",true);rng(i.height,20,150,"Longitud/talla");rng(i.hc,10,80,"Perímetro cefálico");
    for(const field of form.querySelectorAll("input[type=number]"))if(field.validity.badInput||field.validity.stepMismatch)errors.push("Verifica el formato y la precisión de "+field.closest("label").firstChild.textContent.trim()+".");
    if(i.condition==="preterm"){
      if(i.gw===null||i.gd===null||i.bw===null)errors.push("Para prematuridad, ingresa edad gestacional completa y peso de nacimiento.");
    }
    if(i.height!==null&&!["recumbent","standing"].includes(i.position))errors.push("Selecciona la posición en que se midió la longitud/talla.");
    if(i.height===null&&i.position)errors.push("Ingresa longitud/talla o elimina la posición de medición.");
    if(i.weight===null&&i.height===null&&i.hc===null)errors.push("Ingresa al menos una medición antropométrica.");
    return {errors,d,ev};
  }
  form.addEventListener("input",()=>{refreshCondition();if(state)clearOutput();else clearFormErrors();});
  refreshCondition();
  form.addEventListener("submit",event=>{
    event.preventDefault();clearOutput();
    if(!tables){showFormErrors(["No están disponibles las tablas de referencia. Recarga con internet para completar la primera instalación."]);return;}
    const input=readInput(),{errors,d,ev}=check(input);
    if(errors.length){showFormErrors(errors);return;}
    $("results").classList.remove("hidden");$("resultsEmpty").classList.add("hidden");
    const ages=G.ageDetails(d,ev,input.condition,input.gw,input.gd,input.bw);
    card("Edad cronológica",ages.chronoLabel+" · "+ages.chrono+" días");
    card("Condición de nacimiento",G.birthCondition(input.gw,input.gd).label);
    card("Edad utilizada en curvas",ages.blocked?"No aplicable":ages.mode==="postmenstrual"?"Postmenstrual · Alarcón–Pittaluga":ages.mode==="corregida"?"Corregida · MINSAL":"Cronológica");
    if(ages.pma!==undefined){card("Edad postmenstrual",G.ageLabel(ages.pma));card("Edad corregida",ages.correctedLabel);card("Semanas de prematuridad",G.ageLabel(ages.missing));card("Categoría perinatal",ages.category);card("Fecha probable de parto",G.formatDateCL(ages.due));}
    const birth=G.birthAdequacy(input.gw,input.bw);if(birth)card("Adecuación peso al nacer",birth.label+" · "+birth.band);
    for(const n of ages.notes)msg(n);
    if(ages.blocked)msg(ages.blocked,"warn");
    const evaluation=G.evaluate(tables,input,ages),charts=[];
    const summary=$("summary");summary.textContent=(evaluation.reference==="AP"?"Crecimiento postmenstrual: ":"Calificación orientativa MINSAL: ")+evaluation.summary;summary.classList.remove("hidden");
    if(evaluation.items.length){
      $("clinical").classList.remove("hidden");
      for(const r of evaluation.items){
        const pair=el("article","result-pair");
        pair.append(addIndicator(r));
        if(r.reference==="AP"?r.available:r.z!==null){
          const wrapper=el("div","chart-card");
          wrapper.append(el("h3","","Curva de crecimiento · "+r.short));
          const canvas=GrowthCharts.draw(tables,input.sex,r);
          wrapper.append(canvas,el("p","",r.reference==="AP"?"Alarcón–Pittaluga · semana postmenstrual completa "+r.x+" · "+r.percentileLabel:"OMS 2006 · "+(input.sex==="F"?"Femenino":"Masculino")+" · edad "+ages.effective+" días ("+ages.mode+") · Z "+fmt(r.z)+(r.flag?" · medición por verificar":"")));
          pair.append(wrapper);charts.push({canvas,row:r});
        }else pair.append(el("div","chart-card chart-unavailable","Curva no disponible para esta medición. Verifica los datos ingresados."));
        $("indicatorResults").append(pair);
      }
      const ul=el("ul");for(const n of evaluation.notes)ul.append(el("li","",n));$("clinicalNotes").append(ul);
    }
    const family=G.familySummary(input,ages,evaluation);
    renderFamily(family);
    state={input,ages,evaluation,charts,family};$("pdfBtn").disabled=false;
    openPane("results",true);

  });
  function renderFamily(family){
    $("familyEmpty").classList.add("hidden");$("familyContent").classList.remove("hidden");
    $("familyDate").textContent="Control del "+family.date;
    $("familyAge").textContent=family.context;
    $("familyCorrection").textContent=family.correction;
    $("familyOverview").textContent=family.overview;
    $("familyMeaning").textContent=family.meaning;
    $("familyCaution").textContent=family.caution;
    const list=$("familyItems");list.replaceChildren();
    for(const item of family.items){
      const card=el("article","panel family-card");
      const head=el("div","family-card-head");
      head.append(el("h3","",item.title),el("strong","family-value",item.measure));
      card.append(head,el("p","family-description",item.meaning),el("p","family-finding "+item.tone,item.finding));list.append(card);
    }
  }
  $("pdfBtn").addEventListener("click",()=>{if(!state)return;try{GrowthReport.download(state,$("observations").value);$("pdfStatus").textContent="Se solicitó la descarga del informe. Comprueba la carpeta Descargas de tu dispositivo.";}catch(e){$("pdfStatus").textContent="No se pudo generar el PDF. Vuelve a intentar.";}});
  $("clearBtn").addEventListener("click",()=>reset(true));
  window.addEventListener("pagehide",()=>reset(false));
  window.addEventListener("pageshow",e=>{if(e.persisted)reset(true);});
  G.loadTables().then(t=>{tables=t;setStatus("dataStatus","Referencias disponibles","good");$("calculate").disabled=false;}).catch(()=>{setStatus("dataStatus","Referencias no disponibles · recargar con internet","bad");});
  function installed(){return matchMedia("(display-mode: standalone)").matches||navigator.standalone===true;}
  function updateInstall(){if(installed())$("installBtn").classList.add("hidden");}
  updateInstall();
  window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();deferredInstall=e;$("installHelp").classList.add("hidden");});
  window.addEventListener("appinstalled",()=>{$("installBtn").classList.add("hidden");$("installHelp").classList.add("hidden");deferredInstall=null;});
  $("installBtn").addEventListener("click",async()=>{
    if(deferredInstall){const prompt=deferredInstall;deferredInstall=null;await prompt.prompt();await prompt.userChoice;}
    else{const info=$("installHelp");info.classList.remove("hidden");info.textContent="En Android abre esta página directamente en Chrome por HTTPS, espera que aparezca 'Disponible sin conexión' y entra al menú ⋮ → Instalar aplicación. Si solo aparece 'Crear acceso directo', actualiza Chrome, recarga la página y vuelve a comprobar. El navegador decide cuándo ofrecer la instalación. Si abriste el ZIP como archivo local, debes publicarlo antes.";}
  });
  if("serviceWorker" in navigator&&window.isSecureContext){
    navigator.serviceWorker.register("./sw.js",{scope:"./"}).then(async()=>{await navigator.serviceWorker.ready;if(navigator.serviceWorker.controller)setStatus("offlineStatus","Disponible sin conexión","good");else setStatus("offlineStatus","Último paso: recargar para activar","");}).catch(()=>setStatus("offlineStatus","Offline no disponible · revisar instalación","bad"));
    navigator.serviceWorker.addEventListener("controllerchange",()=>setStatus("offlineStatus","Disponible sin conexión","good"));
  }else setStatus("offlineStatus","Offline requiere HTTPS o localhost","bad");
})();
