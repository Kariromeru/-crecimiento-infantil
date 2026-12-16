/* Generador PDF local y autónomo, sin servicios ni librerías externas. */
(function(root){
  "use strict";
  const te=new TextEncoder(), rgb={berry:"0.557 0.282 0.373",ink:"0.19 0.15 0.16",muted:"0.40 0.35 0.36",sage:"0.408 0.494 0.451",pale:"0.957 0.914 0.91"};
  const W=595.28,H=841.89;
  function ascii(s){
    return String(s??"").replace(/[≤≥−–—→•²…]/g,ch=>({"≤":"<=","≥":">=","−":"-","–":"-","—":"-","→":">","•":"-","²":"2","…":"..."}[ch])).replace(/[^\x20-\x7e\xa0-\xff\n]/g,"?");
  }
  function esc(s){return ascii(s).replace(/[()\\\x80-\xff]/g,c=>c.charCodeAt(0)>127?"\\"+c.charCodeAt(0).toString(8):"\\"+c).replace(/\n/g," ");}
  function wrap(s,n=90){const out=[];for(const p of ascii(s).split(/\r?\n/)){let line="";for(const word of p.split(/\s+/)){if(word.length>n){if(line){out.push(line);line="";}for(let i=0;i<word.length;i+=n)out.push(word.slice(i,i+n));continue;}if((line+" "+word).trim().length>n){out.push(line);line=word;}else line+=(line?" ":"")+word;}out.push(line);}return out;}
  function fmt(n,d=2){return n==null?"--":Number(n).toFixed(d).replace(".",",");}
  function percent(p){return p==null?"--":p<.1?"<0,1":p>99.9?">99,9":fmt(p,1);}
  function build(state,observations){
    const objects=[null], pages=[];const add=v=>(objects.push(v),objects.length-1);
    const catalog=add(null),pagesObj=add(null),font=add("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>"),fontBold=add("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>");
    let commands=[],images=[],y=0;
    const text=(x,yy,s,size=11,bold=false,color=rgb.ink)=>commands.push(`BT /F${bold?2:1} ${size} Tf ${color} rg 1 0 0 1 ${x.toFixed(2)} ${(H-yy).toFixed(2)} Tm (${esc(s)}) Tj ET`);
    const rect=(x,yy,w,h,color)=>commands.push(`${color} rg ${x} ${(H-yy-h).toFixed(2)} ${w} ${h} re f`);
    function finish(){
      text(40,H-27,"Crecimiento Infantil | Matrona Karina Romero",9,false,rgb.muted);
      text(W-76,H-27,"Pág. "+(pages.length+1),9,false,rgb.muted);
      const content=te.encode(commands.join("\n")+"\n"),stream=add({head:`<< /Length ${content.length} >>\nstream\n`,bytes:content,tail:"endstream"});
      let xobj=images.map((im,i)=>"/Im"+i+" "+im+" 0 R").join(" ");
      const page=add(`<< /Type /Page /Parent ${pagesObj} 0 R /MediaBox [0 0 ${W} ${H}] /Resources << /Font << /F1 ${font} 0 R /F2 ${fontBold} 0 R >> /XObject << ${xobj} >> >> /Contents ${stream} 0 R >>`);
      pages.push(page);
    }
    function page(title){
      if(commands.length)finish();commands=[];images=[];
      rect(0,0,W,74,rgb.berry);text(40,29,"Crecimiento Infantil",22,true,"1 1 1");text(40,49,"Matrona Karina Romero | Acompañando el crecimiento con ciencia y cuidado",10,false,"1 1 1");
      text(40,100,title,18,true,rgb.berry);y=122;
    }
    function line(s,bold=false,size=11,color=rgb.ink){
      for(const v of wrap(s,size===10?95:85)){if(y>H-60)page("Continuación del informe");text(40,y,v,size,bold,color);y+=size+4;}
    }
    function heading(s){if(y>H-90)page("Continuación del informe");y+=9;text(40,y,s,13,true,rgb.berry);y+=18;}
    page("Informe antropométrico");
    rect(40,y-12,W-80,31,rgb.pale);text(48,y,"Validación clínica independiente no completada. Interpretación profesional",10,true,rgb.berry);text(48,y+13,"indispensable; no utilizar para decisiones asistenciales.",10,true,rgb.berry);y+=37;
    const i=state.input,a=state.ages,e=state.evaluation;
    line("Evaluación: "+root.Growth.formatDateCL(i.evalDate)+" | Sexo de referencia: "+(i.sex==="F"?"femenino":"masculino"));
    line("Nacimiento: "+root.Growth.formatDateCL(i.dob)+" | Edad cronológica: "+a.chronoLabel+" ("+a.chrono+" días)");
    line("Edad utilizada en curvas: "+(a.blocked?"no aplicable":a.mode));
    if(a.pma!==undefined){line("Postmenstrual: "+root.Growth.ageLabel(a.pma)+" | Corregida: "+a.correctedLabel);line("Prematuridad: "+a.category+" | Fecha probable de parto: "+root.Growth.formatDateCL(a.due));line("Gestación al nacer: "+i.gw+"+"+i.gd+" semanas | Peso al nacer: "+i.bw+" g");}
    else line("Condición de nacimiento: "+root.Growth.birthCondition(i.gw,i.gd).label+" | Edad gestacional: "+(i.gw??"--")+"+"+(i.gd??"--")+" | Peso al nacer: "+(i.bw??"--")+" g");
    const birth=root.Growth.birthAdequacy(i.gw,i.bw);if(birth)line("Adecuación peso al nacer: "+birth.label+" | "+birth.band);
    heading("Mediciones");
    line("Peso "+(i.weight??"--")+" g | Longitud/talla "+(i.height??"--")+" cm | PCe "+(i.hc??"--")+" cm");
    line("Posición: "+(i.position==="recumbent"?"acostado/a":i.position==="standing"?"de pie":"no informada"));
    if(e.standardHeight?.value!=null)line("Longitud/talla estandarizada OMS: "+fmt(e.standardHeight.value,1)+" cm. "+e.standardHeight.reason);
    heading(e.reference==="AP"?"Crecimiento postmenstrual · referencia nacional":"Calificación orientativa MINSAL y comparación OMS");
    line(e.summary,true);
    for(const r of e.items){
      if(y>H-100)page("Indicadores (continuación)");
      line(r.short+" | "+r.label+" | "+fmt(r.y,r.unit==="g"?0:r.unit==="cm"?1:2)+" "+r.unit,true);
      if(r.reference==="AP"){
        line("Semana completa: "+r.x+" | Tramo percentil: "+r.percentileLabel,false,10);
        line("Alarcón-Pittaluga (MINSAL): "+r.minsal,false,10);
      }else{
        line("Z (OMS 2006): "+fmt(r.z)+" | Percentil derivado: "+percent(r.percentile),false,10);
        line("MINSAL (principal): "+r.minsal,false,10);
        line("OMS (comparación): "+r.who,false,10);
      }
      if(r.reason)line(r.reason,false,10,rgb.muted);
    }
    heading("Observaciones profesionales");
    line(observations||"Sin observaciones registradas.");
    heading("Referencias y límites");
    line("OMS 2006; tablas LMS WHO anthro. MINSAL 2021, tablas II-30 a II-35, III-10, III-12 y anexo 12. Alarcón-Pittaluga, SOCHIPE 2010, tablas 2-4.",false,10);
    for(const n of [...a.notes,...e.notes])line(n,false,10);
    line("No se almacenan datos en la aplicación. El PDF descargado queda bajo control de quien lo guarda.",false,10);
    const family=state.family||root.Growth.familySummary(i,a,e);
    page("Resumen para la familia");
    line("Control del "+family.date,true);
    line(family.context);line(family.correction);
    heading("¿Qué nos dice esta evaluación?");
    line(family.overview);
    for(const item of family.items){
      if(y>H-125)page("Resumen para la familia (continuación)");
      heading(item.title+" | "+item.measure);
      line(item.meaning,false,10,rgb.muted);line(item.finding);
    }
    heading("¿Qué significan las curvas?");
    line(family.meaning);line(family.caution,false,10,rgb.muted);
    if(state.charts.length){
      for(let j=0;j<state.charts.length;j+=2){
        page(e.reference==="AP"?"Curvas nacionales | Alarcón-Pittaluga":"Curvas de crecimiento | OMS 2006");
        for(const {canvas,row} of state.charts.slice(j,j+2)){
          text(40,y,row.label+" ("+row.short+")",13,true,rgb.berry);y+=18;
          const src=canvas.toDataURL("image/jpeg",.92).split(",")[1], bin=Uint8Array.from(atob(src),c=>c.charCodeAt(0));
          const im=add({head:`<< /Type /XObject /Subtype /Image /Width ${canvas.width} /Height ${canvas.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${bin.length} >>\nstream\n`,bytes:bin,tail:"\nendstream"});
          const idx=images.length;images.push(im);const iw=470,ih=iw*canvas.height/canvas.width;
          commands.push(`q ${iw} 0 0 ${ih} ${((W-iw)/2).toFixed(2)} ${(H-y-ih).toFixed(2)} cm /Im${idx} Do Q`);y+=ih+15;
          text(40,y,row.reference==="AP"?"Semana completa "+row.x+" | "+row.percentileLabel+" | Punto: medición actual.":"Referencia: "+i.sex+" | Edad "+a.effective+" días | Z "+fmt(row.z)+" | Punto: medición actual.",10,false,rgb.muted);y+=27;
        }
      }
    }
    if(commands.length)finish();
    objects[catalog]="<< /Type /Catalog /Pages "+pagesObj+" 0 R >>";
    objects[pagesObj]="<< /Type /Pages /Count "+pages.length+" /Kids ["+pages.map(p=>p+" 0 R").join(" ")+"] >>";
    const chunks=[],offsets=[0];let length=0;
    function put(v){const bytes=typeof v==="string"?te.encode(v):v;chunks.push(bytes);length+=bytes.length;}
    put("%PDF-1.4\n%");put(new Uint8Array([226,227,207,211,10]));
    for(let j=1;j<objects.length;j++){offsets[j]=length;put(j+" 0 obj\n");const o=objects[j];if(typeof o==="string")put(o);else{put(o.head);put(o.bytes);put(o.tail);}put("\nendobj\n");}
    const start=length;put("xref\n0 "+objects.length+"\n0000000000 65535 f \n");for(let j=1;j<objects.length;j++)put(String(offsets[j]).padStart(10,"0")+" 00000 n \n");put("trailer\n<< /Size "+objects.length+" /Root "+catalog+" 0 R >>\nstartxref\n"+start+"\n%%EOF\n");
    return new Blob(chunks,{type:"application/pdf"});
  }
  function download(state,obs){const blob=build(state,obs),url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download="crecimiento-infantil-"+state.input.evalDate+".pdf";a.click();setTimeout(()=>URL.revokeObjectURL(url),30000);}
  root.GrowthReport={build,download};
})(globalThis);
