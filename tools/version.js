// Writes version.json: a list of the game's files with their fingerprints. The Windows app uses it to update itself. Run before every push.
const fs=require('fs'),path=require('path'),c=require('crypto'),R=path.join(__dirname,'..'),out={};
const list=['index.html','style.css','sw.js','app.webmanifest',...['js','lib','icons','fonts'].flatMap(d=>fs.readdirSync(path.join(R,d)).filter(f=>/\.(js|png|woff2)$/.test(f)).map(f=>d+'/'+f))].sort();
for(const f of list)out[f]=c.createHash('sha256').update(fs.readFileSync(path.join(R,f))).digest('hex');
const id=c.createHash('sha256').update(JSON.stringify(out)).digest('hex').slice(0,12);let old={};try{old=JSON.parse(fs.readFileSync(path.join(R,'version.json')))}catch{}
if(old.id===id)console.log('no change',id);else{fs.writeFileSync(path.join(R,'version.json'),JSON.stringify({id,time:Date.now(),files:out},null,1)+'\n');console.log('version',id,list.length,'files')}
