// usage: node g.js name W H "js steps" ... each step evaluated then screenshot
require('fs').mkdirSync(__dirname+'/shots',{recursive:true});const {chromium}=require('playwright');const [,,name,W,H,...steps]=process.argv;
(async()=>{const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const p=await b.newPage({viewport:{width:+W,height:+H},hasTouch:+W<500,isMobile:+W<500});
p.on('console',m=>{if(m.type()==='error'||m.type()==='warning')console.log(name,m.type(),m.text().slice(0,400))});p.on('pageerror',e=>console.log(name,'PAGEERR',e.message.slice(0,400)));
await p.addInitScript(()=>{let n=0;const r=window.requestAnimationFrame.bind(window);window.requestAnimationFrame=f=>r(t=>{if(window.HOLD)return;f(t)})});
await p.goto('http://localhost:8098/game/');await p.waitForFunction('window.game',null,{timeout:50000});await p.evaluate('window.HOLD=1');
for(let i=0;i<steps.length;i++){const r=await p.evaluate(async s=>{const g=window.game;return await eval('(async()=>{'+s+'})()')},steps[i]);if(r!==undefined)console.log(name,i,JSON.stringify(r));await p.waitForTimeout(450);await p.screenshot({path:`${__dirname}/shots/${name}_${i}.png`})}
await b.close()})().catch(e=>{console.log(name,'FAIL',e.message.slice(0,300));process.exit(1)});
