// node shot.mjs <chiqish papkasi> <eni>x<bo'yi> t1,t2,...  — dist sahifani file:// orqali suratga oladi
import p from 'puppeteer-core';import{pathToFileURL}from'node:url';
const [out,size,ts,act]=process.argv.slice(2);const [w,h]=size.split('x').map(Number);
const b=await p.launch({executablePath:process.env.LOCALAPPDATA+'/Google/Chrome/Application/chrome.exe',headless:true,args:['--ignore-gpu-blocklist','--use-angle=d3d11','--enable-gpu']});
try{const g=await b.newPage();g.on('console',m=>['error','warn'].includes(m.type())&&console.log(m.type(),m.text().slice(0,400)));g.on('pageerror',e=>console.log('PAGEERR',e.message));
await g.setViewport({width:w,height:h,isMobile:w<700,hasTouch:w<700});await g.goto(pathToFileURL('dist/index.html').href);await g.waitForSelector('body.ready',{timeout:30000});
for(const t of ts.split(',')){await g.evaluate(t=>{const s=document.querySelector('.stage');scrollTo({top:(s.offsetHeight-innerHeight)*t,behavior:'instant'})},+t);await new Promise(r=>setTimeout(r,1500));await g.screenshot({path:`${out}/${w}_${t}.jpg`,type:'jpeg',quality:82})}
console.log(await g.evaluate(async()=>{let n=0,t0=performance.now();await new Promise(r=>{const f=()=>{n++;performance.now()-t0<1500?requestAnimationFrame(f):r()};f()});const c=document.createElement('canvas').getContext('webgl');const e=c.getExtension('WEBGL_debug_renderer_info');return {fps:Math.round(n/1.5),gpu:c.getParameter(e.UNMASKED_RENDERER_WEBGL),nogl:document.body.classList.contains('nogl'),overflow:document.documentElement.scrollWidth-innerWidth}}));
}finally{await b.close()}
