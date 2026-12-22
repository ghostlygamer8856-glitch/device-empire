// Finds names declared at top level in more than one script (they share one scope).
const fs=require('fs'),d=__dirname+'/../js/',acorn=(()=>{try{return require(__dirname+'/../node_modules/acorn')}catch(e){return null}})();
const files=fs.readdirSync(d).filter(f=>f.endsWith('.js')).map(f=>f.slice(0,-3)),seen={};
for(const f of files){const src=fs.readFileSync(d+f+'.js','utf8');const names=new Set();if(acorn){const pat=n=>n.type==='Identifier'?names.add(n.name):n.type==='ObjectPattern'?n.properties.forEach(p=>pat(p.value)):0;acorn.parse(src,{ecmaVersion:2022}).body.forEach(n=>{if(n.type==='VariableDeclaration')n.declarations.forEach(x=>pat(x.id));else if(n.id)names.add(n.id.name)})}names.forEach(n=>{(seen[n]=seen[n]||[]).push(f)})}
if(!acorn)console.log('no acorn');for(const n in seen)if(seen[n].length>1)console.log(n,seen[n].join(','));

// The command and screen objects are merged into A and UI, where a repeated name silently replaces the first one.
const OKAY=['news_','ypost','ycust','tab','goto']; // replaced on purpose
if(acorn){const objs={},merge=[];for(const f of files){acorn.parse(fs.readFileSync(d+f+'.js','utf8'),{ecmaVersion:2022}).body.forEach(n=>{if(n.type==='VariableDeclaration')n.declarations.forEach(x=>{if(x.init&&x.init.type==='ObjectExpression'&&x.id.name)objs[x.id.name]=x.init.properties.filter(q=>q.key).map(q=>q.key.name||q.key.value)});if(n.type==='ExpressionStatement'){const e=n.expression;(e.type==='SequenceExpression'?e.expressions:[e]).forEach(c=>{if(c.type==='CallExpression'&&c.callee.property&&c.callee.property.name==='assign'&&c.arguments.length>2&&c.arguments.every(a=>a.type==='Identifier'))merge.push(c.arguments.map(a=>a.name))})}})}
if(!merge.length)console.log('no merged objects found');for(const m of merge){const by={};for(const o of m)for(const k of objs[o]||[])(by[k]=by[k]||[]).push(o);for(const k in by)if(by[k].length>1&&!OKAY.includes(k))console.log('replaced in '+m[0]+':',k,by[k].join(', '))}}
