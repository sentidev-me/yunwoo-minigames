const {reset,step}=require('./sim'),http=require('http'),fs=require('fs')
let roles=[0,0],s=reset(roles),ids=['',''],times=[0,0],keys=[0,0],votes=[false,false]
setInterval(()=>{for(let i=0;i<2;i++){let age=Date.now()-times[i];if(age>400)keys[i]=0;if(ids[i]&&age>6000){ids[i]='';s=reset(roles);votes=[false,false]}}
if(ids.every(Boolean))step(s,keys,1/60)},1000/60)
http.createServer((r,res)=>{
res.setHeader('Cache-Control','no-store')
let url=new URL('http://localhost'+r.url),a=url.searchParams,id=a.get('id')
if(url.pathname==='/play'&&r.method==='POST'&&/^[a-f0-9]{24}$/.test(id)){
let i=ids.indexOf(id)
if(i<0)i=ids.indexOf('')
if(i>=0){if(!ids[i]){roles[i]=[1,2].includes(+a.get('role'))?+a.get('role'):0;s=reset(roles)}ids[i]=id;times[i]=Date.now();keys[i]=Number(a.get('k'))&31
if(a.has('exit'))times[i]=0
if(s.w>=0&&a.has('again'))votes[i]=true
if(votes.every(Boolean)){s=reset(roles);votes=[false,false]}}
return res.end(JSON.stringify({i,s,ready:ids.every(Boolean)}))}
let file={'/squish.html':'squish.html','/jump.html':'jump.html','/piano.html':'piano.html','/chat-worker.js':'chat-worker.js','/dictionary.js':'dictionary.js','/MPL-2.0.txt':'MPL-2.0.txt','/english.html':'english.html','/rope.html':'rope.html','/rope.png':'rope.png','/':'games.html','/games.html':'games.html','/games.js':'games.js','/index.html':'index.html','/arcade.html':'arcade.html','/APEX-DRIVE.html':'APEX-DRIVE.html','/drive.webp':'drive.webp','/duel.webp':'duel.webp','/space.webp':'space.webp','/sim.js':'sim.js','/three.min.js':'three.min.js'}[url.pathname]
if(typeof file!=='string'){res.writeHead(404);return res.end()}
res.setHeader('Content-Type',file.endsWith('txt')?'text/plain; charset=utf-8':file.endsWith('png')?'image/png':file.endsWith('webp')?'image/webp':file.endsWith('.html')?'text/html; charset=utf-8':file.endsWith('js')?'text/javascript':'text/html; charset=utf-8');res.end(fs.readFileSync(__dirname+'/'+file))
}).listen(8731,'0.0.0.0')


