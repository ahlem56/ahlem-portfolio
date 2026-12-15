const fs = require('fs');
const { connect } = require('./v2-browser.cjs');

// Run against a local preview with Chrome's dedicated CDP endpoint on :9223.
const sizes = [[320, 568], [375, 812], [390, 844], [430, 932], [768, 1024]];
const checks = [];
function check(name, pass, detail) {
  checks.push({ name, pass, detail });
  if (!pass) console.log('FAIL', name, JSON.stringify(detail));
}
const clippedText = `(() => {
  const root = document.querySelector('[data-case-study]') || document.body;
  return [...root.querySelectorAll('h1,h2,h3,h4,h5,p,button,summary,dd')].filter(e => {
    const r=e.getBoundingClientRect(), s=getComputedStyle(e);
    if(!r.width || !r.height || s.visibility==='hidden' || e.closest('[aria-hidden=true], [inert]')) return false;
    if(!e.closest('[data-case-study]') && (r.bottom<0 || r.top>innerHeight)) return false;
    return e.scrollWidth>e.clientWidth+2 && !['auto','scroll'].includes(s.overflowX);
  }).map(e=>({tag:e.tagName,text:e.textContent.trim().slice(0,100),width:e.clientWidth,scroll:e.scrollWidth}));
})()`;

