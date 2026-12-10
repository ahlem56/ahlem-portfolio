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
 const out=path.join(process.cwd(),'artifacts/journey');fs.mkdirSync(out,{recursive:true});
 const capture=async name=>{const r=await send('Page.captureScreenshot',{format:'png'});fs.writeFileSync(path.join(out,name+'.png'),Buffer.from(r.data,'base64'));};
 const check=(name,pass,detail)=>{checks.push({name,pass,detail});console.log(JSON.stringify({name,pass,detail}));};
 await send('Runtime.enable');await send('Page.enable');await send('Emulation.setFocusEmulationEnabled',{enabled:true});
 await send('Emulation.setDeviceMetricsOverride',{width:1440,height:1000,deviceScaleFactor:1,mobile:false});await send('Page.navigate',{url:base+'/en'});await send('Page.bringToFront');await wait(3000);await evaluate("document.querySelector('[data-learning-issuer=aws]').scrollIntoView({behavior:'instant',block:'center'})");await capture('paint');await wait(1200);await capture('learning-final');
 check('AWS issuer and preparation marks have neutral contrast surfaces',await evaluate("[document.querySelector('[data-learning-issuer=aws] img'),document.querySelector('[data-learning-in-progress] img')].every(e=>getComputedStyle(e).backgroundColor==='rgb(238, 238, 232)')"));await evaluate("document.querySelector('[data-journey-milestone=\"05\"]').scrollIntoView({behavior:'instant',block:'center'})");await capture('paint');await wait(1200);await capture('medianet-final');check('MEDIANET identity remains locally loaded',await evaluate("[...document.querySelectorAll('[data-my-journey] img')].filter(i=>i.src.includes('medianet')).every(i=>i.complete&&i.naturalWidth===246)"));check('No new runtime errors',errors.length===0,errors);fs.writeFileSync(path.join(out,'logo-review.json'),JSON.stringify({checks,errors},null,2));await send('Page.close');ws.close();if(checks.some(c=>!c.pass))process.exitCode=1;
})().catch(e=>{console.error(e);process.exit(1)});
