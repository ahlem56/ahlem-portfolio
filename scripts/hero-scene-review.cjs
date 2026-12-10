const fs = require('fs');
const path = require('path');
const WS = require('next/dist/compiled/ws');
const delay = ms => new Promise(resolve => setTimeout(resolve, ms));

(async () => {
  const baseURL = process.argv[2] || 'http://localhost:3000';
  const tab = await (await fetch('http://127.0.0.1:9222/json/new?about:blank', { method: 'PUT' })).json();
  const ws = new WS(tab.webSocketDebuggerUrl);
  await new Promise(resolve => ws.on('open', resolve));
  let nextId = 0;
  const pending = new Map();
  const errors = [];
  ws.on('message', raw => {
    const message = JSON.parse(raw);
    if (message.id) {
      const request = pending.get(message.id);
      pending.delete(message.id);
      if (message.error) request?.reject(message.error); else request?.resolve(message.result);
    }
    if (message.method === 'Runtime.exceptionThrown') errors.push(message.params.exceptionDetails.text);
    if (message.method === 'Runtime.consoleAPICalled' && message.params.type === 'error') {
      errors.push(message.params.args.map(item => item.value || item.description).join(' '));
    }
  });
  const send = (method, params = {}) => new Promise((resolve, reject) => {
    const id = ++nextId;
    const timeout = setTimeout(() => { pending.delete(id); reject(new Error(`Timed out: ${method}`)); }, 20000);
    pending.set(id, { resolve: value => { clearTimeout(timeout); resolve(value); }, reject });
    ws.send(JSON.stringify({ id, method, params }));
  });
  const evaluate = async expression => {
    const response = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
    if (response.exceptionDetails) throw new Error(response.exceptionDetails.text);
    return response.result.value;
  };
  const out = path.join(process.cwd(), 'artifacts', 'hero-centered');
  fs.mkdirSync(out, { recursive: true });
  await send('Runtime.enable');
  await send('Page.enable');
  await send('Emulation.setFocusEmulationEnabled', { enabled: true });
  const capture = async name => {
    const screenshot = await send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(path.join(out, `${name}.png`), Buffer.from(screenshot.data, 'base64'));
  };
  const metrics = () => evaluate(`(() => {
    const box = selector => {const e=document.querySelector(selector), r=e.getBoundingClientRect(), s=getComputedStyle(e); return {top:r.top,bottom:r.bottom,width:r.width,center:r.x+r.width/2,transform:s.transform,filter:s.filter,opacity:s.opacity,zIndex:s.zIndex}};
    const title=document.querySelector('#hero-title'), range=document.createRange(); range.selectNodeContents(title); const text=range.getBoundingClientRect();
    return {scrollY,viewport:[innerWidth,innerHeight],overflow:document.documentElement.scrollWidth>innerWidth,hero:box('.hero-sticky'),portrait:box('.hero-portrait'),headline:box('.hero-wordmark'),panel:box('#about'),textBounds:{left:text.left,right:text.right},photo:document.querySelector('.hero-photo').complete,floating:document.querySelector('.cinematic-nav').dataset.floating};
  })()`);
  await send('Emulation.setDeviceMetricsOverride',{width:1440,height:900,deviceScaleFactor:1,mobile:false});
  await send('Page.navigate',{url:`${baseURL}/en`});
  await delay(350);
  const sampleEntrance = () => evaluate(`({headline:getComputedStyle(document.querySelector('#hero-title')).opacity,portrait:getComputedStyle(document.querySelector('.hero-portrait-entrance')).filter,header:getComputedStyle(document.querySelector('.cinematic-nav')).opacity})`);
  const entrance = [await sampleEntrance()];
  await delay(600);
  entrance.push(await sampleEntrance());
  await capture('1440x900-entrance');
  await delay(1500);
  entrance.push(await sampleEntrance());
  const onlyInteractions = process.argv.includes('--interactions');
  const results = onlyInteractions ? JSON.parse(fs.readFileSync(path.join(out,'scene-results.json'),'utf8')).results : [];
  if (onlyInteractions) {
    await send('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:false});
    await send('Page.navigate',{url:`${baseURL}/en`});
    await delay(3000);
  }
  for (const [width, height] of (onlyInteractions ? [] : [[1920,1080],[1440,900],[1366,768],[1280,720],[768,1024],[390,844]])) {
    await send('Emulation.setDeviceMetricsOverride', {width,height,deviceScaleFactor:1,mobile:false});
    await send('Page.navigate', {url:`${baseURL}/en`});
    await delay(3000);
    await evaluate('document.fonts.ready');
    const initial = await metrics();
    await capture(`${width}x${height}-initial`);
    const stages = [];
    for (const progress of [0.25,0.5,0.75,1,0.75,0.5,0.25,0]) {
      await evaluate(`window.scrollTo({top:${height*progress},behavior:'instant'})`);
      await delay(300);
      const state = {progress,...await metrics()};
      stages.push(state);
      if ((width === 1440 || width === 390) && stages.length <= 4) await capture(`${width}x${height}-scroll-${progress*100}`);
    }
    results.push({initial,stages});
    console.log(JSON.stringify({viewport:[width,height],initial,forward:stages.slice(0,4).map(s=>({progress:s.progress,panelTop:s.panel.top,portraitCenter:s.portrait.center,heroTop:s.hero.top,filter:s.headline.filter,scale:s.portrait.transform})),reverse:stages.at(-1)}));
  }

  await evaluate(`window.scrollTo({top:innerHeight*1.25,behavior:'instant'})`);
  await delay(400);
  const handoff = await evaluate(`(() => {const scene=document.querySelector('.hero-scroll-scene'), r=scene.getBoundingClientRect(), next=scene.nextElementSibling.getBoundingClientRect(); return {heroReleased:document.querySelector('.hero-sticky').getBoundingClientRect().top<0,gap:next.top-r.bottom,coveredControlsInert:document.querySelector('.cinematic-hero').inert}})()`);
  await evaluate(`document.querySelector('.nav-identity').click()`);
  await delay(1600);
  const homeNavigation = await evaluate(`scrollY<2 && document.activeElement.id==='home'`);
  await send('Input.dispatchMouseEvent',{type:'mouseWheel',x:195,y:400,deltaX:0,deltaY:180});
  await delay(1500);
  const wheelForward = await evaluate(`scrollY>100 && Math.abs(document.querySelector('.hero-sticky').getBoundingClientRect().top)<1`);
  await send('Input.dispatchMouseEvent',{type:'mouseWheel',x:195,y:400,deltaX:0,deltaY:-180});
  await delay(1500);
  const wheelReverse = await evaluate(`scrollY<3`);
  await evaluate(`document.querySelector('.hero-skip').focus()`);
  const skipVisibleOnFocus = await evaluate(`getComputedStyle(document.querySelector('.hero-skip')).clipPath==='none'`);
  await evaluate(`document.querySelector('.nav-menu-toggle').click()`);
  await delay(300);
  const menuOpen = await evaluate(`document.querySelector('.nav-menu-toggle').getAttribute('aria-expanded')==='true' && document.querySelector('main').inert`);
  await send('Input.dispatchKeyEvent',{type:'keyDown',key:'Escape',code:'Escape'});
  await send('Input.dispatchKeyEvent',{type:'keyUp',key:'Escape',code:'Escape'});
  await delay(300);
  const menuClosed = await evaluate(`document.querySelector('.nav-menu-toggle').getAttribute('aria-expanded')==='false' && !document.querySelector('main').inert && document.activeElement.classList.contains('nav-menu-toggle')`);
  const downloads = path.join(out,'downloads');
  fs.mkdirSync(downloads,{recursive:true});
  const download = path.join(downloads,'CV_Ahlem_Bouchahoua_EN.pdf');
  if(fs.existsSync(download))fs.unlinkSync(download);
  await send('Browser.setDownloadBehavior',{behavior:'allow',downloadPath:downloads});
  await evaluate(`document.querySelector('.hero-cv').click()`);
  for(let attempt=0; attempt<50 && !fs.existsSync(download); attempt++) await delay(100);
  const cvDownload = fs.existsSync(download) && fs.readFileSync(download).subarray(0,5).toString()==='%PDF-';
  if(fs.existsSync(download))fs.unlinkSync(download);
  await evaluate(`document.querySelector('.hero-work').click()`);
  await delay(1700);
  const workNavigation = await evaluate(`location.hash==='#projects' && document.activeElement.id==='projects' && scrollY>innerHeight`);
  await evaluate(`document.querySelector('.nav-identity').click()`);
  await delay(1600);
  // Check actual timing and blur resolve before testing the reduced alternative.
  const entranceSettled = await evaluate(`({opacity:getComputedStyle(document.querySelector('#hero-title')).opacity,portraitFilter:getComputedStyle(document.querySelector('.hero-portrait-entrance')).filter,preloaderPresent:!!document.querySelector('.portfolio-preloader')})`);
  await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
  await send('Page.navigate',{url:`${baseURL}/en`});
  await delay(1500);
  await evaluate(`window.scrollTo({top:innerHeight*.5,behavior:'instant'})`);
  await delay(300);
  const reduced = await evaluate(`({sticky:getComputedStyle(document.querySelector('.hero-sticky')).position,headlineFilter:getComputedStyle(document.querySelector('.hero-wordmark')).filter,portraitFilter:getComputedStyle(document.querySelector('.hero-portrait')).filter,portraitTransform:getComputedStyle(document.querySelector('.hero-portrait')).transform,heroTop:document.querySelector('.hero-sticky').getBoundingClientRect().top})`);
  await capture('390x844-reduced-motion');
  await evaluate(`document.querySelector('.nav-menu-toggle').click()`);
  await delay(100);
  await evaluate(`document.querySelector('.cinematic-menu a[href="#about"]').click()`);
  await delay(300);
  const reducedMenuNavigation = await evaluate(`document.activeElement.id==='about' && !document.querySelector('main').inert`);
  const checks = {
    entranceSettled:entrance.at(-1).headline==='1' && entrance.at(-1).header==='1' && entrance.at(-1).portrait==='blur(0px)',
    centered:results.every(r=>[r.initial,...r.stages].every(s=>Math.abs(s.portrait.center-s.viewport[0]/2)<1)),
    noOverflow:results.every(r=>[r.initial,...r.stages].every(s=>!s.overflow)),
    headlineFits:results.every(r=>r.initial.textBounds.left>=0 && r.initial.textBounds.right<=r.initial.viewport[0]),
    pinned:results.every(r=>r.stages.slice(0,4).every(s=>Math.abs(s.hero.top)<1)),
    panelTracksScroll:results.every(r=>r.stages.every(s=>Math.abs(s.panel.top-s.viewport[1]*(1-s.progress))<2)),
    reverseRestored:results.every(r=>{const s=r.stages.at(-1);return s.headline.filter==='blur(0px)' && s.portrait.transform==='none' && s.portrait.opacity==='1'}),
    homeNavigation,wheelForward,wheelReverse,skipVisibleOnFocus,menuOpen,menuClosed,cvDownload,workNavigation,reducedMenuNavigation,
    handoff:handoff.heroReleased && Math.abs(handoff.gap)<1 && handoff.coveredControlsInert,
    reducedMotion:reduced.sticky==='relative' && reduced.headlineFilter==='none' && reduced.portraitTransform==='none' && reduced.heroTop<0,
    noBrowserErrors:errors.length===0,
  };
  fs.writeFileSync(path.join(out,'scene-results.json'), JSON.stringify({results,entrance,handoff,entranceSettled,reduced,checks,errors},null,2));
  console.log(JSON.stringify({checks,errors}));
  await send('Emulation.setEmulatedMedia',{features:[]});
  ws.close();
  if(Object.values(checks).some(value=>!value))process.exitCode=1;
})().catch(error => {console.error(error); process.exitCode=1;});
