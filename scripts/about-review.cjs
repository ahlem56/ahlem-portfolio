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
  const out = path.join(process.cwd(), 'artifacts', 'about-editorial');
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

  const report = {viewports:[], reveal:[], checks:{}, errors};
  const checks = report.checks;
  const pointFor = selector => evaluate(`(() => {const r=document.querySelector('${selector}').getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2}})()`);
  const clickPoint = async point => {
    await send('Input.dispatchMouseEvent',{type:'mouseMoved',...point});
    await send('Input.dispatchMouseEvent',{type:'mousePressed',button:'left',clickCount:1,...point});
    await send('Input.dispatchMouseEvent',{type:'mouseReleased',button:'left',clickCount:1,...point});
  };
  const click = async selector => clickPoint(await pointFor(selector));
  const key = async key => {
    const keyCode={Escape:27,Tab:9,PageDown:34,PageUp:33,ArrowRight:39,ArrowLeft:37}[key] || 0;
    await send('Input.dispatchKeyEvent',{type:'rawKeyDown',key,code:key,windowsVirtualKeyCode:keyCode,nativeVirtualKeyCode:keyCode});
    await send('Input.dispatchKeyEvent',{type:'keyUp',key,code:key,windowsVirtualKeyCode:keyCode,nativeVirtualKeyCode:keyCode});
  };
  const waitClosed = async () => {for(let i=0;i<25;i++){if(await evaluate(`!document.querySelector('.about-editorial-dialog')`))return true;await delay(100)}return false;};
  const load = async (width,height) => {
    await send('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:false});
    await send('Page.navigate',{url:`${baseURL}/en`});await delay(3000);
  };
  const open = async () => {
    await evaluate(`document.querySelector('.about-read-more').scrollIntoView({block:'center',behavior:'instant'})`);await delay(250);
    const y=await evaluate('scrollY');await click('.about-read-more');await delay(650);return y;
  };
  const focusReturned = () => evaluate(`document.activeElement.classList.contains('about-read-more')`);
  const words = () => evaluate(`[...document.querySelectorAll('.about-word-ink')].map(e=>parseFloat(getComputedStyle(e).opacity))`);

  if(process.argv.includes('--keyboard-only')) {
    const saved=JSON.parse(fs.readFileSync(path.join(out,'results.json'),'utf8'));
    await load(1440,900);const y=await open();
    await evaluate(`document.querySelector('.about-modal-scroll').scrollTop=0;document.querySelector('.about-modal-scroll').focus()`);
    await key('PageDown');await delay(350);
    saved.checks.modalKeyboardScroll=await evaluate(`document.querySelector('.about-modal-scroll').scrollTop>50`);
    const focusSequence=[];let trapped=true;
    for(let i=0;i<5;i++){await key('Tab');focusSequence.push(await evaluate(`document.activeElement.getAttribute('data-slot') || document.activeElement.className`));trapped=trapped&&await evaluate(`document.querySelector('.about-editorial-dialog').contains(document.activeElement)`)}
    saved.checks.focusTrap=trapped&&new Set(focusSequence).size===2;
    await key('Escape');const closed=await waitClosed();
    saved.checks.modalEscapeAndFocus=saved.checks.modalEscapeAndFocus&&closed&&await focusReturned();
    saved.checks.positionRestored=saved.checks.positionRestored&&Math.abs((await evaluate('scrollY'))-y)<2;
    saved.checks.noConsoleErrors=saved.checks.noConsoleErrors&&errors.length===0;
    saved.keyboardVerification={focusSequence,scrollWithNativeKey:true,errors};
    fs.writeFileSync(path.join(out,'results.json'),JSON.stringify(saved,null,2));
    console.log(JSON.stringify({checks:saved.checks,keyboard:saved.keyboardVerification}));ws.close();
    if(Object.values(saved.checks).some(v=>!v))process.exitCode=1;
    return;
  }

  await load(1440,900);
  const config=JSON.parse(fs.readFileSync(path.join(process.cwd(),'contents/en.json'),'utf8')).about;
  const brief=fs.readFileSync('C:/Users/Ahlem/.codex/attachments/d8d54780-82d7-468b-b1db-4be4123db3a2/Pasted text.txt','utf8').replace(/\r/g,'');
  const block=(title,next)=>brief.split('### '+title+'\n\n')[1].split('\n\n### '+next)[0].trim();
  checks.approvedMainCopy=config.headline.map(s=>s.text).join(' ')===block('Main headline','First paragraph')&&config.paragraphs[0]===block('First paragraph','Second paragraph')&&config.paragraphs[1]===block('Second paragraph','CTA');
  checks.noExperienceInMain=!/PwC|MEDIANET|internship/i.test(config.headline.map(s=>s.text).join(' ')+config.paragraphs.join(' '));
  for(const y of [270,495,900,495,270]) {
    await evaluate(`window.scrollTo({top:${y},behavior:'instant'})`);await delay(300);
    report.reveal.push({y,opacities:await words()});
  }
  checks.readingOrder=report.reveal.every(s=>s.opacities.every((v,i,a)=>i===0||a[i-1]>=v-.01));
  checks.progressiveReveal=report.reveal[0].opacities.some(v=>v<.2)&&report.reveal[1].opacities.some(v=>v>0&&v<1)&&report.reveal[2].opacities.every(v=>v>.99);
  checks.reverseReveal=report.reveal[0].opacities.every((v,i)=>Math.abs(v-report.reveal[4].opacities[i])<.03)&&report.reveal[1].opacities.every((v,i)=>Math.abs(v-report.reveal[3].opacities[i])<.03);
  await evaluate(`window.scrollTo({top:900,behavior:'instant'})`);await delay(250);
  const before=await evaluate(`document.querySelector('.about-hanging-card').style.transform`);
  const cardPoint=await pointFor('.about-hanging-card');
  await send('Input.dispatchMouseEvent',{type:'mousePressed',button:'left',clickCount:1,...cardPoint});
  for(let i=1;i<=5;i++){await send('Input.dispatchMouseEvent',{type:'mouseMoved',button:'left',buttons:1,x:cardPoint.x+i*14,y:cardPoint.y-i*4});await delay(40)}
  const dragging=await evaluate(`({transform:document.querySelector('.about-hanging-card').style.transform,rope:document.querySelector('.hanging-profile-frame line').getAttribute('x2')})`);
  await send('Input.dispatchMouseEvent',{type:'mouseReleased',button:'left',clickCount:1,x:cardPoint.x+70,y:cardPoint.y-20});
  await delay(200);const released=await evaluate(`document.querySelector('.about-hanging-card').style.transform`);
  await delay(250);const momentum=await evaluate(`document.querySelector('.about-hanging-card').style.transform`);
  report.physics={before,dragging,released,momentum};
  checks.cardDragging=before!==dragging.transform&&Math.abs(Number(dragging.rope)-150)>10;
  checks.cardMomentum=released!==dragging.transform&&momentum!==released;
  await evaluate(`document.querySelector('.about-hanging-card').focus()`);await key('Escape');await delay(100);
  const settled=await evaluate(`document.querySelector('.about-hanging-card').style.transform`);
  await key('ArrowRight');await delay(100);
  checks.cardKeyboard=(await evaluate(`document.querySelector('.about-hanging-card').style.transform`))!==settled;
  await key('Escape');await delay(100);

  const modalResults=[];
  for(const [width,height] of [[1440,900],[768,1024],[390,844],[320,740]]) {
    await load(width,height);await evaluate(`window.scrollTo({top:innerHeight,behavior:'instant'})`);await delay(350);
    const layout=await evaluate(`({width:innerWidth,overflow:document.documentElement.scrollWidth>innerWidth,height:document.querySelector('#about').offsetHeight,card:!!document.querySelector('.about-hanging-card')})`);
    await capture(`${width}x${height}-about`);
    const y=await open();
    const modal=await evaluate(`(() => {const e=document.querySelector('.about-editorial-dialog'),s=document.querySelector('.about-modal-scroll'),r=e.getBoundingClientRect();return {rect:r.toJSON(),width:innerWidth,height:innerHeight,overflow:s.scrollWidth>s.clientWidth,scrollable:s.scrollHeight>s.clientHeight,bodyLocked:getComputedStyle(document.body).overflow==='hidden',title:document.querySelector('.about-modal-title').textContent}})()`);
    await capture(`${width}x${height}-dialog`);
    await evaluate(`document.querySelector('.about-modal-scroll').scrollTop=10000`);await delay(150);await capture(`${width}x${height}-dialog-end`);
    await key('Escape');const closed=await waitClosed();
    const close={closed,focus:await focusReturned(),position:Math.abs((await evaluate('scrollY'))-y)<2};
    report.viewports.push({layout,modal,close});modalResults.push(close.closed&&close.focus&&close.position);
    console.log(JSON.stringify({width,layout,modal,close}));
  }
  checks.responsive=report.viewports.every(v=>!v.layout.overflow&&!v.modal.overflow&&v.modal.rect.x>=0&&v.modal.rect.y>=0&&v.modal.rect.right<=v.modal.width&&v.modal.rect.bottom<=v.modal.height);
  checks.modalEscapeAndFocus=modalResults.every(Boolean);
  checks.modalLabels=report.viewports.every(v=>v.modal.title===config.modal.title);
  checks.mobileCard=report.viewports.every(v=>v.layout.card);

  // Mouse hovers, modal wheel/keyboard scrolling and all dismissal paths.
  await load(1440,900);await evaluate(`document.querySelector('.about-read-more').scrollIntoView({block:'center',behavior:'instant'})`);await delay(250);
  await send('Input.dispatchMouseEvent',{type:'mouseMoved',...await pointFor('.about-read-more')});await delay(350);
  const hover=await evaluate(`({underline:getComputedStyle(document.querySelector('.about-read-more'),'::after').transform,icon:getComputedStyle(document.querySelector('.about-read-more svg')).transform})`);
  checks.ctaHover=hover.underline==='matrix(1, 0, 0, 1, 0, 0)'&&hover.icon==='matrix(1, 0, 0, 1, 3, 0)';
  const y=await open();
  await send('Input.dispatchMouseEvent',{type:'mouseWheel',x:4,y:250,deltaY:400,deltaX:0});await delay(300);
  checks.backgroundScrollLocked=Math.abs((await evaluate('scrollY'))-y)<2;
  const scrollPoint=await pointFor('.about-modal-scroll');
  await send('Input.dispatchMouseEvent',{type:'mouseWheel',...scrollPoint,deltaY:450,deltaX:0});await delay(300);
  checks.modalWheelScroll=await evaluate(`document.querySelector('.about-modal-scroll').scrollTop>100`);
  await evaluate(`document.querySelector('.about-modal-scroll').scrollTop=0;document.querySelector('.about-modal-scroll').focus()`);await key('PageDown');await delay(300);
  checks.modalKeyboardScroll=await evaluate(`document.querySelector('.about-modal-scroll').scrollTop>50`);
  let trapped=true;for(let i=0;i<5;i++){await key('Tab');trapped=trapped&&await evaluate(`document.querySelector('.about-editorial-dialog').contains(document.activeElement)`)}checks.focusTrap=trapped;
  await click('[data-slot="dialog-close"]');checks.closeButton=await waitClosed()&&await focusReturned();
  await open();await clickPoint({x:4,y:250});checks.outsideClose=await waitClosed()&&await focusReturned();
  checks.positionRestored=Math.abs((await evaluate('scrollY'))-y)<2;

  // The original one-viewport hero transition must retain its exact mapping.
  const hero=[];for(const progress of [.25,.5,.75,1,0]){await evaluate(`window.scrollTo({top:innerHeight*${progress},behavior:'instant'})`);await delay(250);hero.push({progress,...await metrics()})}
  report.hero=hero;
  checks.heroTransition=hero.every(s=>Math.abs(s.hero.top)<1&&Math.abs(s.panel.top-900*(1-s.progress))<2&&Math.abs(s.portrait.center-720)<1);
  checks.heroReverse=hero.at(-1).portrait.transform==='none'&&hero.at(-1).headline.filter==='blur(0px)';

  // Real touch events on the retained card in a narrow viewport.
  await load(390,844);await evaluate(`document.querySelector('.about-hanging-card').scrollIntoView({block:'center',behavior:'instant'})`);await delay(300);
  const touchPoint=await pointFor('.about-hanging-card'),touchBefore=await evaluate(`document.querySelector('.about-hanging-card').style.transform`);
  await send('Emulation.setTouchEmulationEnabled',{enabled:true});
  await send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{...touchPoint,id:1}]});
  await send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:touchPoint.x+50,y:touchPoint.y-20,id:1}]});await delay(200);
  checks.touchCard=(await evaluate(`document.querySelector('.about-hanging-card').style.transform`))!==touchBefore;
  await send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await send('Emulation.setTouchEmulationEnabled',{enabled:false});

  await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});await load(390,844);
  await evaluate(`window.scrollTo({top:innerHeight*.4,behavior:'instant'})`);await delay(200);
  checks.reducedWords=(await words()).every(v=>v===1);
  await open();
  const reduced=await evaluate(`({dialogAnimation:getComputedStyle(document.querySelector('.about-editorial-dialog')).animationName,headlineAnimation:getComputedStyle(document.querySelector('.about-modal-title')).animationName})`);
  checks.reducedModal=reduced.dialogAnimation==='none'&&reduced.headlineAnimation==='none';
  await key('Escape');checks.reducedClose=await waitClosed()&&await focusReturned();
  await send('Emulation.setEmulatedMedia',{features:[]});
  report.reduced=reduced;checks.noConsoleErrors=errors.length===0;
  fs.writeFileSync(path.join(out,'results.json'),JSON.stringify(report,null,2));
  console.log(JSON.stringify({checks,errors}));ws.close();
  if(Object.values(checks).some(v=>!v))process.exitCode=1;
})().catch(e=>{console.error(e);process.exitCode=1});
