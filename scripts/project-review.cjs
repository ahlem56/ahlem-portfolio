const fs=require('fs'), path=require('path'), WS=require('next/dist/compiled/ws');
const wait=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const base=process.argv[2]||'http://localhost:3000';
 const tab=await(await fetch('http://127.0.0.1:9223/json/new?about:blank',{method:'PUT'})).json();
 const ws=new WS(tab.webSocketDebuggerUrl);await new Promise(r=>ws.on('open',r));
 let id=0;const pending=new Map(),errors=[],checks=[],layouts=[];
 ws.on('message',raw=>{const m=JSON.parse(raw);if(m.id){const p=pending.get(m.id);pending.delete(m.id);m.error?p?.reject(m.error):p?.resolve(m.result);}if(m.method==='Runtime.exceptionThrown')errors.push(m.params.exceptionDetails);if(m.method==='Runtime.consoleAPICalled'&&m.params.type==='error')errors.push(m.params.args.map(a=>a.value||a.description).join(' '));});
 const send=(method,params={})=>new Promise((resolve,reject)=>{const n=++id;pending.set(n,{resolve,reject});ws.send(JSON.stringify({id:n,method,params}));});
 const evaluate=async expression=>{const r=await send('Runtime.evaluate',{expression,awaitPromise:true,returnByValue:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description||r.exceptionDetails.text);return r.result.value;};
 const out=path.join(process.cwd(),'artifacts/project-01');fs.mkdirSync(out,{recursive:true});
 const capture=async name=>{const r=await send('Page.captureScreenshot',{format:'png'});fs.writeFileSync(path.join(out,name+'.png'),Buffer.from(r.data,'base64'));};
 const check=(name,pass,detail)=>{checks.push({name,pass,detail});console.log(JSON.stringify({name,pass,detail}));};
 await send('Runtime.enable');await send('Page.enable');await send('Emulation.setFocusEmulationEnabled',{enabled:true});
 async function load(width,height,reduced=false){
  await send('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:false});
  await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:reduced?'reduce':'no-preference'}]});
  await send('Page.navigate',{url:base+'/en'});await send('Page.bringToFront');await wait(3200);await evaluate('document.fonts.ready');
  await evaluate("document.querySelector('[data-slot=projects]').scrollIntoView({behavior:'instant',block:'start'})");await capture('paint');await wait(1600);
 }
 const open=async()=>{await evaluate("document.querySelector('button[aria-label=\"AI-Powered IT Audit Assistant\"]').focus({preventScroll:true});document.querySelector('button[aria-label=\"AI-Powered IT Audit Assistant\"]').click()");await wait(600);};
 const scrollTo=async selector=>{await evaluate(`document.querySelector(${JSON.stringify(selector)}).scrollIntoView({behavior:'instant',block:'start'})`);await wait(600);};
 const escape=async()=>{await send('Input.dispatchKeyEvent',{type:'keyDown',key:'Escape',code:'Escape'});await send('Input.dispatchKeyEvent',{type:'keyUp',key:'Escape',code:'Escape'});await wait(700);};
 const click=async selector=>{await evaluate(`document.querySelector(${JSON.stringify(selector)}).click()`);await wait(800);};
 await load(1440,1000);
 const scroll=await evaluate(`(()=>{const s=document.querySelector('[data-slot=projects]'),r=s.getBoundingClientRect(),t=s.querySelector('[data-featured-project]');return{top:scrollY+r.top,range:s.offsetHeight-innerHeight,left:t.getBoundingClientRect().left,cards:s.querySelectorAll('[aria-haspopup=dialog]').length}})()`);
 await capture('desktop-showcase-start');
 await evaluate(`window.scrollTo({top:${scroll.top+scroll.range*.22},behavior:'instant'})`);await wait(1100);
 const left=await evaluate("document.querySelector('[data-featured-project]').getBoundingClientRect().left");
 check('Existing horizontal scroll progresses',scroll.range>0&&left<scroll.left-100,{...scroll,leftAfter:left});
 await evaluate(`window.scrollTo({top:${scroll.top+Math.min(240,scroll.range*.08)},behavior:'instant'})`);await wait(1000);await capture('desktop-showcase-cover');
 check('Cover preserves original without destructive overlay',await evaluate(`(()=>{const e=document.querySelector('[data-featured-project] img');return e.complete&&e.naturalWidth>0&&getComputedStyle(e).objectFit==='contain'&&document.querySelectorAll('[data-featured-project] h3').length===1})()`));
 await open();await capture('desktop-case-header');
 check('Case study opens with retained dialog',await evaluate("document.querySelector('[role=dialog]')?.textContent.includes('Implemented and technically validated prototype')"));
 const pageY=await evaluate('scrollY');
 await scrollTo('[data-project-gallery]');await capture('gallery-login');
 const order=[];
 for(let i=0;i<7;i++){
  order.push(await evaluate("document.querySelector('[data-gallery-slide]').dataset.gallerySlide"));
  if(i<6)await click('[aria-label="Next screenshot"]');
 }
 check('Seven gallery entries in required order',JSON.stringify(order)===JSON.stringify(['login','dashboard','missions','observations','assistant','sources','report']),order);
 check('Authorized generated-data screenshots integrated',await evaluate("!!document.querySelector('[data-gallery-slide=report] img')&&!document.querySelector('[data-gallery-slide=report]').textContent.includes('Preview withheld')"));await capture('gallery-report');
 await click('[aria-label="Next screenshot"]');
 await evaluate("document.querySelector('[aria-label=\"Next screenshot\"]').focus()");
 await send('Input.dispatchKeyEvent',{type:'keyDown',key:'ArrowRight',code:'ArrowRight'});await send('Input.dispatchKeyEvent',{type:'keyUp',key:'ArrowRight',code:'ArrowRight'});await wait(800);
 check('Keyboard gallery navigation',await evaluate("document.querySelector('[data-gallery-slide]').dataset.gallerySlide==='dashboard'"));
 await click('[aria-label="Previous screenshot"]');await click('[aria-label="Enlarge screenshot"]');
 check('Enlargement opens a nested dialog',await evaluate("document.querySelectorAll('[role=dialog]').length===2"));await capture('enlarged-login');
 await click('[aria-label="Zoom image"]');
 check('Enlarged image can be inspected at full size',await evaluate("document.querySelector('[aria-label=\"Fit image\"]')!==null"));
 await escape();check('Escape closes enlargement while keeping case study',await evaluate("document.querySelectorAll('[role=dialog][data-state=open]').length===1&&!!document.querySelector('[data-case-study]')"));
 await scrollTo('[data-project-architecture]');
 await click('[data-project-architecture] button:nth-of-type(3)');
 check('Architecture selection describes AI layer',await evaluate("document.querySelector('[data-project-architecture] [aria-live]').textContent.includes('Prompt engineering')"));await capture('architecture');
 await evaluate("[...document.querySelectorAll('details')].find(d=>d.querySelector('summary')?.textContent.startsWith('Multi-agent architecture')).open=true");
 await scrollTo('[data-project-agents]');await evaluate("[...document.querySelectorAll('[data-project-agents] button')].at(-1).click()");await wait(200);
 check('Governance explicitly separated from autonomous LLM controls',await evaluate("document.querySelector('[data-project-agents] [aria-live]').textContent.includes('deterministic application controls')"));await capture('agents-governance');
 await evaluate("[...document.querySelectorAll('details')].find(d=>d.querySelector('summary')?.textContent.startsWith('Retrieval-Augmented')).open=true");await scrollTo('[data-project-rag]');
 await evaluate("[...document.querySelectorAll('[data-project-rag] button')].find(b=>b.textContent==='Mission & authorization checks').click()");await wait(200);
 check('RAG step explains mission checks',await evaluate("document.querySelector('[data-project-rag] [aria-live]').textContent.includes('blocked by default')"));await capture('rag');
 await scrollTo('#project-validation');await capture('validation');
 check('Verified metrics and limits present',await evaluate("['19 / 19','0.214 s','2,489','17.81','No auditor-validated'].every(v=>document.querySelector('[data-case-study]').innerText.includes(v))"));
 check('Modal scroll does not move background page',Math.abs(await evaluate('scrollY')-pageY)<2);
 await escape();check('Close restores focus to project opener',await evaluate("!document.querySelector('[role=dialog]')&&document.activeElement.getAttribute('aria-label')==='AI-Powered IT Audit Assistant'"));
 for(const [width,height,reduced]of [[768,1024,false],[390,844,false],[390,844,true]]){
  await load(width,height,reduced);await capture(`${width}-${reduced?'reduced':'showcase'}`);await open();await capture(`${width}-${reduced?'reduced':'case-header'}`);
  const layout=await evaluate(`(()=>{const d=document.querySelector('[role=dialog]'),s=d.querySelector('[data-lenis-prevent]'),r=d.getBoundingClientRect(),im=d.querySelector('img');return{width:innerWidth,height:innerHeight,reduced:matchMedia('(prefers-reduced-motion:reduce)').matches,dialog:{left:r.left,right:r.right,top:r.top,bottom:r.bottom},overflow:document.documentElement.scrollWidth>innerWidth,internalOverflow:s.scrollWidth>s.clientWidth+1,coverLoaded:im.complete&&im.naturalWidth>0}})()`);layouts.push(layout);
  check(`${width} ${reduced?'reduced-motion':'responsive'} layout`,!layout.overflow&&!layout.internalOverflow&&layout.dialog.left>=0&&layout.dialog.right<=width+1&&layout.coverLoaded,layout);
  await scrollTo('[data-project-gallery]');
  if(width===390&&!reduced){
   await send('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:1});
   const rect=await evaluate("(()=>{const r=document.querySelector('[data-gallery-slide]').getBoundingClientRect();return{x:r.left+r.width*.8,y:r.top+Math.min(70,r.height/2)}})()");
   await send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[rect]});await send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:rect.x-100,y:rect.y+3}]});await send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await wait(500);
   check('Touch swipe moves gallery',await evaluate("document.querySelector('[data-gallery-slide]').dataset.gallerySlide==='dashboard'"));await capture('mobile-gallery');await send('Emulation.setTouchEmulationEnabled',{enabled:false});
  }
  await escape();
 }
 check('No browser errors',errors.length===0,errors);
 fs.writeFileSync(path.join(out,'results.json'),JSON.stringify({checks,layouts,errors},null,2));ws.close();if(checks.some(c=>!c.pass))process.exitCode=1;
})().catch(e=>{console.error(e);process.exit(1)});
