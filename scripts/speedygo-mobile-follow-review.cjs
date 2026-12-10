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
 const out=path.join(process.cwd(),'artifacts/speedygo-refinement');fs.mkdirSync(out,{recursive:true});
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
 await load(390,900,true);await evaluate("document.querySelector('[aria-label=SpeedyGo]').click()");await wait(700);await scrollTo('[data-journey]');
 const get=()=>evaluate("(()=>{const v=document.querySelector('[data-journey] [role=region]'),car=document.querySelector('[data-vehicle]').getBoundingClientRect(),box=v.getBoundingClientRect();return {left:v.scrollLeft,width:v.clientWidth,overflow:v.scrollWidth,count:document.querySelector('[data-journey-counter]').textContent,inView:car.left>=box.left&&car.right<=box.right}})()");
 check('Readable pan-enabled mobile map',(await get()).overflow>(await get()).width);for(let i=0;i<8;i++){await evaluate("document.querySelector('[data-journey] button').click()");await wait(100);}let state=await get();check('Vehicle remains visible at destination on mobile',state.inView&&state.left>0&&state.count==='9 / 9',state);await capture('mobile-follow-completed');await click('[data-journey] button:nth-of-type(2)');state=await get();check('Reset returns viewport to departure',state.left===0&&state.count==='1 / 9'&&state.inView,state);
 await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'no-preference'}]});await wait(300);await evaluate("document.querySelector('[data-journey] button').click()");for(let poll=0;poll<60;poll++){await wait(100);if(await evaluate("document.querySelector('[data-journey]').dataset.moving==='false'"))break;}state=await get();check('Animated mobile progression retains visibility',state.inView&&state.count==='2 / 9',state);check('No horizontal page overflow',await evaluate("document.documentElement.scrollWidth<=innerWidth"));check('No runtime errors',errors.length===0,errors);fs.writeFileSync(path.join(out,'mobile-follow-review.json'),JSON.stringify({checks,errors},null,2));await send('Page.close');ws.close();if(checks.some(c=>!c.pass))process.exitCode=1;
})().catch(e=>{console.error(e);process.exit(1)});
