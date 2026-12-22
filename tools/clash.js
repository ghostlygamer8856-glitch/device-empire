// Finds names declared at top level in more than one script (they share one scope).
const fs=require('fs'),d=__dirname+'/../docs/js/',acorn=(()=>{try{return require(__dirname+'/../node_modules/acorn')}catch(e){return null}})();
const files=['data','kit','models','dev_phones','dev_big','dev_small','econ','tree','caps','bench','hq','show','game'],seen={};
for(const f of files){const src=fs.readFileSync(d+f+'.js','utf8');const names=new Set();if(acorn){const pat=n=>n.type==='Identifier'?names.add(n.name):n.type==='ObjectPattern'?n.properties.forEach(p=>pat(p.value)):0;acorn.parse(src,{ecmaVersion:2022}).body.forEach(n=>{if(n.type==='VariableDeclaration')n.declarations.forEach(x=>pat(x.id));else if(n.id)names.add(n.id.name)})}names.forEach(n=>{(seen[n]=seen[n]||[]).push(f)})}
if(!acorn)console.log('no acorn');for(const n in seen)if(seen[n].length>1)console.log(n,seen[n].join(','));
