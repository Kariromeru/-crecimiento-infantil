(function(root){
  "use strict";
  const bands=[-3,-2,-1,0,1,2,3],colors=["#8E485F","#D18991","#B89F75","#687E73","#B89F75","#D18991","#8E485F"];
  function drawNational(r){
    const cv=document.createElement("canvas");cv.width=820;cv.height=470;
    cv.setAttribute("role","img");cv.setAttribute("aria-label",r.label+", Alarcón–Pittaluga, semana "+r.x+", "+r.percentileLabel);
    const c=cv.getContext("2d"),w=cv.width,h=cv.height,left=78,right=w-62,top=30,bottom=h-65;
    c.fillStyle="#fff";c.fillRect(0,0,w,h);
    const weeks=Array.from({length:19},(_,i)=>24+i),ps=root.Growth.nationalMeta[r.key].percentiles;
    const curves=ps.map((p,j)=>weeks.map(x=>[x,root.Growth.nationalValues(r.key,x)[j]]));
    const all=curves.flat().map(v=>v[1]);all.push(r.y);
    const min=Math.min(...all),max=Math.max(...all),span=max-min||1,rough=span/5,base=10**Math.floor(Math.log10(rough)),step=[1,2,2.5,5,10].map(x=>x*base).find(x=>x>=rough)||base*10;
    const ylo=Math.max(0,Math.floor((min-span*.035)/step)*step),yhi=Math.ceil((max+span*.045)/step)*step;
    const X=x=>left+(x-24)/18*(right-left),Y=y=>bottom-(y-ylo)/(yhi-ylo)*(bottom-top);
    c.fillStyle="#f5f3f3";c.fillRect(X(40),top,right-X(40),bottom-top);
    c.font="16px system-ui";c.textBaseline="middle";
    for(let y=ylo;y<=yhi+step/20;y+=step){c.strokeStyle="#e9dfe0";c.lineWidth=1;c.beginPath();c.moveTo(left,Y(y));c.lineTo(right,Y(y));c.stroke();c.textAlign="right";c.fillStyle="#65575b";c.fillText(Number(y.toFixed(2)),left-8,Y(y));}
    for(let x=24;x<=42;x+=2){c.strokeStyle="#eee6e7";c.lineWidth=1;c.beginPath();c.moveTo(X(x),top);c.lineTo(X(x),bottom);c.stroke();c.fillStyle="#65575b";c.textAlign="center";c.fillText(x,X(x),bottom+20);}
    c.strokeStyle="#89787c";c.strokeRect(left,top,right-left,bottom-top);
    const labels=curves.map((curve,i)=>({i,y:Y(curve.at(-1)[1])})).sort((a,b)=>a.y-b.y);
    labels.forEach((l,i)=>{l.pos=Math.max(top+10,l.y,i?labels[i-1].pos+18:top+10)});
    const overflow=Math.max(0,labels.at(-1).pos-(bottom-8));labels.forEach(l=>l.pos-=overflow);
    curves.forEach((curve,i)=>{const p=ps[i],color=p===50?"#687E73":p===10||p===90?"#8E485F":"#B89076";
      c.strokeStyle=color;c.lineWidth=p===50?3:2;c.setLineDash(p===25||p===75||p===3?[7,4]:[]);
      c.beginPath();curve.forEach(([x,y],j)=>j?c.lineTo(X(x),Y(y)):c.moveTo(X(x),Y(y)));c.stroke();c.setLineDash([]);
      c.fillStyle=color;c.font="bold 15px system-ui";c.textAlign="left";const lab=labels.find(l=>l.i===i);c.beginPath();c.moveTo(right,lab.y);c.lineTo(right+4,lab.pos);c.stroke();c.fillText("P"+p,right+6,lab.pos);
    });
    const px=X(r.x),py=Y(r.y);c.strokeStyle="#fff";c.fillStyle="#362c30";c.lineWidth=4;c.beginPath();c.arc(px,py,9,0,Math.PI*2);c.fill();c.stroke();
    c.fillStyle="#65575b";c.font="16px system-ui";c.textAlign="center";c.fillText("Edad postmenstrual (semanas completas)",(left+right)/2,h-20);
    c.save();c.translate(18,(top+bottom)/2);c.rotate(-Math.PI/2);c.fillText(r.unit,0,0);c.restore();
    return cv;
  }
  function draw(t,sex,r){
    if(r.reference==="AP")return drawNational(r);
    const cv=document.createElement("canvas");cv.width=820;cv.height=470;
    cv.setAttribute("role","img");cv.setAttribute("aria-label",r.label+", OMS 2006, medición "+(r.y==null?"no disponible":r.y.toFixed(2)+" "+r.unit)+", Z "+(r.z??"no calculado"));
    const c=cv.getContext("2d"), w=cv.width,h=cv.height;
    c.fillStyle="#fff";c.fillRect(0,0,w,h);
    const bySize=r.key==="WFL"||r.key==="WFH", xlo=r.key==="WFL"?45:r.key==="WFH"?65:0,xhi=r.key==="WFL"?110:r.key==="WFH"?120:1826;
    const xvals=[];const sample=bySize?5:(xhi-xlo)/100;
    for(let x=xlo;x<xhi;x+=sample)xvals.push(bySize?Math.round(x*10)/10:Math.round(x));
    xvals.push(xhi);if(!bySize){xvals.push(730,731);xvals.sort((a,b)=>a-b);}
    const curves=bands.map(z=>xvals.map(x=>[x,root.Growth.lmsValue(root.Growth.params(t,r.key,sex,x),z)]));
    let all=curves.flat().map(v=>v[1]).filter(Number.isFinite);
    if(r.y!=null&&r.x!=null&&r.x>=xlo&&r.x<=xhi)all.push(r.y);
    const min=Math.min(...all),max=Math.max(...all),range=max-min||1;
    const rough=range/5, base=10**Math.floor(Math.log10(rough)), step=[1,2,2.5,5,10].map(x=>x*base).find(x=>x>=rough)||base*10;
    const ylo=Math.max(0,Math.floor((min-range*.03)/step)*step),yhi=Math.ceil((max+range*.04)/step)*step;
    const left=72,right=w-58,top=28,bottom=h-66;
    const X=x=>left+(x-xlo)/(xhi-xlo)*(right-left);
    const Y=y=>bottom-(y-ylo)/(yhi-ylo)*(bottom-top);
    c.font="18px system-ui";c.textAlign="right";c.textBaseline="middle";
    for(let y=ylo;y<=yhi+step/20;y+=step){c.strokeStyle="#e9dfe0";c.lineWidth=1;c.beginPath();c.moveTo(left,Y(y));c.lineTo(right,Y(y));c.stroke();c.fillStyle="#65575b";c.fillText(Number(y.toFixed(2)),left-9,Y(y));}
    const xticks=bySize?Array.from({length:Math.floor((xhi-xlo)/10)+1},(_,i)=>xlo+i*10):[0,6,12,18,24,36,48,60].map(m=>m===60?xhi:m*30.4375);
    for(const x of xticks){c.strokeStyle="#eee6e7";c.beginPath();c.moveTo(X(x),top);c.lineTo(X(x),bottom);c.stroke();c.textAlign="center";c.fillStyle="#65575b";c.fillText(bySize?x:Math.round(x/30.4375),X(x),bottom+20);}
    c.strokeStyle="#89787c";c.lineWidth=1.5;c.strokeRect(left,top,right-left,bottom-top);
    curves.forEach((curve,i)=>{c.strokeStyle=colors[i];c.lineWidth=bands[i]===0?3.6:2; c.setLineDash(Math.abs(bands[i])===3?[8,5]:[]);c.beginPath();curve.forEach(([x,y],j)=>j?c.lineTo(X(x),Y(y)):c.moveTo(X(x),Y(y)));c.stroke();c.setLineDash([]);c.font="bold 16px system-ui";c.fillStyle=colors[i];c.textAlign="left";const last=curve.at(-1);c.fillText((bands[i]>0?"+":"")+bands[i]+"Z",right+5,Y(last[1]));});
    if(r.x!=null&&r.y!=null&&r.x>=xlo&&r.x<=xhi&&r.z!==null){
      const px=X(r.x),py=Y(r.y);
      c.strokeStyle="#fff";c.fillStyle="#362c30";c.lineWidth=4;c.beginPath();c.arc(px,py,9,0,Math.PI*2);c.fill();c.stroke();
    }
    c.fillStyle="#65575b";c.font="17px system-ui";c.textAlign="center";c.fillText(bySize?"Longitud/talla (cm)":"Edad de referencia (meses aproximados)",(left+right)/2,h-20);
    c.save();c.translate(18,(top+bottom)/2);c.rotate(-Math.PI/2);c.fillText(r.unit,0,0);c.restore();
    return cv;
  }
  root.GrowthCharts={draw};
})(globalThis);
