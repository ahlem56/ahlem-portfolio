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
 const out=path.join(process.cwd(),'artifacts/speedygo');fs.mkdirSync(out,{recursive:true});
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
 check('Projects ordered PwC, SmartCruit, SpeedyGo',await evaluate("[...document.querySelectorAll('[data-project-preview]')].map(e=>e.dataset.projectPreview).join(',')==='pwc-audit-assistant,smartcruit,speedygo'"));
 check('All covers monochrome by default',(await previews()).every(p=>p.filter==='grayscale(1)'));
 await show('speedygo');let point=await evaluate("(()=>{const r=document.querySelector('[data-project-preview=speedygo]').getBoundingClientRect();return{x:r.x+r.width/2,y:r.y+r.height/2}})()");await hover(point.x,point.y);
 check('SpeedyGo hover restores color',(await previews())[2].filter==='grayscale(0)');await capture('speedygo-hover');await hover(2,2);check('Pointer exit restores grayscale',(await previews())[2].filter==='grayscale(1)');
 await mouseClick('[data-project-preview=speedygo] button');check('SpeedyGo case study and HomePage cover',await evaluate("document.querySelector('[data-case-study=speedygo-intelligent-mobility] img').src.includes('HomePage')"));await capture('desktop-header');
 await scrollTo('[data-project-gallery]');const order=[];
 for(let i=0;i<8;i++){await click(`[aria-label^="Screenshot ${i+1}:"]`);await wait(450);order.push(await evaluate("document.querySelector('[data-gallery-slide]').dataset.gallerySlide"));}
 check('Eight interfaces in specified order',order.join(',')==='home,trip,parcel,feedback,complaints,carpool,tracking,admin',order);
 await click('[aria-label^="Screenshot 2:"]');await capture('desktop-gallery-tall');await click('[aria-label="Enlarge screenshot"]');await click('[aria-label="Zoom image"]');check('Nested viewer zoom',await evaluate("!!document.querySelector('[data-zoomed=true]')"));await escape();check('Viewer Escape retains project',await evaluate("!!document.querySelector('[data-case-study=speedygo-intelligent-mobility]')"));
 await scrollTo('[data-mobility-domains]');for(let i=0;i<4;i++){await click(`[data-mobility-domains] button:nth-child(${i+1})`);check('Domain '+(i+1)+' selection',await evaluate(`document.querySelectorAll('[data-mobility-domains] button')[${i}].getAttribute('aria-pressed')==='true'`));}await capture('desktop-domains');
 await scrollTo('[data-project-architecture]');check('Six architecture responsibilities',await evaluate("document.querySelectorAll('[data-project-architecture] [data-flow-node]').length===6"));await click('[data-flow-node=intelligence]');await capture('desktop-architecture');
 await scrollTo('[data-mobility-engineering]');for(let i=0;i<3;i++){await click(`[aria-label="AI engines"] button:nth-child(${i+1})`);check('AI engine '+(i+1),await evaluate(`document.querySelector('[data-ai-engine]').dataset.aiEngine==='${i}'`));await capture('engine-'+i);}
 await scrollTo('[data-journey]');await click('[aria-label="Journey stages"] button:nth-child(4)');
 await evaluate("[...document.querySelectorAll('[data-journey] button')].find(b=>b.textContent.includes('reach next')).click()");await wait(300);
 check('Driver advances one of nine checkpoints',await evaluate("document.querySelectorAll('[data-checkpoint]').length===9&&document.querySelectorAll('[data-checkpoint][data-reached=true]').length===2"));await capture('desktop-journey');
 check('Publication is an external LinkedIn post',await evaluate("document.querySelector('[data-mobility-engineering] a').href==='https://www.linkedin.com/feed/update/urn:li:activity:7327251133775732738/'"));
 check('Team context and honest scope',await evaluate("document.querySelector('[data-case-study]').textContent.includes('five-person')&&document.querySelector('[data-case-study]').textContent.includes('not measured model accuracy')"));
 for(const width of [768,390]){await send('Emulation.setDeviceMetricsOverride',{width,height:900,deviceScaleFactor:1,mobile:false});await wait(600);await scrollTo('[data-mobility-engineering]');await capture('engineering-'+width);check('No horizontal overflow at '+width,await evaluate("(()=>{const e=document.querySelector('[data-case-study]').parentElement;return e.scrollWidth<=e.clientWidth+1})()"));await scrollTo('[data-project-gallery]');await capture('gallery-'+width);}
 await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});await scrollTo('[data-journey]');check('Reduced motion stops route animation',await evaluate("getComputedStyle(document.querySelector('[data-journey] path')).animationName==='none'"));
 await escape();await click('[aria-label="SmartCruit"]');check('SmartCruit retains its matching workflow',await evaluate("!!document.querySelector('[data-case-study=smartcruit-intelligent-recruitment]')&&!document.querySelector('[data-mobility-engineering]')"));await escape();await open();check('PwC retains audit architecture',await evaluate("!!document.querySelector('[data-case-study=pwc-ai-audit-assistant]')||document.querySelector('[data-case-study]')?.textContent.includes('AI-Powered IT Audit Assistant')"));
 check('No browser runtime errors',errors.length===0,errors);fs.writeFileSync(path.join(out,'browser-review.json'),JSON.stringify({checks,errors},null,2));await send('Page.close');ws.close();if(checks.some(c=>!c.pass))process.exitCode=1;
})().catch(e=>{console.error(e);process.exit(1)});
