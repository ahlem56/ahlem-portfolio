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
 const out=path.join(process.cwd(),'artifacts/smartcruit');fs.mkdirSync(out,{recursive:true});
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
 const hover=async(x,y)=>{await send('Input.dispatchMouseEvent',{type:'mouseMoved',x,y});await wait(1200);};
 const mouseClick=async selector=>{const r=await evaluate(`(()=>{const r=document.querySelector(${JSON.stringify(selector)}).getBoundingClientRect();return{x:r.x+r.width/2,y:r.y+r.height/2}})()`);await send('Input.dispatchMouseEvent',{type:'mouseMoved',...r});await send('Input.dispatchMouseEvent',{type:'mousePressed',...r,button:'left',clickCount:1});await send('Input.dispatchMouseEvent',{type:'mouseReleased',...r,button:'left',clickCount:1});await wait(800);};
 const previews=()=>evaluate("[...document.querySelectorAll('[data-project-preview]')].map(p=>({id:p.dataset.projectPreview,filter:getComputedStyle(p.querySelector('img')).filter,opacity:getComputedStyle(p.querySelector('img')).opacity}))");
 const show=async id=>{await hover(2,2);await evaluate(`(()=>{const r=document.querySelector('[data-project-preview="${id}"]').getBoundingClientRect();window.scrollTo({top:scrollY+r.left-120,behavior:'instant'})})()`);await wait(1300);};
 await load(1440,1000);await hover(2,2);
 check('Project order is PwC then SmartCruit then unchanged third template',await evaluate("[...document.querySelectorAll('[data-project-preview]')].map(e=>e.dataset.projectPreview).join(',')==='pwc-audit-assistant,smartcruit,3'"));
 check('All homepage covers start monochrome',(await previews()).every(p=>p.filter==='grayscale(1)'));
 await show('pwc-audit-assistant');
 let point=await evaluate("(()=>{const r=document.querySelector('[data-project-preview=pwc-audit-assistant]').getBoundingClientRect();return{x:r.x+r.width/2,y:r.y+r.height/2}})()");await hover(point.x,point.y);let state=await previews();
 check('PwC hover independently restores full color',state[0].filter==='grayscale(0)'&&state[1].filter==='grayscale(1)',state);await capture('pwc-hover');
 await hover(2,2);check('PwC returns to grayscale on pointer exit',(await previews())[0].filter==='grayscale(1)');await capture('pwc-monochrome');
 await show('smartcruit');point=await evaluate("(()=>{const r=document.querySelector('[data-project-preview=smartcruit]').getBoundingClientRect();return{x:r.x+r.width/2,y:r.y+r.height/2}})()");await hover(point.x,point.y);state=await previews();
 check('SmartCruit hover independently restores blue cover',state[1].filter==='grayscale(0)'&&state[0].filter==='grayscale(1)',state);await capture('smartcruit-hover');
 await mouseClick('[data-project-preview=smartcruit] button');
 check('SmartCruit opens once with full-color sanitized cover',await evaluate("document.querySelector('[data-case-study=smartcruit-intelligent-recruitment]')!==null&&getComputedStyle(document.querySelector('[data-case-study] img')).filter==='none'&&document.querySelector('[data-case-study] img').src.includes('smartcruit')"));await capture('desktop-case-study');
 check('Identity and internship dates match the report',await evaluate("['MEDIANET','2025','June 16','August 15','Functional internship application'].every(v=>document.querySelector('[data-case-study]').textContent.includes(v))"));
 await scrollTo('[data-project-gallery]');
 const ids=['login','jobs','matching','candidates','employer','chat','admin'];const order=[];
 for(let i=0;i<7;i++){await click(`[aria-label^="Screenshot ${i+1}:"]`);await wait(350);order.push(await evaluate("document.querySelector('[data-gallery-slide]').dataset.gallerySlide"));if(i===2)await capture('ai-matching-interface');}
 check('Seven sanitized screenshots in exact order',JSON.stringify(order)===JSON.stringify(ids),order);
 check('Demo branding and score qualifications are explicit',await evaluate("document.querySelector('[data-case-study]').textContent.includes('not actual users, endorsements')&&document.querySelector('[data-case-study]').textContent.includes('not model accuracy')"));
 await click('[aria-label="Enlarge screenshot"]');check('Native full-color gallery viewer available',await evaluate("document.querySelectorAll('[role=dialog][data-state=open]').length===2&&[...document.querySelectorAll('[role=dialog]')].at(-1).querySelector('img').src.endsWith('/projects/smartcruit/admin.webp')"));await escape();
 await scrollTo('[data-project-perspectives]');
 const roleTitles=['Discover your potential.','Find the right talent.','Oversee the ecosystem.'];
 for(let i=0;i<3;i++){await evaluate(`document.querySelectorAll('[data-project-perspectives] button')[${i}].click()`);await wait(600);check(`Perspective ${i+1} renders its responsibilities`,await evaluate(`document.querySelector('[data-project-perspectives] [aria-live]').textContent.includes(${JSON.stringify(roleTitles[i])})`));}
 await capture('administrator-perspective');
 await scrollTo('[data-project-architecture]');await evaluate("document.querySelector('[data-flow-node=intelligence]').focus()");await wait(600);
 check('SmartCruit architecture uses its own technologies and relationships',await evaluate("document.querySelectorAll('[data-project-architecture] svg g[data-connected]').length===5&&document.querySelector('[data-project-architecture] [aria-live]').textContent.includes('Python module')&&document.querySelector('[data-project-architecture]').textContent.includes('Angular')&&document.querySelector('[data-project-architecture]').textContent.includes('MySQL')"));await capture('smartcruit-system');
 await scrollTo('[data-project-matching]');
 check('Dedicated matching diagram has seven stages and seven functional relationships',await evaluate("document.querySelectorAll('[data-matching-stage]').length===7&&document.querySelectorAll('[data-project-matching] svg g[data-connected]').length===7&&!document.querySelector('[data-project-agents]')&&!document.querySelector('[data-project-rag]')"));
 await evaluate("document.querySelector('[data-matching-stage=score]').focus()");await wait(600);
 check('Matching explanation avoids invented model parameters',await evaluate("document.querySelector('[data-project-matching] [aria-live]').textContent.includes('does not document the feature vector')&&document.querySelector('[data-project-matching]').textContent.includes('not the trained model')"));await capture('smartcruit-matching');
 const flow=await evaluate("(()=>{const p=document.querySelector('[data-project-matching] svg g path:nth-child(2)');return{state:getComputedStyle(p).animationPlayState,offset:getComputedStyle(p).strokeDashoffset}})()");await wait(600);
 check('Matching information flow animates while visible',flow.state==='running'&&await evaluate("getComputedStyle(document.querySelector('[data-project-matching] svg g path:nth-child(2)')).strokeDashoffset")!==flow.offset);
 await evaluate("document.querySelector('[data-skill-demo]').open=true");await scrollTo('[data-skill-demo]');
 await evaluate("[...document.querySelectorAll('[data-skill-demo] button')].find(b=>b.textContent==='Power BI').click()");await wait(300);
 check('Synthetic skill comparison updates without fabricating scores',await evaluate("document.querySelector('[data-skill-demo] [aria-live]').textContent.includes('No gaps')&&!document.querySelector('[data-skill-demo]').textContent.includes('%')&&document.querySelector('[data-skill-demo]').textContent.includes('synthetic data')"));await capture('skill-demo');
 await scrollTo('#project-validation');
 check('Results show engineering scope rather than accuracy statistics',await evaluate("(()=>{const d=document.querySelector('#project-validation dl');return d.querySelectorAll('dd').length===3&&[...d.querySelectorAll('dd')].map(e=>e.textContent).join(',')==='3,3,Real-time'&&document.querySelector('#project-validation').textContent.includes('not a verified timing result')})()"));await capture('engineering-scope');
 await mouseClick('[role=dialog] [data-slot=dialog-close]');await hover(2,2);
 check('Mouse close restores monochrome preview state',(await previews()).every(p=>p.filter==='grayscale(1)'));
 await show('smartcruit');await send('Input.dispatchMouseEvent',{type:'mouseMoved',x:2,y:2});await evaluate("document.activeElement.blur()");await send('Input.dispatchKeyEvent',{type:'keyDown',key:'Tab',code:'Tab'});await send('Input.dispatchKeyEvent',{type:'keyUp',key:'Tab',code:'Tab'});
 // Focus via keyboard modality, then focus the intended card without moving the page.
 await evaluate("document.querySelector('[data-project-preview=smartcruit] button').focus({preventScroll:true})");await wait(1200);
 check('Keyboard focus reveals the cover colors',(await previews())[1].filter==='grayscale(0)');
 await evaluate("document.activeElement.blur()");await hover(2,2);
 await show('pwc-audit-assistant');await mouseClick('[data-project-preview=pwc-audit-assistant] button');
 check('PwC details keep approved content and full-color images',await evaluate("document.querySelector('[data-case-study]').textContent.includes('Intelligence with accountability.')&&document.querySelector('[data-case-study]').textContent.includes('19 / 19')&&getComputedStyle(document.querySelector('[data-case-study] img')).filter==='none'&&!document.querySelector('[data-project-perspectives]')"));await capture('pwc-preserved');await escape();
 for(const [width,height,reduced]of [[768,1024,false],[390,844,false],[390,844,true]]){
  await load(width,height,reduced);await evaluate("document.querySelector('[data-project-preview=smartcruit]').scrollIntoView({behavior:'instant',block:'center'})");await wait(900);
  if(width===390&&!reduced){await send('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:1});const p=await evaluate("(()=>{const r=document.querySelector('[data-project-preview=smartcruit] button').getBoundingClientRect();return{x:r.x+r.width/2,y:r.y+r.height/2}})()");await send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[p]});await send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await wait(900);check('One touch opens the full-color case study',await evaluate("!!document.querySelector('[data-case-study=smartcruit-intelligent-recruitment]')&&getComputedStyle(document.querySelector('[data-case-study] img')).filter==='none'"));await send('Emulation.setTouchEmulationEnabled',{enabled:false});}
  else await mouseClick('[data-project-preview=smartcruit] button');
  const layout=await evaluate("(()=>{const d=document.querySelector('[role=dialog]'),s=d.querySelector('[data-lenis-prevent]');return{width:innerWidth,overflow:document.documentElement.scrollWidth>innerWidth,internal:s.scrollWidth>s.clientWidth+1,box:d.getBoundingClientRect().width}})()");layouts.push({reduced,...layout});check(`${width} ${reduced?'reduced-motion':'responsive'} layout`,!layout.overflow&&!layout.internal,layout);await capture(`${width}-${reduced?'reduced':'case'}`);
  await scrollTo('[data-project-matching]');await evaluate("document.querySelector('[data-matching-stage=analysis]').focus()");await wait(600);await capture(`${width}-${reduced?'reduced':'matching'}`);
  check(`${width} matching diagram accessible without page overflow`,await evaluate("document.documentElement.scrollWidth<=innerWidth&&document.querySelector('[data-project-matching] [aria-live]').textContent.includes('Natural language processing')"));
  if(reduced)check('Reduced-motion diagram and preview transitions disabled',await evaluate("getComputedStyle(document.querySelector('[data-project-matching] svg g path:nth-child(2)')).animationName==='none'&&getComputedStyle(document.querySelector('[data-project-preview] img')).transitionDuration==='0s'"));
  await escape();
 }
 check('No console or hydration errors',errors.length===0,errors);
 fs.writeFileSync(path.join(out,'results.json'),JSON.stringify({checks,layouts,errors},null,2));ws.close();if(checks.some(c=>!c.pass))process.exitCode=1;
})().catch(e=>{console.error(e);process.exit(1)});
