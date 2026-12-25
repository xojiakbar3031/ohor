// node tools/ui.mjs <papka> <eni>x<bo'yi> — yangi bo'limlar va buyurtma oqimini tekshiradi
import p from 'puppeteer-core';import{pathToFileURL}from'node:url';
const[out,size]=process.argv.slice(2),[w,h]=size.split('x').map(Number),W=n=>new Promise(r=>setTimeout(r,n));
const b=await p.launch({executablePath:process.env.LOCALAPPDATA+'/Google/Chrome/Application/chrome.exe',headless:true,args:['--ignore-gpu-blocklist','--use-angle=d3d11','--enable-gpu']});
try{const g=await b.newPage();g.on('pageerror',e=>console.log('PAGEERR',e.message));g.on('console',m=>m.type()=='error'&&console.log(m.text()));
await g.setViewport({width:w,height:h,isMobile:w<700,hasTouch:w<700});await g.goto(pathToFileURL('dist/index.html').href);await g.waitForSelector('body.ready');
const T=s=>g.$eval(s,e=>e.textContent),go=async s=>{await g.evaluate(s=>document.querySelector(s).scrollIntoView({behavior:'instant'}),s);await W(1300)},snap=n=>g.screenshot({path:`${out}/v2_${w}_${n}.jpg`,type:'jpeg'}),click=(s)=>g.$eval(s,e=>e.click());
await go('#obraz');await snap('look');if(w<700){await go('.pick');await snap('pick')}
console.log(w,'sum',await T('.sum'));await click('#obraz [data-id=denimBlack]');await click('#obraz [data-id=jeansSand]');await click('#obraz [data-id=boots]');await W(1300);if(w<700)await go('#obraz');await snap('look2');console.log('sum2',await T('.sum'));
await click('#obraz .order');console.log(await T('#obraz .note'));await click('.size-body button');await click('#obraz .order');console.log(await T('#obraz .note'));await click('.size-foot button');await click('#obraz .order');console.log(await T('#obraz .note'));
await click('#obraz [data-id=shirtBlue]');await W(1200);await snap('look3');
await go('#katalog');await W(500);await snap('cat');
await click('.c-sneaker .dots button:nth-child(3)');await click('.c-sneaker .open');await W(700);console.log(await T('#pd-name'),await T('#pd .col'));await snap('modal');await g.keyboard.press('Escape');
await click('.filter [data-kind=feet]');await W(700);console.log('visible',await g.evaluate(()=>[...document.querySelectorAll('.card')].filter(e=>!e.hidden).length),'overflow',await g.evaluate(()=>document.documentElement.scrollWidth-innerWidth));await snap('filter');
}finally{await b.close()}
