(async()=>{
// The canteen on the ground floor of Girls hostel no. 2. Run on the loaded game page; gives back JSON, "wrong" must be empty.
const G=window.__g,me=G.me,wrong=[],ok=(v,n)=>{if(!v&&wrong.length<20)wrong.push(n);return v};
const M=await import(new URL('fun/money.js',location.href)),T=await import(new URL('fun/talk.js',location.href)),bag=T.bag,r=G.ROOMS.find(q=>q.id==='gcan'),[X,Y]=r.c,mod=G.mods.find(m=>m.room==='gcan');
if(!document.getElementById('start').hidden)document.getElementById('play').click();
const frame=async dt=>{if(window.__tick){window.__skip=true;window.__tick(dt)}else await new Promise(requestAnimationFrame)};
const near=(x,y,d)=>G.ctx.solids.some(([a,b])=>{const dx=b[0]-a[0],dy=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*dx+(y-a[1])*dy)/(dx*dx+dy*dy||1)));return Math.hypot(x-a[0]-dx*t,y-a[1]-dy*t)<d});
// walk with the W key to a point; true when there
const to=async(p,dt,max=40)=>{let t=0;while(Math.hypot(p[0]-me.x,p[1]-me.y)>.3){if((t+=dt)>max)break;if(T.talking())T.close();me.yaw=Math.atan2(-(p[0]-me.x),p[1]-me.y);G.key.KeyW=true;await frame(dt)}G.key.KeyW=false;await frame(dt);return Math.hypot(p[0]-me.x,p[1]-me.y)<.6};
// a way on foot found on a grid, from the campus road to the door
const way=(s,e)=>{const S=1,k=(x,y)=>x+','+y,from=new Map([[k(0,0),null]]),q=[[0,0]];const P=(i,j)=>[s[0]+i*S,s[1]+j*S];while(q.length&&from.size<30000){const[i,j]=q.shift(),p=P(i,j);if(Math.hypot(p[0]-e[0],p[1]-e[1])<1){const l=[e];for(let c=[i,j];c;c=from.get(k(...c)))l.unshift(P(...c));return l}
  for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const n=[i+a,j+b];if(from.has(k(...n)))continue;const free=[.25,.5,.75,1].every(f=>{const x=p[0]+a*f,y=p[1]+b*f;return![[0,0],[.75,0],[-.75,0],[0,.75],[0,-.75]].some(d=>G.within(x+d[0],y+d[1],1.7))&&!near(x,y,.6)&&!(G.ctx.low?.(x,y)<-.05)});if(free){from.set(k(...n),[i,j]);q.push(n)}}}return null};
const button=(q,t)=>[...document.querySelectorAll(q+' button')].find(b=>b.textContent.includes(t));
G.setTime(0);G.mode('walk');G.leave();if(G.match)G.endMatch();
const road=G.ctx.ROAD.main,start=road.reduce((a,b)=>Math.hypot(a[0]-r.out[0],a[1]-r.out[1])<Math.hypot(b[0]-r.out[0],b[1]-r.out[1])?a:b),path=way(start,r.out),out={road:start.map(Math.round),door:r.out.map(v=>+v.toFixed(1))};
ok(path,'no way from the road');
for(const fps of[60,20]){G.leave();[me.x,me.y]=start;let done=0;for(const p of path||[]){if(!await to(p,1/fps,12))break;done++}ok(path&&done===path.length,'stuck on the way at '+fps+' fps '+[me.x,me.y].map(Math.round));out['walk'+fps]=done+'/'+path?.length;
  for(let i=0;i<20;i++)await frame(.05);const b=button('#door','Canteen');ok(b,'no door button at '+fps);b?.click();await frame(1/fps);ok(G.room===r,'not inside at '+fps);if(fps===20&&G.room!==r)G.enter(r)}
// round every table
const TX=[-5.6,-2.7,2.7,5.6],ROW=[-4.6,-1.6,1.55],COL=[-6.8,-4.15,-1.4,0,1.4,4.15,6.8],rects=TX.flatMap(x=>[-3,-.2].map(y=>[X+x-.56,Y+y-.9,X+x+.56,Y+y+.9]));let into=0,legs=0,made=0;
const inT=()=>{if(rects.some(q=>me.x>q[0]&&me.x<q[2]&&me.y>q[1]&&me.y<q[3]))into++};
for(const fps of[60,20]){G.enter(r);const P=[];ROW.forEach((y,j)=>{(j%2?[...COL].reverse():COL).forEach(x=>P.push([x,y]))});for(const x of COL.filter(x=>x))P.push([x,1.55],[x,-4.6],[x,1.55]);
  P.unshift([0,-4.6]);P.push([0,1.55],[0,-4.1]);for(const[x,y]of P){legs++;const g=await to([X+x,Y+y],1/fps,15);inT();if(g)made++;else ok(false,'stuck in the room at '+fps+' fps, going to '+[x,y]+' at '+[me.x-X,me.y-Y].map(v=>v.toFixed(1)))}}
