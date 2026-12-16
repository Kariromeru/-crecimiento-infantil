const fs=require("fs"), path=require("path"),vm=require("vm"),assert=require("assert").strict,crypto=require("crypto");
const root=path.join(__dirname,"..");
const source=fs.readFileSync(path.join(root,"sw.js"),"utf8");
const scope="https://kariromeru.github.io/-crecimiento-infantil/";
const handlers={},cache=new Map();
const c={addAll:async requests=>{for(const r of requests){const rel=new URL(r.url).pathname.replace("/-crecimiento-infantil/","")||"index.html";cache.set(r.url,fs.readFileSync(path.join(root,rel)));}},match:async u=>cache.get(typeof u==="string"?u:u.href||u.url)};
const context={URL,Request,caches:{open:async()=>c,keys:async()=>[],delete:async()=>true},self:{registration:{scope},location:{origin:"https://kariromeru.github.io"},skipWaiting:async()=>{},clients:{claim:async()=>{}},addEventListener:(k,f)=>handlers[k]=f},fetch:()=>{throw Error("OFFLINE");}};
vm.createContext(context);vm.runInContext(source,context);
(async()=>{let p;await handlers.install({waitUntil:x=>p=x});await p;assert.equal(cache.size,18);console.log("PASS todos los 18 recursos del SW existen y se precargan");
 const manifest=JSON.parse(fs.readFileSync(path.join(root,"manifest.webmanifest"),"utf8"));assert.equal(manifest.display,"standalone");assert.equal(manifest.start_url,"./");assert.equal(manifest.scope,"./");
 for(const icon of manifest.icons){const b=fs.readFileSync(path.join(root,icon.src));const dim=b.readUInt32BE(16)+"x"+b.readUInt32BE(20);assert.equal(dim,icon.sizes);}
 console.log("PASS manifest relativo a Pages y PNG 192/512/maskable correctos");
 for(const url of [scope,scope+"app.js",scope+"data/weianthro.txt"]){handlers.fetch({request:{url,method:"GET",mode:url===scope?"navigate":"cors"},respondWith:x=>p=x});assert((await p).length);}
 console.log("PASS simulación de respuesta sin red: página, app.js y tabla OMS");
 let responded=false;handlers.fetch({request:{url:scope+"?patient=test",method:"GET",mode:"navigate"},respondWith:()=>responded=true});assert(!responded);console.log("PASS no se cachean parámetros/query ni solicitudes externas");
 const sha={"bmianthro.txt":"21bbd4c0bf207de615a60cc171a5532c2aef1dce","hcanthro.txt":"53e2f8bf9a367976052af1fb0d84be177c80dd8a","lenanthro.txt":"e592bb0dbf4f1c25c4607a7160a33d84b0fb5308","weianthro.txt":"e2af85d4a973ca1fe4f731c401a770287c57e1db","wfhanthro.txt":"2efe8d2b0ce5ff19bec33d97d1c98e3808c03de8","wflanthro.txt":"3b5620579a42e380b73705359b97754d8fbefab6"};
 for(const [n,v] of Object.entries(sha)){const b=fs.readFileSync(path.join(root,"data",n));const h=crypto.createHash("sha1").update("blob "+b.length+"\0").update(b).digest("hex");assert.equal(h,v);}
 console.log("PASS seis tablas idénticas al repositorio oficial (hash Git)");
})().catch(e=>{console.error(e);process.exitCode=1;});
