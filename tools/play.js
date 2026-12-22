// Plays a new game with real touches: node tools/play.js PORT. Screenshots go to the scratchpad.
const {chromium}=require('playwright'),P=+process.argv[2]||8400,srv=require('./serve')(P),D='/tmp/claude-0/s/076543610846/scratchpad/';
(async()=>{const b=await chromium.launch(),c=await b.newContext({viewport:{width:390,height:760},hasTouch:true,isMobile:true,deviceScaleFactor:1}),p=await c.newPage();p.on('pageerror',e=>console.log('PE',e.message,(e.stack||'').split('\n').slice(1,3).join('|')));
await p.goto('http://localhost:'+P);await p.waitForFunction(()=>document.body.dataset.ui==='home',null,{timeout:20000});await p.evaluate(()=>{S.set.q=0;Bench.quality(0)});
const shot=n=>p.screenshot({path:D+n+'.png'}),act=(...a)=>p.evaluate(a=>A[a[0]](...a.slice(1)),a),m=p.mouse,wait=t=>p.waitForTimeout(t);await shot('b0');await act('first');await wait(500);await act('assemble');await wait(900);
const st=()=>p.evaluate(()=>{const B=Bench,s=B.s,a=B.act;if(UI.ui!=='build')return{ui:UI.ui};if(!a||a.end)return{w:1};const w=v=>B.lscr(v),xy=v=>({x:v.x,y:v.y}),o={t:s.t,i:B.i,W:B.W,H:B.H};
 if(s.t==='print'){o.a=xy(B.bscr(0,s.solo.h/2+.05,.05));o.b=xy(B.bscr(0,-s.solo.h/2-.2,.05))}
 if(s.t==='mount'){const L=B.trayL(),l=L[0];if(!l)return{w:1};o.turn=l.turn;o.p=xy(B.scr(l.o.getWorldPosition(V3())));const t=s.solo.loose.find(x=>!x.done&&x.key===l.key);o.q=xy(B.bscr(t.tx.x,t.tx.y));o.left=s.solo.loose.filter(x=>!x.done).length}
 if(s.t==='reflow')o.r=s.solo.loose.filter(l=>l.h<1).map(l=>xy(B.bscr(l.tx.x,l.tx.y)));
 if(s.t==='probe'){o.b=xy(B.bscr(...a.pts[a.k]));o.bad=a.k===a.bad&&a.fix<1}
 if(s.t==='peel'){o.a=w(V3(s.pos[0]+s.w/2,s.pos[1],s.pos[2]));o.b=w(V3(s.pos[0]-s.w/2-.3,s.pos[1],s.pos[2]))}
 if(s.t==='place'){o.rot=a.rot;o.h=w(s.p.home.clone().add(s.p.c));o.ty=B.trayY()}if(s.t==='screw')o.n=w(V3(...s.pts[s.pts.findIndex((_,i)=>a.sc[i]==null)]));if(s.t==='solder')o.pts=s.path.map(w);if(s.t==='cable'){o.a=w(a.e);o.b=w(V3(...s.b))}if(s.cells)o.c=s.cells.map(c=>w(V3(c[0],c[1],s.pos[2])));if(s.t==='boot')o.b=w(V3(...s.pos));return o});
let li=-1,t0=Date.now(),stuck=0,seen={};const pic=async(t,n)=>{if(!seen[t+n]){seen[t+n]=1;await shot('b_'+t+n)}};
while(Date.now()-t0<100000){const s=await st();if(s.ui)break;if(s.w){await wait(60);continue}if(s.i!==li){await wait(450);li=s.i;stuck=0;if(!['place','screw'].includes(s.t))await pic(s.t,'');continue}if(++stuck>(s.t==='mount'?34:14)){console.log('STUCK',JSON.stringify(s).slice(0,300));await shot('b_stuck');break}
if(s.t==='print'){await m.move(s.a.x,s.a.y);await m.down();await m.move(s.b.x,(s.a.y+s.b.y)/2,{steps:8});await wait(120);await pic('print','2');await m.move(s.b.x,s.b.y,{steps:8});await wait(250);await m.up()}
else if(s.t==='mount'){if(s.turn){await m.click(s.p.x,s.p.y);await wait(260);continue}await m.move(s.p.x,s.p.y);await m.down();await m.move(s.q.x,s.q.y+46,{steps:5});await wait(160);if(s.left<5)await pic('mount','2');await m.up();await wait(180)}
else if(s.t==='reflow'){await m.move(s.r[0].x,s.r[0].y+22);await m.down();for(const q of s.r){await m.move(q.x,q.y+22);await wait(450);await pic('reflow','2')}await m.up()}
else if(s.t==='probe'){await m.move(s.b.x,s.b.y);await m.down();await wait(s.bad?1000:30);await m.up()}
else if(s.t==='peel'){await m.move(s.a.x-10,s.a.y);await m.down();await m.move((s.a.x+s.b.x)/2,s.b.y,{steps:5});await wait(200);await pic('peel','2');await m.move(s.b.x,s.b.y,{steps:5});await wait(300);await m.up()}
else if(s.t==='place'){if(s.rot){await m.click(s.W/2,s.ty);await wait(80);continue}await m.move(s.W/2,s.ty);await m.down();await m.move(s.h.x,s.h.y+48,{steps:4});await wait(330);await m.up()}
else if(s.t==='screw'){await m.move(s.n.x,s.n.y);await m.down();await p.waitForFunction(()=>!Bench.act||Bench.act.p>.85,null,{polling:15});await m.up()}
else if(s.t==='solder'){await m.move(s.pts[0].x,s.pts[0].y);await m.down();let k=0;for(const q of s.pts){await m.move(q.x,q.y);if(++k===(s.pts.length*.6|0)){await wait(200);await pic('solder','2')}}await m.up()}
else if(s.t==='cable'){await m.move(s.a.x,s.a.y);await m.down();await m.move((s.a.x+s.b.x)/2,(s.a.y+s.b.y)/2+34,{steps:3});await wait(120);await pic('cable','2');await m.move(s.b.x,s.b.y+34,{steps:4});await m.up()}
else if(s.c){await m.move(s.c[0].x,s.c[0].y);await m.down();for(const q of s.c)await m.move(q.x,q.y);await m.up()}
else if(s.t==='boot')await m.click(s.b.x,s.b.y);else break;await wait(120)}
console.log('build',(Date.now()-t0)/1000,'s',JSON.stringify(await st()).slice(0,80),'steps',li,'streak',await p.evaluate(()=>Bench.best));
await p.waitForFunction(()=>UI.ui==='launch',null,{timeout:8000});await wait(400);await shot('b1');await p.click('[data-a=launch]');await p.waitForFunction(()=>Show.t>3.5&&Show.D,null,{timeout:30000});await shot('b2');await p.waitForFunction(()=>Show.t>11,null,{timeout:60000});await shot('b3');await act('showskip');await p.waitForFunction(()=>document.querySelector('#show .tot.in'),null,{timeout:40000});await p.click('[data-a=showdone]');await wait(700);await shot('b4');await p.click('#modal .go');await wait(700);await shot('b5');
await p.hover('#mk');await m.down();await wait(5000);await m.up();console.log(await p.evaluate(()=>JSON.stringify({cash:S.cash,rp:S.rp,made:S.st.hand,lines:S.lines,want:S.pr[0].want})));await shot('b6');
await act('tab','hq');await wait(500);await shot('b7');await act('hfull');await wait(500);await shot('b8');await act('tab','research');await wait(500);await act('trTab','phone');await wait(500);await shot('b9');
await act('goto','prod','fac');await wait(200);await shot('c0');await act('goto','prod','bank');await wait(200);await shot('c1');await act('goto','world','shop');await wait(200);await shot('c2');await act('settings');await wait(300);await shot('c3');await act('wipe');await act('wipe2');await wait(500);console.log('after reset',await p.evaluate(()=>S.cash+' '+S.st.b));
await b.close();srv.close()})().catch(e=>{console.log('ERR',e.message.slice(0,500));process.exit(1)});
