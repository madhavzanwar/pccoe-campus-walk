// Nobody walks or rides through a person. The scooter brakes and stops, a walking player slides round people,
// and students look up, then step aside when there is room. All places in map metres (x = east, y = north).
// Two safe rules do the work: the player may never come closer than touching, and may always move away. So nobody gets stuck.
const FRONT=.9,BACK=.62,HALF=.34,BODY=.24; // scooter: nose, tail and half width from the rider; half width of a person
const {hypot,sin,cos,min,max,abs,atan2,sqrt,PI,random}=Math,clamp=(x,a,b)=>x<a?a:x>b?b:x,turn=(a,b,k)=>a+atan2(sin(b-a),cos(b-a))*min(1,k);
// g: {me, folk (walkers), still (standing), folkG, at(path,d), squads, solids, within, cam, room(), busy()}
export function bump(g){
  const{me,folk,still,folkG,at,squads,solids,within,cam}=g,stand=still.filter(s=>s.x<600),near=[];let gx=1e9,gy=0,yaw0=me.yaw,dirn=1,jam=0,held=false;/* jam = seconds the rider pushes on without moving. After 1.8 s the scooter creeps sideways round the person, so it can never be boxed in *//* 1 = the rider wants to go forward, -1 = back */
  for(const s of stand){s.m0=s.m=s.f+PI/2;s.bx=s.x;s.by=s.y}for(const p of[...folk,...stand]){p.st=0;p.t=0;p.ox=p.oy=0;p.gone=0;p.late=.75+random()*.45}
  const riding=()=>me.mode==='ride',off=()=>me.mode==='fly'||g.busy();
  const shown=o=>{for(;o;o=o.parent){if(!o.visible)return false;if(o.isScene)return true}return false};
  // only people close by are looked at. Everything else reads this short list
  const gather=()=>{near.length=0;gx=me.x;gy=me.y;const R=riding()?24:7,take=p=>{if(abs(p.x-gx)<R&&abs(p.y-gy)<R)near.push(p)};if(!g.room()){for(const p of folk)take(p);for(const p of stand)take(p)}
    for(const q of squads)if(shown(q.g))for(const a of q.a)if(a.visible!==false)take(a)};
  // free space between the player at x,y and person p. Below 0 = inside each other
  const gap=(x,y,p,yaw=me.yaw)=>{const dx=p.x-x,dy=p.y-y;if(!riding())return hypot(dx,dy)-(p.clip==='sit'?.42:.52);const ux=-sin(yaw),uy=cos(yaw),t=clamp(dx*ux+dy*uy,-BACK,FRONT);return hypot(dx-ux*t,dy-uy*t)-HALF-BODY};
  // walls sorted into squares of 4 m, with .6 m room round each. There are thousands of them, and every walker asks many times
  let grid=new Map(),count=0,end;const cell=(x,y)=>Math.floor(x/4)*8192+Math.floor(y/4),none=[],sorted=()=>{grid=new Map();count=solids.length;end=solids.at(-1);for(const q of solids){const[a,b]=q,x1=max(a[0],b[0])+.6,y1=max(a[1],b[1])+.6;for(let x=Math.floor((min(a[0],b[0])-.6)/4)*4;x<=x1;x+=4)for(let y=Math.floor((min(a[1],b[1])-.6)/4)*4;y<=y1;y+=4){const k=cell(x,y),l=grid.get(k);l?l.push(q):grid.set(k,[q])}}};
  const wall=(x,y,r)=>{if(count!==solids.length||end!==solids.at(-1))sorted();for(const[a,b]of grid.get(cell(x,y))||none){if(min(a[0],b[0])-r>x||max(a[0],b[0])+r<x||min(a[1],b[1])-r>y||max(a[1],b[1])+r<y)continue;const dx=b[0]-a[0],dy=b[1]-a[1],t=clamp(((x-a[0])*dx+(y-a[1])*dy)/(dx*dx+dy*dy||1),0,1);if(hypot(x-a[0]-dx*t,y-a[1]-dy*t)<r)return true}return false};
  const open=(x,y,r=.4)=>!within(x,y,1.7)&&!wall(x,y,r);
  // is x,y no worse than x0,y0 for every person?
  const fine=(x,y,x0,y0)=>{for(const p of near){const c=gap(x,y,p);if(c<-1e-4&&c<gap(x0,y0,p)-1e-6)return false}return true};
  // way out of person p: unit arrow from the person to the player (for a scooter: from its closest point)
  const away=p=>{let dx=me.x-p.x,dy=me.y-p.y;if(riding()){const ux=-sin(me.yaw),uy=cos(me.yaw),t=clamp(-dx*ux-dy*uy,-BACK,FRONT);dx+=ux*t;dy+=uy*t}const d=hypot(dx,dy);return d>1e-4?[dx/d,dy/d]:[cos(me.yaw),sin(me.yaw)]};
  // after every small step of the player: from x0,y0 to where me is now. True when somebody was in the way
  const block=(x0,y0)=>{if(off())return false;if(hypot(me.x-gx,me.y-gy)>2.5)gather();if(fine(me.x,me.y,x0,y0))return false;const mx=me.x-x0,my=me.y-y0,len=hypot(mx,my);
    for(let i=0;i<3;i++){let hit=null,c=-1e-4;for(const p of near){const q=gap(me.x,me.y,p);if(q<c&&q<gap(x0,y0,p)-1e-6){c=q;hit=p}}if(!hit)break;const[nx,ny]=away(hit);
      if(riding()&&jam<1.8&&abs(-nx*sin(me.yaw)+ny*cos(me.yaw))>.55)break;// straight ahead: the scooter stops, it does not slide
      me.x+=nx*(-c+.001);me.y+=ny*(-c+.001);if(i===0&&(!riding()||jam>=1.8)){const s=mx*-ny+my*nx>=0?1:-1;me.x+=-ny*s*len*.35;me.y+=nx*s*len*.35}}
    if(!fine(me.x,me.y,x0,y0)||!open(me.x,me.y)){me.x=x0;me.y=y0;held=true;if(riding())me.v=0}return true};
  // turning on the spot, or a player of a match running into you: make room at once, else turn back
  const settle=dt=>{for(let i=0;i<4;i++){let hit=null,c=-.002;for(const p of near){const q=gap(me.x,me.y,p);if(q<c){c=q;hit=p}}if(!hit)break;const x=me.x,y=me.y,[nx,ny]=away(hit),d=riding()?-c+.001:min(-c,dt*7);me.x+=nx*d;me.y+=ny*d;
      if(!open(me.x,me.y)||!fine(me.x,me.y,x,y)){me.x=x;me.y=y;if(riding()&&gap(x,y,hit,yaw0)>c)me.yaw=yaw0;break}}yaw0=me.yaw};
  // people of the sports grounds and rooms move by their own plan. Just before they are drawn: whoever would stand inside the player slides round instead
  const more=()=>{for(const q of squads)for(const a of q.a)a.keep=keep};more();
  function keep(a){if(a.clip==='sit'||a.visible===false||abs(a.x-me.x)>2||abs(a.y-me.y)>2||off()||g.room()&&abs(a.x-g.room().c[0])>g.room().w)return;const c=gap(me.x,me.y,a);if(c>-.002)return;const[nx,ny]=away(a),k=-c+.001;a.x-=nx*k-ny*k*.4;a.y-=ny*k+nx*k*.4}
  // scooter: how fast may it go with somebody ahead? Called once a frame before it moves
  const brake=dt=>{if(off())return;if(hypot(me.x-gx,me.y-gy)>2.5)gather();settle(dt);const s=me.v<0?-1:1;if(abs(me.v)>.04)dirn=s;const ux=-sin(me.yaw)*s,uy=cos(me.yaw)*s;let v=99;
    for(const p of near){const dx=p.x-me.x,dy=p.y-me.y,a=dx*ux+dy*uy,l=abs(dy*ux-dx*uy);if(a<0||l>HALF+BODY+.12)continue;const d=a-(s>0?FRONT:BACK)-BODY-.45;v=min(v,d>0?sqrt(12*d):0)}
    jam=abs(me.v)>.01&&(held||v<.05)?min(2.6,jam+dt):max(0,jam-dt);held=false;if(jam>=1.8)v=max(v,.9);
    if(abs(me.v)>v)me.v=s*max(v,abs(me.v)-26*dt)};
  // ---------- the people ----------
  // is the player coming at person p?
  const coming=p=>{const dx=p.x-me.x,dy=p.y-me.y,d=hypot(dx,dy);if(riding()){const s=dirn,ux=-sin(me.yaw)*s,uy=cos(me.yaw)*s,a=dx*ux+dy*uy;return a>-.9&&a<2.6+abs(me.v)*1.3&&abs(dy*ux-dx*uy)<.95}
    if(d>1.7)return false;const to=(-dx*cos(p.dir??p.m)-dy*sin(p.dir??p.m))/d;if(p.q&&d<1.35&&to>.5)return true;return d<(p.q?1.2:.8)&&me.v>.4&&(dx*-sin(me.yaw)+dy*cos(me.yaw))/d>.6};
  const may=(p,x,y)=>{if(off()||abs(x-me.x)>3||abs(y-me.y)>3)return true;const c=gap(me.x,me.y,{x,y});return c>.06||c>=gap(me.x,me.y,p)};
  // a free place beside the way of the player
  const spot=p=>{let dx=p.x-me.x,dy=p.y-me.y,ux,uy,l=0,L=[1.2,1.5];if(riding()){const s=dirn;ux=-sin(me.yaw)*s;uy=cos(me.yaw)*s;l=dy*ux-dx*uy}else{const d=hypot(dx,dy)||1;ux=dx/d;uy=dy/d;L=[.8,1.05]}
    const a=l>=0?1:-1;for(const s of[a,-a])for(const w of L)for(const f of[0,.6,-.5]){const k=s*w-l,x=p.x-uy*k+ux*f,y=p.y+ux*k+uy*f;if(!open(x,y)||!open((x+p.x)/2,(y+p.y)/2,.3))continue;if(near.some(q=>q!==p&&hypot(q.x-x,q.y-y)<.62))continue;return[x,y]}return null};
  const toMe=p=>atan2(me.y-p.y,me.x-p.x);
  // one person for one frame. Gives back what the legs do: 1 walk, 0 stand
  const react=(p,dt)=>{const c=!off()&&!g.room()&&near.includes(p)&&coming(p);p.gone=c?0:p.gone+dt;let walk=0;
    if(p.st===0){if(!c)return p.q?1:0;p.st=1;p.t=0}
    if(p.st===1){p.t+=dt;p.m=turn(p.m,toMe(p),dt*5);if(p.gone>.5)p.st=4;else if(p.t>p.late){p.t=p.late-.6;p.n=(p.n||0)+1;const s=c&&spot(p);if(s){p.go=s;p.st=2;p.n=0}else if(p.q&&p.n>4){p.v*=-1;p.n=0;p.st=4}}}
    if(p.st===2){const dx=p.go[0]-p.x,dy=p.go[1]-p.y,d=hypot(dx,dy),s=min(d,1.15*dt);if(d<.05){p.st=3;p.gone=0}else{walk=1;p.m=turn(p.m,atan2(dy,dx),dt*7);const x=p.x+dx/d*s,y=p.y+dy/d*s;if(may(p,x,y)){p.ox+=x-p.x;p.oy+=y-p.y;p.x=x;p.y=y}else{p.st=1;p.t=p.late-.4}}}
    else if(p.st===3){p.m=turn(p.m,toMe(p),dt*5);if(c&&(p.t+=dt)>1.2){p.st=1;p.t=p.late}if(p.gone>1.1)p.st=4}
    else if(p.st===4){if(c){p.st=1;p.t=.2;return 0}const d=hypot(p.ox,p.oy);if(p.q){const k=min(d,.55*dt)/(d||1);p.ox-=p.ox*k;p.oy-=p.oy*k;if(d<.03){p.ox=p.oy=0;p.st=0}return 1}
      if(d<.04){p.m=turn(p.m,p.m0,dt*4);if(abs(sin((p.m-p.m0)/2))<.02){p.st=0;p.m=p.m0}}else{const s=min(d,1.05*dt),x=p.x-p.ox/d*s,y=p.y-p.oy/d*s;p.m=turn(p.m,atan2(-p.oy,-p.ox),dt*7);if(may(p,x,y)){walk=1;p.ox-=p.ox/d*s;p.oy-=p.oy/d*s;p.x=x;p.y=y}}}
    return walk};
  const ease=(p,w,dt)=>{const q=p.wear;q[3]=clamp(q[3]+(w?-1:1)*dt*4.5,0,1)};
  // people in a room look up when you come close
  const glance=(r,dt)=>{for(const a of r.sq.a){a.l0??=a.look;let to=a.l0;if(hypot(a.x-me.x,a.y-me.y)<2.1){const d=toMe(a)-a.f,e=atan2(sin(d),cos(d));if(abs(e)<1.9)to=clamp(e,-1.05,1.05)}a.look+=(to-a.look)*min(1,dt*4)}};
  // room beside a path: how far to the left and right of its middle people can walk at metre d without touching a wall. Worked out once for each half metre
  const rows=new Map(),row=(q,i)=>{let m=rows.get(q);if(!m)rows.set(q,m=new Map());let r=m.get(i);if(r)return r;const p=at(q,i/2),nx=-sin(p[2]),ny=cos(p[2]);let lo=null,best=null;
    for(let k=-10;k<=11;k++){const o=k*.25,f=k<11&&open(p[0]+nx*o,p[1]+ny*o,.46);if(f&&lo===null)lo=o;if(!f&&lo!==null){const z=[lo,o-.25],far=z=>max(0,z[0],-z[1]);if(!best||far(z)<far(best)||far(z)===far(best)&&z[1]-z[0]>best[1]-best[0])best=z;lo=null}}
    m.set(i,r=best||[0,0]);return r};
  const beside=(q,d,T,o)=>{const i=Math.round(d*2),end=T*2|0;let lo=-9,hi=9;for(let k=-2;k<=2;k++){const r=row(q,clamp(i+k,0,end));if(max(lo,r[0])<=min(hi,r[1])){lo=max(lo,r[0]);hi=min(hi,r[1])}}return clamp(o,lo,hi)};
  const update=dt=>{gather();if(!off())settle(dt);if(g.room()?.sq)glance(g.room(),dt);
    for(const w of folk){const x0=w.x,y0=w.y,d0=w.d,bx=w.bx,by=w.by,v0=w.v,on=react(w,dt),go=w.st===0||w.st===4;w.rs=(w.rs??1)+((go?1:0)-(w.rs??1))*min(1,dt*5);
      if(go||w.x===undefined){w.d+=w.v*w.sp*w.r*w.rs*max(0,cos(w.m-(w.dir??w.m)))*dt;/* who still turns round does not walk backwards */if(w.d<0||w.d>w.T){w.v*=-1;w.d=max(0,min(w.T,w.d))}}
      const p=at(w.q,w.d),a=w.dir=w.v>0?p[2]:p[2]+PI,o=beside(w.q,w.d,w.T,(w.v>0?1:-1)*(1.2+abs(w.o)*.5)),X=p[0]-sin(p[2])*o,Y=p[1]+cos(p[2])*o;
      if(w.bx===undefined){w.bx=X;w.by=Y;w.m=a}else if(go){const mx=X-w.bx,my=Y-w.by,d=hypot(mx,my),k=min(d*min(1,dt*5),2.2*dt)/(d||1);w.bx+=mx*k;w.by+=my*k;w.m=turn(w.m,a,dt*4)}
      const nx=w.bx+w.ox,ny=w.by+w.oy;if(x0!==undefined&&!may(w,nx,ny)){w.bx=bx;w.by=by;w.d=d0;w.v=v0;w.ox=x0-bx;w.oy=y0-by;if(go){w.st=1;w.t=0}}else{w.x=nx;w.y=ny}
      ease(w,on&&(w.st===2||w.rs>.4),dt);folkG.userData.set(w,w.x,.05,-w.y,w.m+PI/2,hypot(w.x-cam.position.x,w.y+cam.position.z)>.35||cam.position.y>4?1:0)}
    for(const s of stand){if(s.st===0&&s.cl===s.c0&&!s.wear[3]&&!near.includes(s))continue;const on=react(s,dt),q=s.wear;
      // stand still first, then change from the talk or idle movement to walking, and back
      if(s.st===0){if(s.cl!==s.c0){if(q[3]>.99)s.cl=s.c0;else ease(s,0,dt)}else ease(s,1,dt)}else if(on){if(s.cl!==s.cw){if(q[3]>.99)s.cl=s.cw;else ease(s,0,dt)}else ease(s,1,dt)}else ease(s,0,dt);
      folkG.userData.set(s,s.x,s.z,-s.y,s.m+PI/2)}};
  return{more,block,brake,update,gap,gather,near,people:[...folk,...stand],get list(){return near}}}
