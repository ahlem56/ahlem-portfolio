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
 const out=path.join(process.cwd(),'artifacts/pwc-refinement');fs.mkdirSync(out,{recursive:true});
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
 const readyImage=async()=>{for(let i=0;i<30;i++){if(await evaluate("[...document.querySelectorAll('[data-gallery-slide] img')].every(i=>i.complete&&i.naturalWidth>0)"))return;await wait(200);}};
 const galleryMetrics=()=>evaluate(`(()=>{const g=document.querySelector('[data-project-gallery]'),f=g.querySelector('figure'),im=f.querySelector('img'),r=im.getBoundingClientRect(),c=f.querySelector('figcaption').getBoundingClientRect(),t=g.querySelector('[data-gallery-thumbnails]'),b=t.querySelector('[aria-current=true]'),br=b.getBoundingClientRect(),tr=t.getBoundingClientRect();return{id:f.dataset.gallerySlide,layout:f.dataset.layout,image:{width:r.width,height:r.height,ratio:r.width/r.height,natural:im.naturalWidth/im.naturalHeight},caption:{x:c.x,y:c.y},imageRight:r.right,thumb:b.getAttribute('aria-label'),thumbVisible:br.left>=tr.left-1&&br.right<=tr.right+1,overflow:document.documentElement.scrollWidth>innerWidth,internalOverflow:g.scrollWidth>g.clientWidth+1}})()`);
 const revealTechnical=async name=>{await evaluate(`[...document.querySelectorAll('details')].find(d=>d.querySelector('summary')?.textContent.startsWith(${JSON.stringify(name)})).open=true`);await wait(250);};
 await load(1440,1000);await open();await scrollTo('[data-project-gallery]');await readyImage();await capture('desktop-landscape');
 const ids=['login','dashboard','missions','observations','assistant','sources','report'];
 check('Seven thumbnail images in original order',await evaluate("document.querySelectorAll('[data-gallery-thumbnails] button img').length===7"));
 const screenshots=[];
 for(let i=0;i<7;i++){
  await click(`[aria-label^="Screenshot ${i+1}:"]`);await readyImage();await wait(500);const m=await galleryMetrics();screenshots.push(m);
  check(`Screenshot ${i+1} adaptive proportions and selection`,m.id===ids[i]&&Math.abs(m.image.ratio-m.image.natural)<.01&&m.thumbVisible&&!m.overflow&&!m.internalOverflow,m);
  if([1,2,6].includes(i))await capture(`desktop-${ids[i]}`);
 }
 check('Vertical screenshots receive readable width and adjacent captions',screenshots.filter(s=>['dashboard','missions','observations','report'].includes(s.id)).every(s=>s.layout==='extended'&&s.image.width>570&&s.caption.x>=s.imageRight));
 await click('[aria-label="Next screenshot"]');await readyImage();check('Next wraps to first image',(await galleryMetrics()).id==='login');
 await click('[aria-label="Previous screenshot"]');await readyImage();check('Previous wraps to last image',(await galleryMetrics()).id==='report');
 await evaluate("document.querySelector('[aria-label=\"Next screenshot\"]').focus()");await send('Input.dispatchKeyEvent',{type:'keyDown',key:'ArrowRight',code:'ArrowRight'});await send('Input.dispatchKeyEvent',{type:'keyUp',key:'ArrowRight',code:'ArrowRight'});await wait(900);check('Keyboard arrows update gallery',(await galleryMetrics()).id==='login');
 await click('[aria-label^="Screenshot 2:"]');await readyImage();
 const position=await evaluate("document.querySelector('[data-case-study]').parentElement.scrollTop");
 await click('[aria-label="Enlarge screenshot"]');
 check('Fullscreen viewer loads native high-resolution screenshot',await evaluate("(()=>{const d=[...document.querySelectorAll('[role=dialog]')].at(-1),im=d.querySelector('img');return im.complete&&im.src.endsWith('/projects/pwc/dashboard.webp')})()"));await capture('viewer-fit-dashboard');
 await click('[aria-label="Zoom image"]');
 const viewport=await evaluate("(()=>{const v=document.querySelector('[data-zoomed=true]'),r=v.getBoundingClientRect();return{x:r.x+r.width*.65,y:r.y+200}})()");
 await send('Input.dispatchMouseEvent',{type:'mouseMoved',...viewport});await send('Input.dispatchMouseEvent',{type:'mousePressed',...viewport,button:'left',clickCount:1});await send('Input.dispatchMouseEvent',{type:'mouseMoved',x:viewport.x-180,y:viewport.y-120,button:'left',buttons:1});await send('Input.dispatchMouseEvent',{type:'mouseReleased',x:viewport.x-180,y:viewport.y-120,button:'left',clickCount:1});
 check('Zoomed screenshot supports drag-to-pan',await evaluate("(()=>{const v=document.querySelector('[data-zoomed=true]');return v.scrollLeft>100&&v.scrollTop>50})()"));await capture('viewer-zoom-pan');
 await escape();check('Viewer closes without losing image or popup position',await evaluate(`document.querySelectorAll('[role=dialog][data-state=open]').length===1&&Math.abs(document.querySelector('[data-case-study]').parentElement.scrollTop-${position})<2&&document.querySelector('[data-gallery-slide=dashboard]')!==null`));
 await scrollTo('[data-project-architecture]');await wait(700);await capture('desktop-system');
 check('System uses local logos and measured SVG connections',await evaluate("document.querySelectorAll('[data-project-architecture] img').length>=10&&document.querySelectorAll('[data-project-architecture] svg g[data-connected]').length===5"));
 await evaluate("document.querySelector('[data-flow-node=intelligence]').focus()");await wait(600);await capture('desktop-system');check('Selection retains original AI explanation',await evaluate("document.querySelector('[data-project-architecture] [aria-live]').textContent.includes('Prompt engineering, specialized model calls and deterministic rule validation')"));
 const animation=await evaluate("(()=>{const r=document.querySelector('[data-project-architecture] [data-flow-kind]'),p=r.querySelector('g path:nth-child(2)');return{running:r.dataset.running,state:getComputedStyle(p).animationPlayState,offset:getComputedStyle(p).strokeDashoffset}})()");await wait(900);
 const changed=await evaluate("getComputedStyle(document.querySelector('[data-project-architecture] g path:nth-child(2)')).strokeDashoffset");
 check('Directional SVG motion runs while visible',animation.running==='true'&&animation.state==='running'&&changed!==animation.offset,{animation,changed});
 const target=await evaluate("(()=>{const r=document.querySelector('[data-flow-node=presentation]').getBoundingClientRect();return{x:r.x+25,y:r.y+25}})()");await send('Input.dispatchMouseEvent',{type:'mouseMoved',...target});await wait(500);
 check('Hover previews independently of persistent selection',await evaluate("document.querySelector('[data-flow-node=presentation]').dataset.relationship==='preview'&&document.querySelector('[data-flow-node=intelligence]').getAttribute('aria-pressed')==='true'"));await send('Input.dispatchMouseEvent',{type:'mouseMoved',x:2,y:2});
 await revealTechnical('Multi-agent architecture');await scrollTo('[data-project-agents]');await wait(600);await capture('desktop-agents');
 check('Orchestrator connects only to four specialists',await evaluate("document.querySelectorAll('[data-project-agents] svg g[data-connected]').length===4&&document.querySelector('[data-agent-kind=governance]').closest('[data-flow-kind]')===null"));
 await evaluate("document.querySelector('[data-agent-kind=governance]').focus()");await wait(500);check('Governance distinction preserved',await evaluate("document.querySelector('[data-project-agents] [aria-live]').textContent.includes('deterministic application controls')"));
 await revealTechnical('Retrieval-Augmented');await scrollTo('[data-project-rag]');await wait(600);await capture('desktop-rag');
 check('All RAG stages and directed edges preserved',await evaluate("document.querySelectorAll('[data-project-rag] button').length===12&&document.querySelectorAll('[data-project-rag] svg g[data-connected]').length===10"));
 await evaluate("document.querySelector('[data-flow-node=generation-1]').focus()");await wait(500);check('RAG explanation preserved',await evaluate("document.querySelector('[data-project-rag] [aria-live]').textContent.includes('Searches without a mission identifier are blocked by default')"));
 await scrollTo('#project-overview');await wait(400);check('Offscreen diagrams pause continuous animation',await evaluate("[...document.querySelectorAll('[data-flow-kind]')].every(r=>r.dataset.running==='false'&&[...r.querySelectorAll('g path:nth-child(2)')].every(p=>getComputedStyle(p).animationPlayState==='paused'))"));
 await escape();
 for(const [width,height,reduced] of [[768,1024,false],[390,844,false],[390,844,true]]){
  await load(width,height,reduced);await open();await scrollTo('[data-project-gallery]');await click('[aria-label^="Screenshot 7:"]');await readyImage();await wait(500);const m=await galleryMetrics();layouts.push({width,height,reduced,...m});
  check(`${width} ${reduced?'reduced':'responsive'} thumbnail synchronization`,m.thumbVisible&&!m.overflow&&!m.internalOverflow&&m.id==='report',m);await capture(`${width}-${reduced?'reduced':'gallery'}`);
  if(width===390&&!reduced){
   await send('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:1});const point=await evaluate("(()=>{const r=document.querySelector('[data-gallery-slide] img').getBoundingClientRect();return{x:r.left+r.width*.8,y:Math.max(r.top+50,150)}})()");
   await send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[point]});await send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:point.x-100,y:point.y+3}]});await send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await wait(900);check('Mobile swipe controls selected thumbnail',(await galleryMetrics()).id==='login');await send('Emulation.setTouchEmulationEnabled',{enabled:false});
  }
  await scrollTo('[data-project-architecture]');await wait(700);check(`${width} system diagram has no clipping`,await evaluate("(()=>{const e=document.querySelector('[data-project-architecture]');return e.scrollWidth<=e.clientWidth+1})()"));await capture(`${width}-${reduced?'reduced':'system'}`);
  await revealTechnical('Multi-agent architecture');await scrollTo('[data-project-agents]');await capture(`${width}-${reduced?'reduced':'agents'}`);
  if(reduced)check('Reduced-motion diagrams remain static and readable',await evaluate("[...document.querySelectorAll('[data-flow-kind] g path:nth-child(2)')].every(p=>getComputedStyle(p).animationName==='none'&&getComputedStyle(p).display==='none')&&[...document.querySelectorAll('[data-flow-node]')].every(n=>getComputedStyle(n).animationName==='none')"));
  await escape();
 }
 check('No console or hydration errors',errors.length===0,errors);
 fs.writeFileSync(path.join(out,'results.json'),JSON.stringify({checks,layouts,screenshots,errors},null,2));ws.close();if(checks.some(c=>!c.pass))process.exitCode=1;
})().catch(e=>{console.error(e);process.exit(1)});