// push into every table and the counter: nothing may be passed through
for(const q of rects){const cx=(q[0]+q[2])/2,cy=(q[1]+q[3])/2;for(const[x,y,a]of[[cx,q[1]-.4,0],[cx,q[3]+.4,Math.PI],[q[0]-.4,cy,-Math.PI/2],[q[2]+.4,cy,Math.PI/2]]){me.x=x;me.y=y;me.yaw=a;G.key.KeyW=true;for(let i=0;i<15;i++){await frame(.05);inT()}G.key.KeyW=false}}
ok(!into,'walked into a table');me.x=X;me.y=Y+1.8;me.yaw=0;G.key.KeyW=true;for(let i=0;i<30;i++)await frame(.05);G.key.KeyW=false;ok(me.y<Y+2.7,'walked through the counter');Object.assign(out,{legs:made+'/'+legs,intoTable:into});
// buying
const heard={};const hear=e=>heard[e.detail]=(heard[e.detail]||0)+1;addEventListener('campus',hear);let bought=0,items=0;
M.earn(1000,'test money');
for(const s of mod.play){[me.x,me.y]=[s.x,s.y];for(let i=0;i<12;i++)await frame(.05);ok(button('#door',s.label),'no button for '+s.label);
  G.startMatch(s);const names=[...document.querySelectorAll('#game button')].map(b=>b.textContent).filter(t=>t.includes('coins')).map(t=>t.split(', +')[0]/* the energy on a button changes after a meal */);
  for(const t of names){items++;const cost=+t.match(/(\d+) coins/)[1],b=button('#game',t),c=bag.coins,n=bag.log.length;bag.energy=20;b.dispatchEvent(new MouseEvent('click',{detail:1,bubbles:true}));b.dispatchEvent(new MouseEvent('click',{detail:2,bubbles:true}));
    /* the chips joke: sold out now and then, nothing taken, ask again */if(bag.coins===c&&bag.log.length===n)b.click();/* a job can pay a reward at the same moment, so only the money going out is counted */const paid=bag.log.slice(0,bag.log.length-n).filter(l=>l.n<0);if(ok(paid.length===1&&paid[0].n===-cost,'paid wrong for '+t)&&ok(bag.energy>20,'no energy from '+t))bought++}
  const all=bag.coins;M.lose(all,'test');for(const t of names){bag.energy=20;const n=bag.log.length;button('#game',t).click();ok(bag.coins===0&&bag.energy===20&&bag.log.length===n,'poor but got '+t)}M.earn(all,'test money');
  button('#game','Back to campus').click();ok(!G.match,'menu did not close')}
removeEventListener('campus',hear);ok(heard.coffee&&heard.food,'coffee or food job not told');ok(bag.coins>=0&&bag.coins===bag.earned-bag.spent,'money sums');Object.assign(out,{bought:bought+'/'+items,jobs:heard});
// out and in again, 20 times
let good=0;for(let n=0;n<20;n++){if(!G.room){G.leave();[me.x,me.y]=r.out;for(let i=0;i<8;i++)await frame(.05);button('#door','Canteen')?.click();await frame(.05)}if(!ok(G.room===r,'could not go in, time '+n))break;
  [me.x,me.y]=[X+(n%5-2)*.6,Y-4.6+(n%3)*.3];for(let i=0;i<8;i++)await frame(.05);const b=button('#door','Go outside');if(!ok(b,'no way out button'))break;b.click();await frame(.05);
  const p=[me.x,me.y];let free=0;for(let i=0;i<8;i++){[me.x,me.y]=p;for(let k=0;k<12;k++)G.move(Math.cos(i*Math.PI/4)*.15,Math.sin(i*Math.PI/4)*.15);if(Math.hypot(me.x-p[0],me.y-p[1])>1)free++}[me.x,me.y]=p;
  if(ok(!G.room&&!G.within(p[0],p[1],1.7)&&!near(p[0],p[1],.5)&&free>=5,'bad place outside '+p.map(v=>v.toFixed(1))+' free '+free))good++}
out.outside=good+'/20';out.hidden={roomWhenOutside:!r.g.visible};me.x=200;me.y=300;for(let i=0;i<8;i++)await frame(.05);out.hidden.frontWhenFar=ok(!mod.test.out.visible&&!r.g.visible,'drawn when far');
window.__skip=false;out.wrong=wrong;return JSON.stringify(out)})()
