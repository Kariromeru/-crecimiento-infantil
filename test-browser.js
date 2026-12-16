const { chromium }=require("playwright"), {spawn}=require("child_process"),fs=require("fs"),path=require("path"),assert=require("assert").strict;
const server=spawn("python",["-m","http.server","8123","--bind","127.0.0.1"],{cwd:__dirname,stdio:"ignore"});
(async()=>{let browser;try{
  await new Promise(r=>setTimeout(r,600));
  browser=await chromium.launch({headless:true,...(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{}),args:["--no-sandbox"]});
  const ctx=await browser.newContext({viewport:{width:1024,height:768},isMobile:true,deviceScaleFactor:2,acceptDownloads:true});
  const page=await ctx.newPage(),errors=[],requests=[];page.on("pageerror",e=>errors.push(e.message));page.on("request",r=>requests.push(r.url()));
  await page.goto("http://127.0.0.1:8123/");await page.waitForFunction(()=>document.querySelector("#dataStatus").textContent==="Referencias disponibles");
  await page.waitForFunction(()=>navigator.serviceWorker.controller,{},{timeout:15000});
  const cdp=await ctx.newCDPSession(page);const manifest=await cdp.send("Page.getAppManifest");console.log("Manifest errors:",manifest.errors);
  assert(!manifest.errors?.length);try{const install=await cdp.send("Page.getInstallabilityErrors");console.log("Installability:",JSON.stringify(install));assert.equal(install.installabilityErrors.length,0);}catch(e){if(e.message.includes("wasn't found"))console.log("Installability CDP not available");else throw e;}
  console.log("PASS manifest, tablas y Service Worker controlan página");
  async function fixture(){await page.selectOption("#sex","F");await page.fill("#dob","2025-12-01");await page.fill("#evalDate","2026-12-01");await page.fill("#gaWeeks","39");await page.fill("#gaDays","0");await page.fill("#weight","9200");await page.fill("#height","75.1");await page.fill("#hc","45.1");await page.selectOption("#position","recumbent");await page.click("#calculate");await page.waitForSelector(".indicator");assert.equal(await page.locator(".indicator").count(),5);assert.equal(await page.locator("canvas").count(),5);assert(await page.locator("#pane-input").isHidden());assert(await page.locator("#pane-results").isVisible());assert.equal(await page.locator(".result-pair canvas").count(),5);}
  await fixture();console.log("PASS formulario y 5 resultados + 5 gráficas");
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth)); console.log("PASS ancho tablet sin desbordamiento");
  await page.screenshot({path:"/tmp/crecimiento-tablet.png",fullPage:true});
  const dl=page.waitForEvent("download");await page.click("#pdfBtn");const download=await dl;await download.saveAs("/tmp/crecimiento-prueba.pdf");assert(fs.readFileSync("/tmp/crecimiento-prueba.pdf").subarray(0,8).toString()==="%PDF-1.4");console.log("PASS descarga real PDF");
  await page.click("#goFamily");assert(await page.locator("#pane-family").isVisible());assert.equal(await page.locator(".family-card").count(),5);await page.click("#familyToResults");assert(await page.locator("#pane-results").isVisible());await page.click("#editInput");await page.click("#clearBtn");assert.equal(await page.inputValue("#weight"),"");assert(await page.locator("#results").isHidden());console.log("PASS limpieza");
  async function pretermFixture(){
    await page.selectOption("#sex","M");await page.fill("#dob","2026-01-01");await page.fill("#evalDate","2026-01-15");await page.fill("#gaWeeks","30");await page.fill("#gaDays","0");await page.fill("#birthWeight","1250");assert((await page.locator("#birthAdequacyStatus").innerText()).startsWith("PEG"));assert((await page.locator("#conditionStatus").innerText()).includes("Prematuro"));await page.fill("#weight","1750");await page.fill("#height","42.7");await page.fill("#hc","31");await page.selectOption("#position","recumbent");await page.click("#calculate");
    assert.equal(await page.locator(".indicator").count(),3);assert.equal(await page.locator(".result-pair canvas").count(),3);
    assert((await page.locator("#indicatorResults").innerText()).includes("P10–P25"));assert((await page.locator("#ageResults").innerText()).includes("PEG"));
  }
  await pretermFixture();console.log("PASS navegador: curvas nacionales con tres gráficos y clasificación al nacer");
  await page.screenshot({path:"/tmp/crecimiento-ap-tablet.png",fullPage:true});
  await page.click("#goFamily");assert.equal(await page.locator(".family-card").count(),3);await page.click("#familyToResults");
  const apdl=page.waitForEvent("download");await page.click("#pdfBtn");await (await apdl).saveAs("/tmp/crecimiento-ap-browser.pdf");assert(fs.readFileSync("/tmp/crecimiento-ap-browser.pdf").subarray(0,8).toString()==="%PDF-1.4");console.log("PASS descarga real PDF nacional y resumen familia");
  await page.setViewportSize({width:768,height:1024});assert(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth));console.log("PASS tablet vertical sin desbordamiento");
  await page.click("#editInput");await page.click("#clearBtn");
  await ctx.setOffline(true);await page.reload();await page.waitForFunction(()=>document.querySelector("#dataStatus").textContent==="Referencias disponibles");await fixture();console.log("PASS carga, cálculo OMS y gráficas sin conexión");await page.click("#editInput");await page.click("#clearBtn");await pretermFixture();console.log("PASS cálculo nacional y gráficas sin conexión");
  assert(!errors.length,errors.join(";"));assert(requests.every(url=>url.startsWith("http://127.0.0.1:8123/")||url.startsWith("blob:")));console.log("PASS sin solicitudes externas / errores JavaScript");
}catch(e){console.error(e);process.exitCode=1;}finally{await browser?.close();server.kill();}})();
