const fs = require('fs');
const path = require('path');
const WS = require('next/dist/compiled/ws');
const delay = ms => new Promise(resolve => setTimeout(resolve, ms));
(async () => {
  const baseURL = process.argv[2] || 'http://localhost:3000';
  const tab = await (await fetch('http://127.0.0.1:9223/json/new?about:blank', {method:'PUT'})).json();
  const ws = new WS(tab.webSocketDebuggerUrl);
  await new Promise(resolve => ws.on('open',resolve));
  let nextId=0; const pending=new Map(), errors=[];
  ws.on('message',raw=>{const m=JSON.parse(raw); if(m.id){const p=pending.get(m.id);pending.delete(m.id);if(m.error)p?.reject(m.error);else p?.resolve(m.result);} if(m.method==='Runtime.exceptionThrown')errors.push(m.params.exceptionDetails);if(m.method==='Runtime.consoleAPICalled'&&m.params.type==='error')errors.push(m.params.args.map(a=>a.value||a.description).join(' '));});
  const send=(method,params={})=>new Promise((resolve,reject)=>{const id=++nextId;pending.set(id,{resolve,reject});ws.send(JSON.stringify({id,method,params}));});
  const evaluate=async expression=>{const r=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw new Error(r.exceptionDetails.text);return r.result.value;};
  const out=path.join(process.cwd(),'artifacts','stack-toolkit');fs.mkdirSync(out,{recursive:true});
  const capture=async name=>{const r=await send('Page.captureScreenshot',{format:'png'});fs.writeFileSync(path.join(out,name+'.png'),Buffer.from(r.data,'base64'));};
  await send('Runtime.enable');await send('Page.enable');await send('Emulation.setFocusEmulationEnabled',{enabled:true});
  const load=async(width,height,reduced=false)=>{
    await send('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:false});
    await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:reduced?'reduce':'no-preference'}]});
    await send('Page.navigate',{url:baseURL+'/en'});await send('Page.bringToFront');await delay(3500);await evaluate('document.fonts.ready');
    await evaluate("document.querySelector('#stack').scrollIntoView({behavior:'instant',block:'start'})");await capture('paint');await delay(1800);
  };
  const sample=()=>evaluate(`(()=>({viewport:[innerWidth,innerHeight],overflow:document.documentElement.scrollWidth>innerWidth,buttons:document.querySelectorAll('#stack button[data-technology]').length,broken:[...document.querySelectorAll('#stack img')].filter(i=>!i.complete||!i.naturalWidth).map(i=>i.src),rows:[...document.querySelectorAll('[data-toolkit-row]')].map(r=>{const t=r.querySelector('[data-direction]'),v=t.parentElement,a=t.getAnimations()[0],g=t.firstElementChild;return {id:r.dataset.toolkitRow,direction:t.dataset.direction,viewport:v.clientWidth,group:g.getBoundingClientRect().width,track:t.getBoundingClientRect().width,duration:parseFloat(getComputedStyle(t).animationDuration),time:a?.currentTime,state:a?.playState,x:new DOMMatrixReadOnly(getComputedStyle(t).transform).m41,canonical:r.querySelectorAll('[data-canonical] button').length,top:r.getBoundingClientRect().top,bottom:r.getBoundingClientRect().bottom,inspection:v.dataset.inspecting}})}))()`);
  const results={layouts:[],checks:[],errors};
  const check=(name,pass,detail)=>{results.checks.push({name,pass,detail});console.log(JSON.stringify({name,pass,detail}));};
  for(const [width,height]of [[1440,1100],[768,1024],[390,844]]){
    await load(width,height);const s=await sample();results.layouts.push(s);await capture(width+'-layout');console.log(JSON.stringify(s));
    check(width+' layout',!s.overflow&&s.buttons===59&&s.rows.length===5&&s.broken.length===0&&s.rows.every(r=>r.group>=r.viewport),s.rows.map(r=>r.canonical));
  }
  if(process.argv.includes('--quick')){fs.writeFileSync(path.join(out,'quick-results.json'),JSON.stringify(results,null,2));ws.close();return;}
  await load(1440,1200);
  const initial=await sample();await delay(1000);const moved=await sample();
  check('Alternating constant velocity',moved.rows.every((r,i)=>Math.abs(Math.abs(r.x-initial.rows[i].x)-[32,35,30,33,31][i])<4&&(r.direction==='left'?r.x<initial.rows[i].x:r.x>initial.rows[i].x)),{initial:initial.rows,moved:moved.rows});
  const hover=await evaluate(`(()=>{const r=document.querySelector('[data-toolkit-row="ai"]'),v=r.querySelector('[data-direction]').parentElement,b=v.getBoundingClientRect();const c=[...r.querySelectorAll('[data-technology]')].find(c=>{const q=c.getBoundingClientRect();return q.left>b.left+30&&q.right<b.right-30});const q=c.getBoundingClientRect();return {x:q.x+q.width/2,y:q.y+q.height/2}})()`);
  await send('Input.dispatchMouseEvent',{type:'mouseMoved',...hover});await delay(350);const paused=await sample();await delay(450);const still=await sample();
  check('Hover pauses one row; portal tooltip visible',Math.abs(paused.rows[0].x-still.rows[0].x)<.1&&still.rows[0].state==='paused'&&await evaluate("!!document.body.querySelector(':scope > [role=tooltip]')"));await capture('hover-tooltip');
  await send('Input.dispatchMouseEvent',{type:'mouseMoved',x:10,y:10});await delay(400);const resumed=await sample();
  check('Hover resumes from current phase',resumed.rows[0].state==='running'&&Math.abs(resumed.rows[0].x-still.rows[0].x)<20);
  await evaluate("document.querySelector('#stack button[data-technology=prompt-engineering]').focus()");await delay(350);
  check('Keyboard reveals offscreen canonical card',await evaluate(`(()=>{const b=document.activeElement,r=b.getBoundingClientRect(),v=b.closest('[data-toolkit-row]').querySelector('[data-direction]').parentElement.getBoundingClientRect();return b.dataset.technology==='prompt-engineering'&&r.left>=v.left-1&&r.right<=v.right+1&&!!document.querySelector('[role=tooltip]')})()`));await capture('keyboard-tooltip');
  await send('Input.dispatchKeyEvent',{type:'keyDown',key:'Escape',code:'Escape'});await send('Input.dispatchKeyEvent',{type:'keyUp',key:'Escape',code:'Escape'});
  check('Escape dismisses tooltip',await evaluate("!document.querySelector('[role=tooltip]')"));
  await evaluate("document.activeElement.blur();document.querySelector('#stack button[aria-pressed]').click()");await delay(250);const global=await sample();
  check('Global pause enables manual inspection',global.rows.every(r=>r.state==='paused'&&r.inspection==='true'));
  await evaluate("document.querySelector('#stack button[aria-pressed]').click()");await delay(200);
  check('Global resume restores independent motion',(await sample()).rows.every(r=>r.state==='running'&&!r.inspection));
  // Sample the exact loop boundary without replacing real-time loop observation below.
  const seams=await evaluate(`(()=>[...document.querySelectorAll('[data-direction]')].map(t=>{const a=t.getAnimations()[0],d=a.effect.getTiming().duration;a.pause();a.currentTime=d-.01;const before=new DOMMatrixReadOnly(getComputedStyle(t).transform).m41;a.currentTime=d+.01;const after=new DOMMatrixReadOnly(getComputedStyle(t).transform).m41;const w=t.firstElementChild.getBoundingClientRect().width;const gap=Math.abs(Math.abs(after-before)-w);a.currentTime=0;a.play();return{direction:t.dataset.direction,gap,width:w}}))()`);
  check('All loop seams meet within a pixel',seams.every(s=>s.gap<1),seams);
  const start=await sample();const longest=Math.ceil(Math.max(...start.rows.map(r=>r.duration))*1000)+1500;
  console.log(JSON.stringify({observingRealLoopsMs:longest}));
  const observation=[];let elapsed=0;
  if (!process.argv.includes('--skip-loop')) {
  while(elapsed<longest){const wait=Math.min(15000,longest-elapsed);await delay(wait);elapsed+=wait;const s=await sample();observation.push({elapsed,rows:s.rows});console.log(JSON.stringify({loopObservation:elapsed,states:s.rows.map(r=>r.state)}));}
  results.loopObservation=observation;
  check('Every row observed for a complete natural loop',observation.at(-1).rows.every((r,i)=>r.time-start.rows[i].time>r.duration*1000&&r.state==='running'));
  } else {
    const prior=JSON.parse(fs.readFileSync(path.join(out,'results.json'),'utf8'));
    results.previousLoopObservation=prior.loopObservation||prior.previousLoopObservation;
  }
  await capture('desktop-full-loop');
  await evaluate("window.scrollTo({top:0,behavior:'instant'})");await delay(600);
  check('Offscreen rows pause',(await sample()).rows.every(r=>r.state==='paused'));
  await load(390,844,true);
  const reduce=await sample();check('Reduced motion gives static manual rows',reduce.rows.every(r=>!r.state)&&await evaluate("[...document.querySelectorAll('[data-direction]')].every(t=>getComputedStyle(t.parentElement).overflowX==='auto')"));
  await evaluate("const b=document.querySelector('#stack button[data-technology=prompt-engineering]');b.focus()");await delay(200);
  check('Reduced motion keyboard access',await evaluate("document.activeElement.dataset.technology==='prompt-engineering'&&!!document.querySelector('[role=tooltip]')"));await capture('reduced-motion');
  await load(390,844);
  await send('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:1});
  const touch=await evaluate(`(()=>{const b=document.querySelector('#stack button[data-technology]');const t=b.closest('[data-toolkit-row]').querySelector('[data-direction]');t.getAnimations()[0].pause();t.getAnimations()[0].currentTime=0;const r=b.getBoundingClientRect();return{x:r.x+r.width/2,y:r.y+r.height/2}})()`);
  await send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[touch]});await send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await delay(350);
  check('Touch opens contextual tooltip',await evaluate("!!document.querySelector('[role=tooltip]')"));await capture('touch-tooltip');
  await send('Emulation.setTouchEmulationEnabled',{enabled:false});
  check('No browser errors',errors.length===0,errors);
  fs.writeFileSync(path.join(out,'results.json'),JSON.stringify(results,null,2));ws.close();
  if(results.checks.some(c=>!c.pass))process.exitCode=1;
})().catch(e=>{console.error(e);process.exit(1);});
