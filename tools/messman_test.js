// The man who asks for the mess card: smooth walking at 60 and 15 frames a second, and the paying. Use: shot.py '["start",{"js":"@messman_test.js"}]'
(async()=>{const G=__g,me=G.me,{hypot,abs,atan2,min,max,PI,round}=Math,{bag}=await import('/fun/talk.js'),{PRICE}=await import('/fun/money.js'),ms=window.__funPeople[2],a=ms.P.a,out={},bad=[];
if(!document.getElementById('start').hidden)document.getElementById('play').click();G.R.setAnimationLoop(null);
const room=G.ROOMS.find(q=>q.id==='mess'),[X,Y]=room.c,box=()=>document.getElementById('talk'),buttons=()=>box()?[...box().querySelectorAll('button')]:[],words=()=>[...document.querySelectorAll('#bubbles div')].map(e=>e.textContent);
const bubbles=G.mods.find(m=>m.always&&m.update&&String(m.update).includes('B.size'));
const shut=()=>{while(box())buttons().at(-1).click()};
// one visit: go in and wait until he asks
const visit=(dt=.05)=>{G.leave();ms.update(dt);shut();G.enter(room);for(let t=0;t<9&&!box();t+=dt)ms.update(dt);return buttons().map(b=>b.textContent)};
// ways for the player: a .3 m grid of the floor where he can walk too
visit();shut();const g=.3,nx=room.w/g|0,ny=room.d/g|0,P=q=>[X-room.w/2+((q/ny|0)+.5)*g,Y-room.d/2+(q%ny+.5)*g],ok=[];for(let q=0;q<nx*ny;q++)ok[q]=ms.ok(...P(q));
const cell=(x,y)=>{let b=0,d=1e9;for(let q=0;q<ok.length;q++)if(ok[q]){const p=P(q),e=hypot(p[0]-x,p[1]-y);if(e<d){d=e;b=q}}return b};
const way=(x,y,x1,y1)=>{const s=cell(x,y),to=cell(x1,y1),pr=new Map([[s,-1]]),Q=[s];for(const q of Q){if(q===to)break;for(const n of[q+ny,q-ny,q%ny<ny-1?q+1:-1,q%ny?q-1:-1])if(ok[n]&&!pr.has(n)){pr.set(n,q);Q.push(n)}}const l=[];for(let q=to;pr.has(q)&&q!==-1;q=pr.get(q))l.unshift(P(q));return l};
// he stands, you walk away through the room, turn, run, stop
const stops=[[-9,0],[12,-5],[-2,4.8],[10,2],[-12,6],[3,-6],[14,6],[0,0]].map(([x,y])=>[X+x,Y+y]);
for(const fps of[60,15]){visit(1/fps);shut();const dt=1/fps;let worstStep=0,worstTurn=0,inside=0,near=9,far=0,frames=0,maxV=0,maxDv=0,pv=ms.speed;const rest=[];
  const frame=()=>{const x=a.x,y=a.y,f=a.f;ms.update(dt);const s=hypot(a.x-x,a.y-y),v=ms.speed;if(s>1e-9)worstStep=max(worstStep,s/(max(v,1e-9)*dt));maxV=max(maxV,s/dt);maxDv=max(maxDv,abs(v-pv)/dt);pv=v;
    worstTurn=max(worstTurn,abs(atan2(Math.sin(a.f-f),Math.cos(a.f-f)))*180/PI);if(!ms.ok(a.x,a.y))inside++;near=min(near,hypot(me.x-a.x,me.y-a.y));frames++};
  stops.forEach(([tx,ty],k)=>{const speed=k%3===2?7.5:3.6;for(const p of way(me.x,me.y,tx,ty)){let n=0;while(hypot(p[0]-me.x,p[1]-me.y)>1e-3&&n++<200){const d=hypot(p[0]-me.x,p[1]-me.y),s=min(d,speed*dt);me.x+=(p[0]-me.x)/d*s;me.y+=(p[1]-me.y)/d*s;frame();far=max(far,hypot(me.x-a.x,me.y-a.y))}}
    for(let t=0;t<6;t+=dt)frame();rest.push(+hypot(me.x-a.x,me.y-a.y).toFixed(2))});
  // you walk into him
  let into=9;for(let t=0;t<2;t+=dt){const d=hypot(a.x-me.x,a.y-me.y)||1;if(d>.1){const x=me.x+(a.x-me.x)/d*2*dt,y=me.y+(a.y-me.y)/d*2*dt;me.x=x;me.y=y}frame();into=min(into,hypot(me.x-a.x,me.y-a.y))}
  out['fps'+fps]={frames,worstStepOverSpeedDt:+worstStep.toFixed(3),worstTurnDeg:+worstTurn.toFixed(2),topSpeed:+maxV.toFixed(2),topSpeedChange:+maxDv.toFixed(1),framesInsideThings:inside,closest:+near.toFixed(2),closestWhenWalkedInto:+into.toFixed(2),farthestBehind:+far.toFixed(1),standsAt:rest}}
// money
const check=(name,c0,e0,dc,e1)=>{const r={coins:[c0,bag.coins],energy:[round(e0),round(bag.energy)]};out[name]=r;if(bag.coins-c0!==dc||(e1!=null&&round(bag.energy)!==e1))bad.push(name)};
const set=(c,e)=>{bag.coins=c;bag.energy=e};
let c,e,l;set(200,20);l=visit();out.buttons=l;c=bag.coins;e=bag.energy;{const b=buttons()[0];b.click();b.click()}check('pay_double_click',c,e,bag.coins-c,100);{const l=bag.log.slice(0,3),paid=l.filter(q=>q.w==='Mess thali');out.log=l.map(q=>q.w+' '+q.n);if(paid.length!==1||paid[0].n!==-PRICE.thali)bad.push('paid wrong')}out.afterPay={state:ms.state,words:words()};
for(let t=0;t<12;t+=.05)ms.update(.05);out.afterPay.distanceFromYou=+hypot(me.x-a.x,me.y-a.y).toFixed(1);if(ms.state!=='done')bad.push('still following');
set(200,20);visit();c=bag.coins;e=bag.energy;buttons().at(-1).click();check('leave',c,e,0,20);out.leave={state:ms.state};
set(200,20);visit();c=bag.coins;e=bag.energy;G.leave();ms.update(.05);check('left_room_box_open',c,e,0,20);shut();
set(PRICE.thali-1,20);visit();c=bag.coins;e=bag.energy;buttons()[0].click();check('too_poor',c,e,0,20);out.too_poor.says=box()?.querySelector('p').textContent;shut();
set(200,100);visit();c=bag.coins;e=bag.energy;buttons()[0].click();check('already_full',c,e,0,100);out.already_full.words=words();shut();
bag.id=true;visit();out.buttonsWithId=buttons().map(b=>b.textContent);shut();
G.leave();ms.update(.05);out.bad=bad;return JSON.stringify(out)})()
