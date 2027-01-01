// Two phones with a jittery link, each played by a bot that gives every kind of order. Both must hold the same battle throughout.
// node tests/in-step.js [seed] [minutes] [sab]   sab: spoil one phone's battle now and then, to see it repaired
const fs=require('fs'),d=__dirname+'/../';const src=['exact','data','story','sim','orders','net','modes','ai'].map(f=>fs.readFileSync(d+f+'.js','utf8')).join('\n');
const seed=+process.argv[2]||1,mins=+process.argv[3]||10,sab=process.argv[4]==='sab';let R=seed*999;const rnd=()=>{R=(R*16807)%2147483647;return R/2147483647};
let now=0;const q=[];let last=[0,0];
function phone(side){const G={speed:1,paused:false,acc:0};const M=new Function('G','hooks',`var S;const module=undefined;const beat=()=>{AI.run(S);S.step();S.ev=[]};${src};return{Sim,AI,Net,Orders,ORDERS,Do,U,B,set(s){S=s},get S(){return S}}`)(G);M.G=G;M.side=side;M.refused={};
 const lat=()=>15+rnd()*rnd()*150;
 const s=new M.Sim({skirmish:true,two:1,size:64,seed,rs:seed*3,map:['vale','fords','tors','weald'][seed%4],diff:0,relics:4,players:[{house:'mare',team:0,human:1,name:'a'},{house:'gild',team:1,human:1,name:'b'}]});s.me=side;M.set(s);M.at=0;M.rate=side?1:1.004;M.stalls=0;
 M.boot=()=>M.Net.start(side,m=>{last[side]=Math.max(now+lat(),last[side]);q.push([last[side],1-side,JSON.stringify(m)])},{fixed:s=>M.set(s),refused:w=>{M.refused[w]=(M.refused[w]||0)+1},stall:t=>{if(t)M.stalls++}});
 M.bot=()=>{const S=M.S,p=S.P[side];if(S.over)return;const as={move:(us,x,y,a)=>M.Do.move(us,x,y,a),attack:(u,e)=>M.Do.attack(u,e),gather:(u,k)=>M.Do.gather(u,k),farm:(u,f)=>M.Do.farms([u],f),build:(u,b)=>M.Do.build(u,b),place:(o,t,x,y,us)=>{M.Do.place(t,x,y,us,rnd()<.3);return''},queue:(b,i)=>M.Do.queue(b,i),trade:(o,r,b)=>M.Do.trade(r,b),bell:()=>M.Do.bell(1),allOut:()=>M.Do.bell(0),stop(){}};
  const px=new Proxy(S,{get:(t,k)=>as[k]||(typeof t[k]==='function'?t[k].bind(t):t[k]),set:()=>true});M.ai=M.ai||{at:0,mode:'build',wave:0,next:null,saving:0,tgt:null,bell:0,n:0};if(!p.none&&p.alive){const rs=S.rs;M.AI.think(px,p,M.ai);S.rs=rs}
  // odd orders of every kind
  const us=S.units.filter(u=>u.o===side),bs=S.blds.filter(b=>b.o===side),pk=a=>a[rnd()*a.length|0];if(!us.length||!bs.length)return;const r=rnd();const some=us.filter(()=>rnd()<.1);
  if(r<.015)M.Do.explore(us.filter(u=>u.t==='scout'),rnd()<.8);else if(r<.022)M.Do.patrol(some,rnd()*64,rnd()*64);else if(r<.026)M.Do.stop(some);else if(r<.03)M.Do.stance(some,rnd()*3|0);else if(r<.036)M.Do.form(some,rnd()*3|0);else if(r<.06)M.Do.garrison(some,pk(bs));else if(r<.09)M.Do.leave(pk(bs));else if(r<.12)M.Do.rally(pk(bs),rnd()*64,rnd()*64,0);else if(r<.15)M.Do.bring(some);else if(r<.18){const b=pk(bs);M.Do.wall('palisade',[[b.x-2,b.y],[b.x-2,b.y+1],[b.x-2,b.y+2]],some)}else if(r<.2){const b=bs.find(b=>b.q.length);if(b)M.Do.unqueue(b,0,b.q[0].id)}else if(r<.205&&bs.length>12)M.Do.raze(pk(bs.filter(b=>b.t!=='hall'))||bs[0]);else if(r<.22)M.Do.stop(some);else if(r<.225)M.Net.pace(rnd()<.5?1:0);else if(r<.235)M.Net.out.push([pk(['move','place','queue','x','__proto__','gather']),rnd()*99,null,'zz']);
  else if(r<.25){const m=us.find(u=>u.t==='monk'),l=S.relics.find(r=>!r.in&&!r.by);if(m&&l)M.Do.relic(m,l.id)}};
 return M}
const P=[phone(0),phone(1)];P.forEach(p=>p.boot());let bad=0,cmp=0;const H=[new Map(),new Map()];P.forEach((p,i)=>{const o=p.Net.sum;p.Net.sum=function(s){const h=o.call(this,s);H[i].set(this.f,h);if(H[1-i].has(this.f)){cmp++;if(H[1-i].get(this.f)!==h)bad++}return h}});
let t0=Date.now(),nb=[0,0],sabs=0;while(P[0].S.t<mins*60&&!(P[0].S.over&&P[1].S.over)&&Date.now()-t0<50000){now+=4;for(let i=0;i<q.length;i++)if(q[i][0]<=now){const[,to,m]=q.splice(i--,1)[0],x=JSON.parse(m);x[0]==='fix'?P[to].Net.gotFix(x[1]):P[to].Net.get(x)}
 for(const p of P)if(now>=p.at){const dt=12+rnd()*12+(rnd()<.002?400:0);p.at=now+dt;p.Net.tick(Math.min(.1,dt*p.rate/1000));if(now>nb[p.side]){nb[p.side]=now+700;p.bot()}if(p.G.paused&&rnd()<.01)p.Net.pace(1)}
 if(sab&&rnd()<.00002){sabs++;const u=P[1].S.units[0];if(u)u.hp-=1}}
console.log({seed,t:P.map(p=>p.S.t|0),real:now/1000|0,f:P.map(p=>p.Net.f),compared:cmp,bad,sabs,fixes:P.map(p=>p.Net.fixes),lead:P.map(p=>p.Net.lead),stalls:P.map(p=>p.stalls),over:P[0].S.over,pop:P[0].S.P.map(p=>p.pop+'/a'+p.age),refused:P[0].refused});
if(bad>(sab?sabs:0)||!cmp){console.log('NOT IN STEP');process.exit(1)}
