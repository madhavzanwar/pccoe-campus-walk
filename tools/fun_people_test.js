// The three funny people through the real game loop with a made-up clock. Use: shot.py '["start",{"js":"@fun_people_test.js"}]'
(async()=>{const G=__g,me=G.me,key=G.key,{hypot,abs,atan2,min,max,random}=Math,[vl,te,ms]=window.__funPeople,out={};if(!document.getElementById('start').hidden)document.getElementById('play').click();
const real=performance.now.bind(performance),draw=G.R.render;G.R.setAnimationLoop(null);G.R.render=()=>{};let T=real();performance.now=()=>T;// the clock never goes back
const quiet=()=>{for(const k in key)key[k]=0},f=dt=>{T+=dt*1000;G.tick()},go=(s,c)=>{for(let t=0;t<s;t+=.04){f(.04);c?.()}},put=(x,y)=>{me.x=x;me.y=y},D=a=>hypot(me.x-a.x,me.y-a.y);
const words=()=>[...document.querySelectorAll('#bubbles div')].map(e=>e.textContent),box=()=>document.getElementById('talk'),answer=i=>{const t=box().querySelector('p').textContent;box().querySelectorAll('button')[i].click();return t};
quiet();G.mode('walk');
// far away: hidden, and what it costs
put(-60,150);go(1);out.farHidden=[vl,te,ms].map(p=>!p.P.g.visible);{const a=real();for(let i=0;i<20000;i++)for(const p of[vl,te,ms])p.update(.016);out.farCostMicroseconds=+((real()-a)/20).toFixed(2)}
// vlogger
{const a=vl.P.a,b=document.getElementById('vlogbtn'),r=[];put(a.x+8,a.y-8);const seen=new Set();go(40,()=>words().forEach(w=>seen.add(w)));out.vlogLinesIn40s=seen.size;const x0=a.x,y0=a.y;let mv=0;go(20,()=>mv=max(mv,hypot(a.x-x0,a.y-y0)));out.vlogWalked=+mv.toFixed(1);
 for(let i=0;i<3;i++){put(a.x+25,a.y-25);go(1.5);put(a.x+1.3,a.y-1.8);go(.6);r.push([!b.hidden,words()[0]]);b.click();if(!box()){r.push('NO BOX');continue}const n=box().querySelectorAll('button').length;answer(i);go(.3);r.push([n,words().join('|')])}out.vlogger=r}
// teacher
{const a=te.P.a,r=[];for(const m of['walk','ride','walk','walk']){G.mode(m);put(a.x+30,a.y+30);go(12);G.mode(m);const w=new Set(),st={};const t=[a.x+Math.cos(a.f)*3,a.y+Math.sin(a.f)*3];put(...t);me.v=0;let tr=0,far=0,x=a.x,y=a.y;go(9,()=>{st[te.state]=(st[te.state]||0)+.04;words().forEach(q=>w.add(q));if(m==='walk'&&te.state==='follow')me.x+=.03*Math.cos(a.f),me.y+=.03*Math.sin(a.f);far=max(far,hypot(a.x-x,a.y-y))});for(const k in st)st[k]=+st[k].toFixed(1);r.push([m,+D(a).toFixed(1),st,'moved '+far.toFixed(1),[...w]])}out.teacher=r;G.mode('walk')}
{const a=te.P.a;put(a.x+30,a.y+20);go(3);const still=G.bump.people.filter(p=>!p.q),l=[];go(45,()=>l.push([a.x,a.y]));const d=still.map(p=>[min(...l.map(q=>hypot(q[0]-p.x,q[1]-p.y))),p]).filter(q=>q[0]<1.2).map(([d,p])=>[+d.toFixed(2),+p.x.toFixed(1),+p.y.toFixed(1)]);out.teacherPath={from:l[0].map(x=>+x.toFixed(1)),len:+max(...l.map(q=>hypot(q[0]-l[0][0],q[1]-l[0][1]))).toFixed(1),standingPeopleNear:d}}
// mess man: ways round the tables found on a grid of .3 m
{const room=G.ROOMS.find(q=>q.id==='mess'),[X,Y]=room.c,g=.3,nx=room.w/g|0,ny=room.d/g|0,P=(i,j)=>[X-room.w/2+(i+.5)*g,Y-room.d/2+(j+.5)*g];
 const S=G.ctx.solids.filter(([a,b])=>abs((a[0]+b[0])/2-X)<=room.w/2&&abs((a[1]+b[1])/2-Y)<=room.d/2),hit=(x,y,r)=>S.some(([a,b])=>{const dx=b[0]-a[0],dy=b[1]-a[1],t=max(0,min(1,((x-a[0])*dx+(y-a[1])*dy)/(dx*dx+dy*dy||1)));return hypot(x-a[0]-dx*t,y-a[1]-dy*t)<r});
 const ok=[];for(let i=0;i<nx;i++)for(let j=0;j<ny;j++){const[x,y]=P(i,j);ok[i*ny+j]=abs(x-X)<room.w/2-.6&&abs(y-Y)<room.d/2-.6&&!hit(x,y,.48)}
 const cell=(x,y)=>{let b=-1,d=9;for(let q=0;q<ok.length;q++)if(ok[q]){const p=P(q/ny|0,q%ny),e=hypot(p[0]-x,p[1]-y);if(e<d){d=e;b=q}}return b};
 const way=(x,y,to)=>{const s=cell(x,y),pr=new Map([[s,-1]]),Q=[s];for(const q of Q){if(q===to)break;for(const n of[q+ny,q-ny,q%ny<ny-1?q+1:-1,q%ny?q-1:-1])if(ok[n]&&!pr.has(n)){pr.set(n,q);Q.push(n)}}if(!pr.has(to))return null;const l=[];for(let q=to;q!==-1;q=pr.get(q))l.unshift(P(q/ny|0,q%ny));return l};
 const a=ms.P.a,r=[];for(let w=0;w<5;w++){put(...room.out);G.enter(room);let t0=0;while(!box()&&t0<8){f(.04);t0+=.04}if(!box()){r.push('NO QUESTION');continue}const n=box().querySelectorAll('button').length,said=answer(w%3);const rep=box()?.querySelector('p').textContent;if(box())answer(0);
  const J=ms.jumps,ds=[],hold=[],L=new Set();let same=0,last='',gone=0,late=0,wall=0,left=0,stuck=0,tm=0;const fast=w===3,lines=[];
  for(let k=0;k<4;k++){let l;while(!l||l.length<18){let q;do q=random()*ok.length|0;while(!ok[q]);l=way(me.x,me.y,q)}
   for(const p of l){let t=0;while(hypot(p[0]-me.x,p[1]-me.y)>.16&&t<4){me.yaw=atan2(-(p[0]-me.x),p[1]-me.y);quiet();key.KeyW=1;key.ShiftLeft=fast?1:0;const x=me.x,y=me.y;f(.033);t+=.033;tm+=.033;if(t>.1&&hypot(me.x-x,me.y-y)<.02)hold.push(1);ds.push(D(a));if(hit(a.x,a.y,.2))wall++;const v=words()[0]||'';if(v&&v!==last){lines.push(tm);L.add(v);last=v}}if(t>=4)stuck++}quiet();go(1.5,()=>{tm+=.04;const v=words()[0]||'';if(v&&v!==last){lines.push(tm);L.add(v);last=v}});left=max(left,D(a))}
  // walk straight at him and through
  const x0=me.x,y0=me.y;ds.sort((p,q)=>p-q);let ax=a.x,ay=a.y,pass=0;me.yaw=atan2(-(a.x-me.x),a.y-me.y);key.KeyW=1;go(.7);quiet();pass=hypot(me.x-x0,me.y-y0);
  // back to the door
  const bk=way(me.x,me.y,cell(...room.start));for(const p of bk){let t=0;while(hypot(p[0]-me.x,p[1]-me.y)>.16&&t<4){me.yaw=atan2(-(p[0]-me.x),p[1]-me.y);key.KeyW=1;f(.033);t+=.033}if(t>=4)stuck++}quiet();go(.3);const bye=words().join('|');G.leave();go(.3);
  const gaps=lines.slice(1).map((t,i)=>t-lines[i]);r.push({answers:n,reply:rep?.slice(0,30),mid:+ds[ds.length>>1].toFixed(2),p95:+ds[ds.length*.95|0].toFixed(2),max:+ds.at(-1).toFixed(2),afterStop:+left.toFixed(2),jumps:ms.jumps-J,insideTable:wall,frames:ds.length,playerStuck:stuck,playerHeld:hold.length,lines:L.size,gap:[min(...gaps),max(...gaps)].map(x=>+x.toFixed(1)),pushThrough:+pass.toFixed(2),bye,after:words().join('|'),hiddenAfter:!ms.P.g.visible})}
 out.mess=r}
quiet();{const k=T-real();performance.now=()=>real()+k}G.R.render=draw;G.R.setAnimationLoop(G.tick);return JSON.stringify(out,null,1)})()
