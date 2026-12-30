// Energy rules in the real game. Needs the test rig (rig.py): log(await <this file>). bad must be empty.
(async()=>{try{const G=__g,me=G.me,$=i=>document.getElementById(i),{bag,keep}=await import('/fun/talk.js'),M=await import('/fun/money.js'),E=M.ENERGY,bad=[],out={};
const ok=(n,v,x)=>{if(!v)bad.push(n+(x===undefined?'':' '+JSON.stringify(x)))},r=v=>Math.round(v*1000)/1000;
if(!$('start').hidden)$('play').click();document.querySelectorAll('dialog[open]').forEach(d=>d.close());document.querySelector('#talk')?.remove();
// frames without drawing
const run=async(sec,fps=30,each)=>{window.__skip=true;for(let i=0,n=Math.round(sec*fps);i<n;i++){each?.();__tick(1/fps)}window.__skip=false;await 0};
const set=(e,c)=>{bag.energy=e;if(c!==undefined){const d=c-bag.coins;bag.coins=c;if(d>0)bag.earned+=d;else bag.spent-=d}keep()},free=()=>{for(const k in G.key)G.key[k]=0;G.ctx.stick.x=G.ctx.stick.y=0};
const road=G.ctx.ROAD.main;let A=road[0],B=road[1];for(let i=1;i<road.length;i++)if(Math.hypot(road[i][0]-road[i-1][0],road[i][1]-road[i-1][1])>Math.hypot(B[0]-A[0],B[1]-A[1])){A=road[i-1];B=road[i]}
const yaw=Math.atan2(-(B[0]-A[0]),B[1]-A[1]),home=()=>{me.x=A[0];me.y=A[1];me.yaw=yaw;me.v=0};G.setTime(0);
// 1. same drain at 20 and 60 frames a second
for(const[n,mode,fast]of[['walk','walk',0],['run','walk',1],['ride','ride',0],['fly','fly',0]]){const got=[];for(const fps of[20,60]){free();G.mode('walk');if(mode!=='walk')G.mode(mode);home();await run(.3,fps);set(75);home();G.key.KeyW=1;if(fast)G.key.ShiftLeft=1;let m=0,px=me.x,py=me.y;
  await run(8,fps,()=>{m+=Math.min(2,Math.hypot(me.x-px,me.y-py));if(Math.hypot(me.x-A[0],me.y-A[1])>12){me.x=A[0];me.y=A[1]}px=me.x;py=me.y});got.push((75-bag.energy)/(mode==='fly'?1:m));/* energy for each metre: the scooter itself goes a little farther at 60 */out[n+fps]=[r(75-bag.energy),Math.round(m)+' m']}
  free();ok(n+' 20 and 60 fps',mode==='fly'?got[0]===0&&got[1]===0:got[0]>0&&Math.abs(got[0]-got[1])/got[1]<.05,got.map(r))}
G.mode('walk');out.perMetre='see the pairs';ok('running costs more than walking',out.run60[0]>out.walk60[0]*1.8);ok('scooter almost nothing',out.ride60[0]<out.walk60[0]/3,out.ride60);
// 2. hungry: slower, no running
const speed=async e=>{free();home();set(e);G.key.KeyW=G.key.ShiftLeft=1;const x=me.x,y=me.y;await run(1,30,()=>bag.energy=e);free();return Math.hypot(me.x-x,me.y-y)};
out.speed={hungry:r(await speed(15)),ok:r(await speed(60)),full:r(await speed(95))};ok('hungry cannot run',out.speed.hungry<3,out.speed);ok('full is a bit faster',out.speed.full>out.speed.ok*1.05,out.speed);
// 3. dogs
set(60);dispatchEvent(new CustomEvent('campus',{detail:'dogbite'}));ok('a bite costs',bag.energy===60-E.bite,bag.energy);
const d=(c)=>{set(60);for(let i=0;i<300;i++)M.drain(7.5/30,1/30,1/30,{mode:'walk',chased:c});return 60-bag.energy};out.chase=[r(d(false)),r(d(true))];ok('running from a dog costs extra',Math.abs(out.chase[1]/out.chase[0]-E.chase)<.01,out.chase);
// 4. games, one minute each
const spot=l=>G.spots.find(s=>s.label===l),room=s=>{G.enter(G.ROOMS.find(q=>q.id===s.mod.room))};
for(const[l,k]of[['Play badminton','badminton'],['Play table tennis','tableTennis'],['Play carrom','carrom']]){const s=spot(l);room(s);await run(.3);
  set(10);G.startMatch(s);if(k==='carrom'){ok('carrom is never stopped',!!G.match);G.endMatch()}else ok(l+': eat first',!G.match);set(60);G.startMatch(s);ok(l+' starts',!!G.match);set(60);await run(60,10);out[k]=r(60-bag.energy);ok(l+' drain',Math.abs(out[k]-E[k])<E[k]*.1+(k==='badminton'?3:0),out[k]);G.endMatch();G.leave();await run(.3)}
ok('friend games are never stopped',!M.tooTired({label:'Table tennis with a friend'})&&!M.tooTired({label:''}));
// 5. faint: once, at the canteen, small price
const faint=async(coins,where)=>{free();G.mode('walk');if(where)G.enter(G.ROOMS.find(q=>q.id===where));else home();await run(.3);for(let i=0;i<4&&document.querySelector('#talk button');i++){[...document.querySelectorAll('#talk button')].at(-1).click();await run(.3)}set(.05,coins);const n=bag.log.filter(l=>/^Fainted/.test(l.w)).length,x0=me.x;G.key.KeyW=1;await run(.6);free();await run(2.5);
  const paid=bag.log.filter(l=>/^Fainted/.test(l.w)).length-n;let can=0;const x=me.x,y=me.y;for(let i=0;i<12;i++){me.x=x;me.y=y;for(let k=0;k<12;k++)G.move(Math.cos(i*Math.PI/6)*.15,Math.sin(i*Math.PI/6)*.15);if(Math.hypot(me.x-x,me.y-y)>1)can++}me.x=x;me.y=y;
  const s=spot('Coffee shop');return{energy:M.shown(),coins:bag.coins,paid,canteen:Math.round(Math.hypot(me.x-s.x,me.y-s.y)),ways:can,room:!!G.room,dark:$('faint').classList.contains('on')}};
for(const[n,c,left,where]of[['faint',100,90],['faintBroke',5,5],['faintInRoom',100,90,'lib']]){const f=out[n]=await faint(c,where);ok(n,f.energy===E.wake&&f.coins===left&&f.paid===(c>=10?1:0)&&f.canteen<3&&f.ways>3&&!f.room&&!f.dark,f)}
{const s=spot('Play carrom');room(s);await run(.3);set(60);G.startMatch(s);set(0,50);await run(3);ok('no faint inside a game',!!G.match&&bag.coins===50&&bag.energy===0);G.endMatch();await run(2.5);ok('faints after the game',M.shown()===E.wake&&bag.coins===40,[bag.energy,bag.coins]);if(G.room)G.leave()}
// 6. rest gives back up to 30
free();home();await run(.3);const still=async(e,s)=>{set(e);await run(s,10);return r(bag.energy)};out.rest=[await still(10,60),await still(29,60),await still(60,60)];set(0);me.mode='fly';await run(2);ok('no rest at 0, you faint first',bag.energy===0,bag.energy);me.mode='walk';await run(2.5);ok('then you wake',M.shown()===E.wake,bag.energy);ok('rest',Math.abs(out.rest[0]-16)<.5&&out.rest[1]===30&&out.rest[2]===60,out.rest);
// 7. full: no payment; food says what it gives
const shop=spot('Coffee shop');me.x=shop.x;me.y=shop.y;set(100,200);G.startMatch(shop);const b=[...document.querySelectorAll('#game section button')];out.menu=b.map(q=>q.textContent).slice(0,-1);b[2].click();ok('full pays nothing',bag.coins===200,bag.coins);ok('menu shows energy',out.menu.every(t=>/\+\d+ energy/.test(t)),out.menu);
set(40);b[0].click();ok('coffee: coins, energy, speed',bag.log.filter(l=>l.w==='Coffee'&&l.n===-20).length===1&&bag.energy===48&&M.boosted(),[bag.coins,bag.energy]);G.endMatch();
// 8. never strange numbers
for(const v of[NaN,undefined,Infinity,-5,1e9]){M.eat(v);M.drain(v,v,v,{});M.drain(1,1/60,v,{});M.spendEnergy(v);ok('energy stays a number '+v,bag.energy>=0&&bag.energy<=100,bag.energy)}
for(const[v,want]of[[NaN,100],[null,100],[undefined,100],[-3,0],[250,100],[42,42]]){bag.energy=v;await import('/fun/money.js?'+Math.random());ok('old save '+v,bag.energy===want,bag.energy)}
ok('coins never below 0',bag.coins>=0&&bag.earned-bag.spent===bag.coins);
// 9. for the reload check: 42 is saved
set(42.4);keep();out.saved=JSON.parse(localStorage.pccoeUI).fun.energy;ok('saved',out.saved===42.4,out.saved);
return JSON.stringify({bad,out})}catch(e){return 'STOP '+e.stack.slice(0,600)}})()
