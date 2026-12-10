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
 const out=path.join(process.cwd(),'artifacts/journey-cards');fs.mkdirSync(out,{recursive:true});
 const capture=async name=>{const r=await send('Page.captureScreenshot',{format:'png'});fs.writeFileSync(path.join(out,name+'.png'),Buffer.from(r.data,'base64'));};
 const check=(name,pass,detail)=>{checks.push({name,pass,detail});console.log(JSON.stringify({name,pass,detail}));};
 await send('Runtime.enable');await send('Page.enable');await send('Emulation.setFocusEmulationEnabled',{enabled:true});
await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});const sizes=[];for(const width of [1440,768,390]){await send('Emulation.setDeviceMetricsOverride',{width,height:1000,deviceScaleFactor:1,mobile:false});await send('Page.navigate',{url:base+'/en'});await send('Page.bringToFront');await wait(2200);sizes.push({width,cards:await evaluate("[...document.querySelectorAll('[data-journey-milestone]')].map(e=>({id:e.dataset.journeyMilestone,height:e.getBoundingClientRect().height}))")});}fs.writeFileSync(path.join(out,'before-heights.json'),JSON.stringify(sizes,null,2));await send('Page.close');ws.close();})().catch(e=>{console.error(e);process.exit(1)});