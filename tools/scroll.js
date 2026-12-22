// Checks that background redraws leave a moving page alone, on every main tab: node tools/scroll.js PORT
const {chromium}=require('playwright'),P=+process.argv[2]||8760,srv=require('./serve')(P);
(async()=>{const b=await chromium.launch(),c=await b.newContext({viewport:{width:360,height:700},hasTouch:true,isMobile:true}),p=await c.newPage();let pe=0;p.on('pageerror',e=>{pe++;console.log('PE',e.message)});await p.goto('http://localhost:'+P);await p.waitForFunction(()=>document.body.dataset.ui==='home');
await p.evaluate(()=>{UI.close();S.tut=99;S.nev=now()+1e9;S.gift=S.evAt=now()+1e7;S.brandName='Test Co';S.era=4;S.cash=1e13;S.st.b=5;S.st.l=3;S.fix.on=1;S.app.on=1;S.ai.on=1;S.ai.m={n:'T',elo:1000,hal:9,at:now()};Tree.nodes.forEach(x=>{if(x.e<4)S.res[x.id]=1});Tree.dirty();setup();Bench.quality(0);S.lines=[5]});
const cdp=await c.newCDPSession(p),bad=[];
for(const [g,k] of [['bench'],['prod','sell'],['prod','fac'],['prod','fix'],['prod','app'],['world','market'],['prod','ai'],['yap'],['apps'],['empire','goals'],['hq']]){
 await p.evaluate(([g,k])=>{UI.Q=[];UI.close();if(k)UI.sub[g]=k;UI.home(g)},[g,k]);await p.waitForTimeout(150);
 const st=()=>p.evaluate(()=>{const e=[...document.querySelectorAll('main,#pane')].find(e=>e.scrollHeight>e.clientHeight+20&&/auto|scroll/.test(getComputedStyle(e).overflowY));return{y:e?e.scrollTop:-1,over:document.documentElement.scrollWidth}});
 await p.evaluate(()=>{window.RN=0;if(!window.OR){window.OR=UI.render;UI.render=function(){window.RN++;return OR.call(this)}}});
 await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:180,y:520}]});
 for(let i=1;i<=8;i++){await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:180,y:520-i*22}]});await p.evaluate(()=>UI.soft());await p.waitForTimeout(25)}
 const held=await p.evaluate(()=>window.RN),a=await st();await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await p.waitForTimeout(900);
 const z=await st(),late=await p.evaluate(()=>window.RN);await p.evaluate(()=>UI.render());const r=await st();
 const tab=await p.evaluate(()=>{const t=document.querySelector('.tabs');if(!t||t.scrollWidth<=t.clientWidth+5)return'n/a';t.scrollLeft=9999;const x=t.scrollLeft;UI.render();return Math.abs(document.querySelector('.tabs').scrollLeft-x)<3?'kept':'JUMPED'});
 const ok=!held&&late>0&&Math.abs(r.y-z.y)<3&&a.over<=360&&tab!=='JUMPED';console.log(ok?'ok ':'BAD',g,k||'','redraws while touching',held,'after',late,'scroll',Math.round(a.y),Math.round(z.y),Math.round(r.y),'tabs',tab,'width',a.over)}
console.log('scroll errors',pe);await b.close();srv.close()})().catch(e=>{console.log('ERR',e.message.slice(0,400));process.exit(1)});
