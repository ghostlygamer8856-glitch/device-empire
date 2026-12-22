// Plays the economy with virtual time: node tools/pace.js HOURS REBIRTHS
const fs=require('fs'),d=__dirname+'/../site/js/';let T=1.8e12;Date.now=()=>T;
const src=['data','econ','tree'].map(f=>fs.readFileSync(d+f+'.js','utf8')).join('\n');
const H=+process.argv[2]||3;
new Function('H','setT','addT','clamp_','clamp','onResearchHook','document','ic_','money','dur','esc','window',src+`
;globalThis.onResearch=n=>{S.pr.forEach(refreshProduct);if(n.next&&n.next>S.era){S.era=n.next;S.eraAt=now();log('ERA '+S.era)}};
const t0=now(),el=()=>((now()-t0)/60000).toFixed(0)+'m';const log=m=>console.log(el().padStart(6),m.padEnd(10),'cash',fmt(S.cash),'net/s',fmt(NET),'rp',fmt(S.rp),'rp/s',fmt(rps()),'share',(VIEW.share*100|0)+'%','lines',S.lines.join(','),'load',(S.load||0).toFixed(2),'res',Object.keys(S.res).length,'brand',S.brand|0,'reg',Object.keys(S.reg).length);
let nextB=now()+90e3,nm=now()+120e3,last=now();const need=e=>{const k=Tree.nodes.find(n=>n.next===e+1);if(!k)return new Set;const s=new Set,g=n=>{if(s.has(n.id))return;s.add(n.id);n.req.forEach(r=>g(Tree.by[r]))};g(k);return s};
function launch(m){const parts=defParts(m.k,m.e),os=HASOS[m.k]?defOS(m.e):null,apps=os?defApps(m.e,os):[],j=judge(m.k,m.e,parts,.88,os,apps);let p=live().find(x=>x.mid===m.id);if(!p){if(live().length>=maxProducts())S.pr.splice(S.pr.indexOf(live().sort((a,b)=>a.want*a.price-b.want*b.price)[0]),1);p={id:S.pid++,mid:m.id,ver:0,stock:0,sold:0,rev:0,made:0,want:0};S.pr.push(p)}Object.assign(p,{name:m.n,parts,os,apps,q:.88,pf:1.1,hype:1,at:now(),ver:p.ver+1});refreshProduct(p);const f=!S.mus[m.id];S.mus[m.id]=.88;S.rp+=RPU()*(f?1.6:.5)*.88+RPU()*.5*j.score/60;S.st.l++;S.st.best=Math.max(S.st.best||0,j.score);market();earn(Math.max(3,p.want*24)*p.price*.5*revMul())}
for(let i=0;i<H*3600/2;i++){setT(2);simulate(2);Tree.tick();jobsTick();if(i%2===0)rivalsTick();
 if(now()>nextB){const c=MODELS.filter(m=>hasModel(m.id)&&m.e===S.era);const n=c.filter(m=>!S.mus[m.id]).sort((a,b)=>CATW[b.k]*b.v-CATW[a.k]*a.v)[0]||c.sort((a,b)=>((live().find(x=>x.mid===a.id)||{}).at||0)-((live().find(x=>x.mid===b.id)||{}).at||0))[0];if(n)launch(n);nextB=now()+240e3}
 if(now()>nm){earn(U(S.era)*6+income()*45);S.rp+=RPU()*.6;S.rare+=4;nm=now()+150e3}
 if(i%4===0){while(S.lines.length<maxLines())S.lines.push(Math.max(1,Math.min(...S.lines)-2));
 const li=S.lines.map((l,i)=>i).filter(i=>!jobFor('line',i)).sort((a,b)=>lineCost(a)-lineCost(b))[0];if(S.load>.9&&li!=null&&S.jobs.length<crews()&&lineCost(li)<S.cash*.7){S.cash-=lineCost(li);addJob('line',li,lineSec(li))}
 STAFF.forEach(t=>{if(staffCost(t.k)<S.cash*.2){S.cash-=staffCost(t.k);S.staff[t.k]=sf(t.k)+1}});
 if(has('regions'))REGIONS.forEach(r=>{if(!S.reg[r.k]&&r.e<=S.era&&r.c<S.cash*.6&&S.jobs.length<crews()&&!jobFor('region',r.k)){S.cash-=r.c;addJob('region',r.k,r.s)}else if(S.reg[r.k]&&has('stores')&&storeCost(r.k)<S.cash*.2&&S.jobs.length<crews()&&!jobFor('store',r.k)){S.cash-=storeCost(r.k);addJob('store',r.k,storeSec(r.k))}});
 const o=S.hq.t;if(OFFICE[o+1]&&S.era>=o+1&&officeCost(o)<S.cash*.4&&!jobFor('hq',0)&&S.jobs.length<crews()){S.cash-=officeCost(o);addJob('hq',0,officeSec(o))}
 if(S.labs.length<Tree.slots()){const N=need(S.era),av=Tree.nodes.filter(n=>Tree.available(n)&&Tree.afford(n)&&n.e<=S.era);av.sort((a,b)=>(N.has(b.id)?1:0)-(N.has(a.id)?1:0)||Tree.cost(a).rp-Tree.cost(b).rp);if(av[0]&&(N.has(av[0].id)||S.rp>Tree.cost(av[0]).rp*2))Tree.start(av[0].id)}}
 if(now()-last>15*60e3){last=now();log('')}}
log('END')`)(H,(s)=>{T+=s*1000},0,(v,a,b)=>Math.max(a,Math.min(b,v)),(v,a,b)=>Math.max(a,Math.min(b,v)),0,{querySelector:()=>null,addEventListener(){}},()=>'',x=>x,x=>x,x=>x,{addEventListener(){}});