(async () => {
  const b = await connect();
  const esc = async () => {
    await b.send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Escape', code: 'Escape' });
    await b.send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Escape', code: 'Escape' });
    await b.wait(250);
  };
  const axeSource = fs.readFileSync('artifacts/predeployment/axe.min.js', 'utf8');
  for (const lang of ['en', 'fr']) for (const [width, height] of sizes) {
    const label = `${lang}-${width}`;
    await b.load(lang, width);
    await b.send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: width < 500 });
    await b.send('Emulation.setTouchEmulationEnabled', { enabled: true });
    await b.ready("document.querySelector('.hero-photo').complete && document.querySelector('.hero-photo').naturalWidth>0");
    await b.wait(1700);
    const hero = await b.ev(`(() => {const rect=s=>{const r=document.querySelector(s).getBoundingClientRect();return {top:r.top,bottom:r.bottom,left:r.left,right:r.right}};return {title:rect('.hero-wordmark'),portrait:rect('.hero-portrait'),actions:rect('.hero-quick-links'),height:document.querySelector('.cinematic-hero').clientHeight}})()`);
    check('Hero title / portrait separation ' + label, hero.title.bottom + 15 <= hero.portrait.top, hero);
    check('Hero title within viewport ' + label, hero.title.left >= 0 && hero.title.right <= width + 1, hero.title);
    check('Hero portrait / actions separation ' + label, hero.portrait.bottom <= hero.actions.top + 1, hero);
    await b.shot('mobile-hero-' + label);
    for (const section of ['home', 'about', 'stack', 'projects', 'roadmap', 'contact']) {
      await b.ev(`document.querySelector('#${section}').scrollIntoView({block:'start',behavior:'instant'})`);
      await b.wait(350);
      check('Page overflow ' + section + label, await b.ev('document.documentElement.scrollWidth<=innerWidth+1'));
      const clipped = await b.ev(clippedText);
      check('Text fits ' + section + label, clipped.length === 0, clipped);
      if (width === 390 || width === 768) await b.shot('mobile-' + section + '-' + label);
    }
    await b.ev(axeSource);
    const audit = await b.ev("axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']}}).then(r=>r.violations.map(v=>({id:v.id,nodes:v.nodes.map(n=>({target:n.target,summary:n.failureSummary}))})))");
    check('Page accessibility ' + label, audit.length === 0, audit);
    await b.ev("document.querySelector('.nav-menu-toggle').click()");
    await b.wait(400);
    check('Mobile menu fits ' + label, await b.ev("(()=>{const e=document.querySelector('.cinematic-menu');return e.scrollWidth<=e.clientWidth+1&&[...e.querySelectorAll('a')].every(a=>a.getBoundingClientRect().right<=innerWidth+1)})()"));
    await b.shot('mobile-menu-' + label);
    const menuAudit = await b.ev("axe.run(document.querySelector('.cinematic-nav'),{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21aa','wcag22aa']}}).then(r=>r.violations.map(v=>({id:v.id,nodes:v.nodes.map(n=>n.target)})))");
    check('Mobile menu accessibility ' + label, menuAudit.length === 0, menuAudit);
    await b.ev("document.querySelector('.menu-footer [data-cv-trigger]').focus()");
    await b.send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'ArrowDown', code: 'ArrowDown', windowsVirtualKeyCode: 40 });
    await b.send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'ArrowDown', code: 'ArrowDown', windowsVirtualKeyCode: 40 });
    await b.ready("!!document.querySelector('[role=menu]')");
    check('Bilingual CV menu ' + label, await b.ev("(()=>{const e=document.querySelector('[role=menu]'),r=e.getBoundingClientRect(),a=[...e.querySelectorAll('a')];return a.length===2&&a.every(a=>a.download&&/CV_(EN|FR).pdf$/.test(a.href))&&r.left>=0&&r.right<=innerWidth+1})()"));
    await esc();
    check('CV focus restored ' + label, await b.ev("document.activeElement.matches('.menu-footer [data-cv-trigger]')"));
    await esc();
    for (let i = 0; i < 3; i++) {
      await b.ev(`document.querySelectorAll('#projects button[aria-haspopup=dialog]')[${i}].click()`);
      await b.ready("!!document.querySelector('[data-case-study]')");
      await b.ev("document.querySelectorAll('[data-case-study] details').forEach(d=>d.open=true)");
      await b.wait(650);
      const tag = `${label}-project-${i}`;
      const clipped = await b.ev(clippedText);
      check('Expanded project text fits ' + tag, clipped.length === 0, clipped);
      check('Dialog overflow ' + tag, await b.ev("(()=>{const e=document.querySelector('[data-case-study]').parentElement;return e.scrollWidth<=e.clientWidth+1})()"));
      const audit = await b.ev("axe.run(document.querySelector('[role=dialog]'),{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']}}).then(r=>r.violations.map(v=>({id:v.id,nodes:v.nodes.map(n=>({target:n.target,summary:n.failureSummary}))})))");
      check('Dialog accessibility ' + tag, audit.length === 0, audit);
      await b.ev("document.querySelector('[data-case-navigation]>div:first-child>button:nth-child(4)').click()");
      await b.wait(300);
      await b.shot('mobile-engineering-' + tag);
      const interactive = await b.ev("(()=>{const buttons=[...document.querySelectorAll('[data-case-study] button[aria-pressed]:not([lang])')];buttons.forEach(e=>e.click());return buttons.length})()");
      check('Interactive diagrams respond ' + tag, interactive > 0, interactive);
      await b.wait(300);
      check('Diagram interaction overflow ' + tag, await b.ev("(()=>{const e=document.querySelector('[data-case-study]').parentElement;return e.scrollWidth<=e.clientWidth+1})()"));
      await b.ev("document.querySelector('[data-case-navigation]>div:first-child>button:nth-child(2)').click()");
      await b.wait(250);
      const slide = await b.ev("document.querySelector('[data-gallery-slide]').dataset.gallerySlide");
      await b.ev(`document.querySelector('[aria-label="${lang==='fr'?'Capture suivante':'Next screenshot'}"]').click()`);
      check('Gallery advances ' + tag, slide !== await b.ev("document.querySelector('[data-gallery-slide]').dataset.gallerySlide"));
      await b.ev(`document.querySelector('[aria-label="${lang==='fr'?'Agrandir la capture':'Enlarge screenshot'}"]').click()`);
      await b.wait(250);
      check('Fullscreen gallery fits ' + tag, await b.ev("(()=>{const d=[...document.querySelectorAll('[role=dialog]')].at(-1),r=d.getBoundingClientRect();return document.querySelectorAll('[role=dialog]').length===2&&r.left>=0&&r.right<=innerWidth+1&&r.height<=innerHeight})()"));
      await esc();
      await b.ready("document.querySelectorAll('[role=dialog]').length===1");
      await b.wait(350);
      const close = await b.ev("(()=>{const e=document.querySelector('[data-case-study]').closest('[role=dialog]').querySelector('[data-slot=dialog-close]'),r=e.getBoundingClientRect();return{x:r.x+r.width/2,y:r.y+r.height/2}})()");
      await b.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ ...close, id: 1 }] });
      await b.wait(100);
      await b.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
      await b.wait(500);
      const closed = await b.ev("!document.querySelector('[data-case-study]')");
      check('Dialog closes by touch ' + tag, closed, close);
      if (!closed) await esc();
    }
    console.log('Reviewed', label);
  }
  for (const lang of ['en', 'fr']) for (const [width, height] of [[320,568],[390,844],[768,1024],[1440,1000]]) {
    await b.load(lang, width);
    await b.send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor:1, mobile:width<500 });
    await b.send('Emulation.setEmulatedMedia', { features:[{name:'prefers-reduced-motion',value:'no-preference'}] });
    await b.send('Page.reload');
    await b.ready("!!document.querySelector('.hero-photo') && document.querySelector('.hero-photo').complete");
    await b.wait(3200);
    const label = `${lang}-${width}`;
    if (width <= 800) {
      check('Animated Hero remains separated ' + label, await b.ev("document.querySelector('.hero-wordmark').getBoundingClientRect().bottom+12<=document.querySelector('.hero-portrait').getBoundingClientRect().top"));
      await b.shot('mobile-normal-motion-' + label);
      await b.ev("window.scrollTo({top:Math.max(0,700-innerHeight),behavior:'instant'})");
      await b.wait(250);
      check('Short-screen Hero actions reachable ' + label, await b.ev("(()=>{const e=document.querySelector('.hero-quick-links'),r=e.getBoundingClientRect();return r.top>=0&&r.bottom<=innerHeight&&parseFloat(getComputedStyle(document.querySelector('.hero-details')).opacity)>.9&&!e.closest('[inert]')})()"));
    } else {
      await b.shot('desktop-preserved-' + label);
      check('Desktop Hero composition retained ' + label, await b.ev("(()=>{const h=document.querySelector('.cinematic-hero'),p=document.querySelector('.hero-portrait');return getComputedStyle(h).display==='block'&&getComputedStyle(p).position==='absolute'&&getComputedStyle(p).zIndex==='2'})()"));
    }
    await b.ev("document.querySelector('.about-read-more').click()");
    await b.ready("!!document.querySelector('.about-editorial-dialog')");
    await b.wait(350);
    check('About dialog fits ' + label, await b.ev("(()=>{const e=document.querySelector('.about-editorial-dialog'),r=e.getBoundingClientRect();return r.left>=0&&r.right<=innerWidth+1&&r.height<=innerHeight&&e.scrollWidth<=e.clientWidth+1})()"));
    await esc();
  }
  check('No browser errors', b.errors.length === 0, b.errors);
  fs.writeFileSync('artifacts/v2/mobile-review.json', JSON.stringify({ checks, errors: b.errors }, null, 2));
  console.log('RESULT', checks.filter(c => c.pass).length + '/' + checks.length);
  await b.close();
  if (checks.some(c => !c.pass)) process.exitCode = 1;
})().catch(e => { console.error(e); process.exit(1); });

