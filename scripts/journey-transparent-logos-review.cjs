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
 const out=path.join(process.cwd(),'artifacts/journey-logos');fs.mkdirSync(out,{recursive:true});
 const capture=async name=>{const r=await send('Page.captureScreenshot',{format:'png'});fs.writeFileSync(path.join(out,name+'.png'),Buffer.from(r.data,'base64'));};
 const check=(name,pass,detail)=>{checks.push({name,pass,detail});console.log(JSON.stringify({name,pass,detail}));};
 await send('Runtime.enable');await send('Page.enable');await send('Emulation.setFocusEmulationEnabled',{enabled:true});
 await send('Emulation.setDeviceMetricsOverride',{width:1440,height:1000,deviceScaleFactor:1,mobile:false});await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});await send('Page.navigate',{url:base+'/en'});await send('Page.bringToFront');await wait(3000);
 for(const id of ['02','03','05','06']){await evaluate(`document.querySelector('[data-journey-milestone="${id}"]').scrollIntoView({block:'center',behavior:'instant'})`);await capture('paint');await wait(500);await capture('logo-'+id);check('Transparent loaded organization identity '+id,await evaluate(`(()=>{const e=document.querySelector('[data-journey-milestone="${id}"] img'),p=e.parentElement;return e.complete&&e.naturalWidth>0&&getComputedStyle(p).backgroundColor==='rgba(0, 0, 0, 0)'&&getComputedStyle(p).borderWidth==='0px'})()`));}
 check('IPEIEM uses the supplied image',await evaluate("document.querySelector('[data-journey-milestone=\"02\"] img').src.endsWith('/journey/ipeiem.png')"));check('MEDIANET uses the supplied transparent image',await evaluate("document.querySelector('[data-journey-milestone=\"05\"] img').src.endsWith('/journey/medianet-transparent.png')"));
 await send('Emulation.setDeviceMetricsOverride',{width:390,height:900,deviceScaleFactor:1,mobile:false});await evaluate("document.querySelector('[data-journey-milestone=\"02\"]').scrollIntoView({block:'center',behavior:'instant'})");await wait(500);await capture('ipeiem-mobile');check('No horizontal overflow',await evaluate("document.documentElement.scrollWidth<=innerWidth"));check('No runtime errors',errors.length===0,errors);fs.writeFileSync(path.join(out,'review.json'),JSON.stringify({checks,errors},null,2));await send('Page.close');ws.close();if(checks.some(c=>!c.pass))process.exitCode=1;
})().catch(e=>{console.error(e);process.exit(1)});
