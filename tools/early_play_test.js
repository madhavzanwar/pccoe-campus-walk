// Press Play as soon as it works and use everything while the rest is still being built. bad must be empty.
// EARLY=1 python3 tools/shot.py '[{"js":"@early_play_test.js","w":100}]'
(async()=>{try{const E=window.__early,me=E.me,bad=[],log=[],$=i=>document.getElementById(i),W=ms=>new Promise(r=>setTimeout(r,ms)),key=c=>{for(const t of['keydown','keyup'])dispatchEvent(new KeyboardEvent(t,{code:c,key:c,bubbles:true}))};
$('play').click();if(window.__ready||window.__g)bad.push('was not early');
for(const c of['KeyC','KeyH','KeyG','Space','KeyF','KeyM','KeyP','KeyE','KeyV','KeyV','Digit2','Digit1','Escape'])key(c);
for(const b of['ride','walk','fly','walk','tour','tour','bell','bell','eat','snd','time','time','qual','view','view'])$(b).click();
const c=$('coins');if(c&&c.offsetParent)bad.push('coin button shows before it works');
// a door: stand before the badminton hall and press E
const r=E.ROOMS.find(r=>r.id==='sport');$('walk').click();[me.x,me.y]=r.out;for(let i=0;i<300&&$('door').hidden&&!window.__ready;i++)await W(100);
if(window.__ready)log.push('door was not tried early');else{if($('door').hidden)bad.push('no door button');key('KeyE');log.push('said: '+$('msg').textContent);if(E.room)bad.push('entered a room that is not built')}
await E.ready;await W(3000);const G=window.__g;
log.push('in room '+G.room?.id);if(G.room?.id!=='sport')bad.push('door did not open when ready');
const spot=G.spots.find(s=>/badminton/i.test(s.label));G.startMatch(spot);if(!G.match)bad.push('no match');G.endMatch();G.leave();
log.push('modules '+G.mods.length);if(G.mods.length!==23)bad.push('modules '+G.mods.length);
for(const q of G.ROOMS)if(q.people?.length&&!q.sq)bad.push('no people in '+q.id);
if(G.squads.some(s=>s.a.includes(G.ctx.hero?.a[0])))bad.push('own character is in the step-aside list');
log.push('time of day '+G.ctx.time());if(G.ctx.time()!==2)bad.push('time was changed back');
log.push('sound '+$('snd').getAttribute('aria-pressed'));if($('snd').getAttribute('aria-pressed')!=='true')bad.push('sound off');
if(!$('coins')?.offsetParent)bad.push('no coin button after');
// nobody stays caught: try many places round the canteen and the hostel parking, as if the walls had just appeared there
G.mode('walk');G.stop();const r0=G.R.render;G.R.render=()=>{};
const free=(x,y)=>{for(let d=0;d<16;d++){[me.x,me.y]=[x,y];for(let i=0;i<14;i++)G.move(Math.cos(d*Math.PI/8)*.12,Math.sin(d*Math.PI/8)*.12);if(Math.hypot(me.x-x,me.y-y)>1.2)return true}return false};
const O=[-8.6,-25],AX=[.652,.758],AZ=[.758,-.652],pts=[];for(let a=1;a<50;a+=1.3)for(let b=1;b<30;b+=1.3)pts.push([O[0]+AX[0]*a+AZ[0]*b,O[1]+AX[1]*a+AZ[1]*b]);
const P=G.mods.find(m=>m.test?.OPEN).test.P;for(let a=0;a<22;a+=1.1)for(let b=0;b<14;b+=1.1)pts.push(P(a,b));
let was=0,left=[];for(const[x,y]of pts){if(!free(x,y))was++;[me.x,me.y]=[x,y];G.unstick(0);const q=[me.x,me.y];if(!free(...q))left.push(q.map(v=>+v.toFixed(1)))}
log.push(`places ${pts.length}, caught without help ${was}, caught after help ${left.length} ${JSON.stringify(left.slice(0,6))}`);if(left.length)bad.push('still caught');G.R.render=r0;
return JSON.stringify({bad,log})}catch(e){return 'STOP '+e.stack.slice(0,500)}})()
