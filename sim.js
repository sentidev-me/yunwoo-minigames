const blocks=[[-7,-6],[7,6],[7,-6],[-7,6],[-3,0],[3,0]]
const stats=[
 {name:'레인저',speed:8,delay:.32,damage:1,cost:0},
 {name:'검객',speed:10,delay:.37,damage:2,range:3.95,cost:30},
 {name:'몽둥이 전사',speed:8.8,delay:.8,damage:3,range:3.45,cost:50}
]
function reset(roles=[0,0]){return {p:[0,1].map(i=>({role:roles[i],x:0,z:i?-11:11,h:5,n:0,c:0,a:i?Math.PI:0,hit:0,stride:0})),b:[],wait:1.5,w:-1}}
function wall(x,z,r){return Math.max(Math.abs(x),Math.abs(z))>14-r||blocks.some(([a,b])=>Math.abs(x-a)<1.45+r&&Math.abs(z-b)<1.45+r)}
function hurt(s,i,amount){
 const q=s.p[1-i];q.hit=.16;q.h-=amount
 if(q.h>0)return false
 s.p[i].n++
 if(s.p[i].n===3){s.w=i;q.h=0;return true}
 let scores=s.p.map(p=>p.n)
 Object.assign(s,reset(s.p.map(p=>p.role)))
 s.p.forEach((p,j)=>p.n=scores[j])
 return true
}
function step(s,k,d){
 if(s.w>=0)return
 if(s.wait>0){s.wait-=d;return}
 for(let i=0;i<2;i++){
 let p=s.p[i],q=s.p[1-i],m=k[i]||0,u=!!(m&8)-!!(m&4),v=!!(m&2)-!!(m&1),weapon=stats[p.role],f=(i?-1:1)*d*weapon.speed/(Math.hypot(u,v)||1)
 function ok(x,z){return !wall(x,z,.84)&&Math.hypot(x-q.x,z-q.z)>1.9}
 if(ok(p.x+u*f,p.z))p.x+=u*f
 if(ok(p.x,p.z+v*f))p.z+=v*f
 p.stride=u||v?p.stride+d*15:0
 p.a=Math.atan2(q.x-p.x,p.z-q.z)
 p.c-=d;p.hit-=d
 if(m&16&&p.c<=0){
 p.c=weapon.delay
 if(!p.role)s.b.push({x:p.x,z:p.z,u:Math.sin(p.a)*25,v:-Math.cos(p.a)*25,i})
 else if(Math.hypot(p.x-q.x,p.z-q.z)<=weapon.range){
 let clear=true
 for(let t=.05;t<1;t+=.05)if(wall(p.x+(q.x-p.x)*t,p.z+(q.z-p.z)*t,0))clear=false
 if(clear&&hurt(s,i,weapon.damage))return
 }
 }}
 for(let b of s.b){
 b.x+=b.u*d;b.z+=b.v*d
 if(wall(b.x,b.z,.12)){b.dead=true;continue}
 let q=s.p[1-b.i]
 if(Math.hypot(q.x-b.x,q.z-b.z)<1.05){b.dead=true;if(hurt(s,b.i,1))return}
 }
 s.b=s.b.filter(b=>!b.dead)
}
if(typeof module!='undefined')module.exports={reset,step}
function botInput(s,d){
 if(s.wait>0||s.w>=0){s.bot=null;return 0}
 const ai=s.bot??={think:0,fire:.65,move:0,turn:0,side:1}
 const [target,p]=s.p
 ai.fire-=d;ai.turn-=d
 if((ai.think-=d)>0)return ai.move
 ai.think=.18
 if(ai.turn<=0){ai.side*=-1;ai.turn=1.1+Math.random()*1.4}
 function clear(x,z){
  for(let t=0;t<1;t+=.016){
   let u=x+(target.x-x)*t,v=z+(target.z-z)*t
   if(blocks.some(([a,b])=>Math.abs(u-a)<1.65&&Math.abs(v-b)<1.65))return false
  }
  return true
 }
 const sight=clear(p.x,p.z),dx=target.x-p.x,dz=target.z-p.z,dist=Math.hypot(dx,dz)
 let u=0,v=0
 if(!sight||p.role&&dist>3){
  // Search reachable positions for the shortest route to a firing lane.
  const queue=[[p.x,p.z,0,0]],seen=new Set()
  for(let j=0;j<queue.length;j++){
   let [x,z,firstX,firstZ]=queue[j]
   if(clear(x,z)&&(!p.role||Math.hypot(x-target.x,z-target.z)<2.8)){u=firstX;v=firstZ;break}
   for(let [a,b] of [[0,1],[1,0],[-1,0],[0,-1]]){
    let nx=x+a*1.5,nz=z+b*1.5,key=Math.round(nx*10)+','+Math.round(nz*10)
    if(seen.has(key)||Math.max(Math.abs(nx),Math.abs(nz))>13.15)continue
    seen.add(key)
    if(blocks.some(([h,k])=>Math.abs(nx-h)<2.3&&Math.abs(nz-k)<2.3))continue
    queue.push([nx,nz,j?firstX:a,j?firstZ:b])
   }
  }
 }else if(dist>(p.role?2.45:12)){u=dx;v=dz}
 else if(Math.random()<.46){
  u=dz*ai.side;v=-dx*ai.side
 }
 let limit=Math.max(Math.abs(u),Math.abs(v))*.45
 ai.move=(u>limit?4:u< -limit?8:0)|(v>limit?1:v< -limit?2:0)
 if(sight&&(!p.role||dist<=stats[p.role].range)&&ai.fire<=0){ai.fire=.45+Math.random()*.35;return ai.move|16}
 return ai.move
}

