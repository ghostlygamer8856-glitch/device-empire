const {chromium}=require('playwright'),srv=require('./serve')(8310),O='/tmp/claude-0/s/076543610846/scratchpad/show/';require('fs').mkdirSync(O,{recursive:true});
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:390,height:780}});p.on('pageerror',e=>console.log('ERR',e.message,(e.stack||'').split('\n')[1]));p.on('console',m=>{if(m.type()==='error'||m.type()==='warning')console.log('LOG',m.text().slice(0,200))});
await p.goto('http://localhost:8310/');await p.waitForFunction(()=>window.document.body.dataset.ui==='home',{timeout:40000}).catch(()=>console.log('never home'));await p.waitForTimeout(1500);await p.screenshot({path:O+'home.png'});
await p.evaluate(()=>{UI.close();S.brandName='ZONKTECH';});
if(process.argv[2]!=='quick'){}
for(const tier of [0,5]){await p.evaluate(t=>{const M=MOD.phone4;stage({type:M.k,e:M.e,opt:{f:0,logo:'ZONKTECH'},name:'Slab Pro',brand:'ZONKTECH',line:'The aluminum slab with thin bezels',scores:[['8.1','The Teardown'],['7.9','Gadget Weekly'],['8.8','Buyer Buddy']],total:83,tier:t,done(){UI.home('bench')}});window.__f=Bench.frame;Bench.frame=()=>{};window.step=(T)=>{while(Show.t<T)Show.frame(.05)}},tier);
for(const T of [3.2,8.2,9.15,10.9,14.5,18]){await p.evaluate(T=>{step(T);Bench.r.render(Show.s,Bench.cam)},T);await p.screenshot({path:O+`s${tier}_${T}.png`});}
await p.evaluate(()=>{Bench.frame=__f;Show.end()});}
await b.close();srv.close()})();
