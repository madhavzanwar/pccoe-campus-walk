// Walk test for the Ganesh Talav park. Runs in the page, as the body of an async function, with these helpers:
//   G     window.__g                       step(n,dt)  run n frames of the game (keys are read, nothing is drawn)
//   window.__tick(dt), window.__skip  if there: a frame without a picture, much faster
//   log() print a line                     PARTS       optional, for example 'map,edge' to run only these parts
// At the end it prints "TALAV OK" or "TALAV FAILED" with the names of the checks that failed.
if(!document.getElementById('start').hidden)document.getElementById('play').click();
const TALK=await import(new URL('fun/talk.js',location.href)),T=await import(new URL('talav_plan.js',location.href)),me=G.me,H=Math.hypot,PI=Math.PI,{ctx,key}=G,only=globalThis.PARTS?.split(','),want=k=>!only||only.includes(k),fails=[],r1=v=>Math.round(v*10)/10,P=(x,y)=>r1(x)+','+r1(y);
const check=(name,ok,...a)=>{log(ok?'ok    ':'FAILED',name,...a);if(!ok)fails.push(name)};
let sd=4711;const rnd=()=>(sd=sd*16807%2147483647)/2147483647,DT=.05,clear=()=>{for(const k in key)key[k]=0},wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
G.setQ(2);G.mode('walk');me.x=106.6;me.y=226;await step(3,DT);
const trees=G.scene.getObjectByName('talav').userData.green.hard;
const segs=ctx.solids.filter(([a,b])=>Math.min(a[0],b[0])<230&&Math.max(a[0],b[0])>-130&&Math.max(a[1],b[1])>150);
const sd2=(x,y,[a,b])=>{const dx=b[0]-a[0],dy=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*dx+(y-a[1])*dy)/(dx*dx+dy*dy||1)));return H(x-a[0]-dx*t,y-a[1]-dy*t)};
const wall=(x,y)=>{let m=9;for(const s of segs)if(Math.abs(s[0][0]-x)+Math.abs(s[0][1]-y)<H(s[1][0]-s[0][0],s[1][1]-s[0][1])*1.5+13)m=Math.min(m,sd2(x,y,s));return m};
const trunk=(x,y)=>trees.reduce((m,t)=>Math.min(m,H(t.x-x,t.y-y)-t.r),9);
const face=(x,y)=>{me.yaw=Math.atan2(-(x-me.x),y-me.y)};

// ---- map of free ground, cells of 0.25 m: where a player can stand and what can be reached from gate 4
const C=.25,X0=-115,Y0=178,NX=1300,NY=2370,shut=new Uint8Array(NX*NY),reach=new Int32Array(NX*NY).fill(-1),ix=(x,y)=>Math.round((y-Y0)/C)*NX+Math.round((x-X0)/C),at=i=>[X0+i%NX*C,Y0+(i/NX|0)*C];
const each=(x0,y0,x1,y1,f)=>{const i0=Math.max(0,Math.ceil((x0-X0)/C)),i1=Math.min(NX-1,Math.floor((x1-X0)/C)),j1=Math.min(NY-1,Math.floor((y1-Y0)/C));for(let j=Math.max(0,Math.ceil((y0-Y0)/C));j<=j1;j++)for(let i=i0;i<=i1;i++)f(j*NX+i,X0+i*C,Y0+j*C)};
for(const s of segs){const[a,b]=s;each(Math.min(a[0],b[0])-.5,Math.min(a[1],b[1])-.5,Math.max(a[0],b[0])+.5,Math.max(a[1],b[1])+.5,(i,x,y)=>{if(sd2(x,y,s)<.45)shut[i]=1})}
for(const t of trees)each(t.x-2,t.y-2,t.x+2,t.y+2,(i,x,y)=>{if(H(t.x-x,t.y-y)<t.r)shut[i]=1});
each(-20,180,140,330,(i,x,y)=>{if(!shut[i]&&T.inLake(x,y))shut[i]=1});
each(X0,Y0,X0+NX*C,Y0+NY*C,(i,x,y)=>{if(!shut[i]&&G.within(x,y,1.7))shut[i]=1});
const flood=from=>{const q=[from];reach[from]=from;let n=0;while(n<q.length){const i=q[n++],x=i%NX,y=i/NX|0;for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const X=x+a,Y=y+b,j=Y*NX+X;if(X<0||Y<0||X>=NX||Y>=NY||shut[j]||reach[j]>=0)continue;reach[j]=i;q.push(j)}}return q};
const open0=flood(ix(20.6,192.5)),inReach=(x,y,r=.5)=>{let ok=false;each(x-r,y-r,x+r,y+r,i=>{if(reach[i]>=0)ok=true});return ok};
const parkCells=[];each(X0,Y0,X0+NX*C,Y0+NY*C,(i,x,y)=>{if(!shut[i]&&T.inPark(x,y))parkCells.push(i)});
const lost=new Set(parkCells.filter(i=>reach[i]<0)),pockets=[];for(const i of lost){const q=[i];lost.delete(i);for(let n=0;n<q.length;n++)for(const d of[1,-1,NX,-NX])if(lost.has(q[n]+d)){lost.delete(q[n]+d);q.push(q[n]+d)}pockets.push(q)}
const cells=parkCells.filter(i=>reach[i]>=0);
if(want('map')){pockets.sort((a,b)=>b.length-a.length);log('free park ground',Math.round(parkCells.length*C*C),'m2, reached on foot from gate 4',(cells.length/parkCells.length*100).toFixed(2)+' %, closed corners',pockets.length);for(const q of pockets.filter(q=>q.length*C*C>=1))log('   closed',r1(q.length*C*C),'m2 near',P(...at(q[q.length>>1])));
 const places={gate:T.GATE,side:T.SIDE,stone:T.STONE,memorial:[114,293],memorialLeft:[108,293],memorialRight:[120,293],terrace:[95,243],terraceSouth:[92,228],terraceNorth:[92,258],machines:[121,268],fallView:[123.5,379],shed:[60,413],parking:[111,247],park2:[121,250],north:[186,690]};
 const bad=Object.entries(places).filter(([,p])=>!inReach(...p,1.5)).map(e=>e[0]);check('places can be reached',!bad.length,bad.join());
 const w=[];T.WAYS.forEach(([q],i)=>q.forEach(p=>{if(!inReach(...p,.3))w.push(i+':'+P(...p))}));check('every point of every path can be reached',!w.length,w.slice(0,6).join(' '));
 const sp=G.spots.filter(s=>T.inPark(s.x,s.y)&&!inReach(s.x,s.y,s.r-.2)).map(s=>s.label);check('every play spot can be reached',!sp.length,sp.join())}

// way over the map with some room on both sides
const route=(a,b)=>{const ok=new Map([[a,-1]]),q=[a];for(let n=0;n<q.length;n++){const i=q[n];if(i===b){const p=[];for(let k=b;k>=0;k=ok.get(k))p.push(at(k));p.reverse();const o=[];p.forEach((z,k)=>{if(k%6===0||k===p.length-1)o.push(z)});return o}for(const d of[1,-1,NX,-NX,NX+1,NX-1,-NX+1,-NX-1]){const j=i+d;if(reach[j]>=0&&!ok.has(j)&&!shut[j+1]&&!shut[j-1]&&!shut[j+NX]&&!shut[j-NX]){ok.set(j,i);q.push(j)}}}return null};
// one frame, then look whether the player stands where nobody may stand
let wet=0,inWall=0,deep=0,far=0,frames=0,lx=0,ly=0;const frame=async(dt=DT)=>{lx=me.x;ly=me.y;const held={...key};await tick(dt);if(TALK.talking()){TALK.close();Object.assign(key,held)}/* a phone call or a joke lets go of all keys: close it and walk on */frames++;if(T.inLake(me.x,me.y))wet++;if(!(me.x===me.x&&me.y===me.y)||G.within(me.x,me.y,1.7))inWall++;const w=wall(me.x,me.y);if(w<.3)deep++;if(H(me.x-lx,me.y-ly)>1.6)far++},tick=async(dt,n=1)=>{for(;n--;)if(window.__tick){window.__skip=true;__tick(dt);window.__skip=false}else await step(1,dt)};
const counts=()=>`frames ${frames}, in the water ${wet}, in a building ${inWall}, closer than 0.3 m to a wall ${deep}, jumps ${far}`,clean=()=>!wet&&!inWall&&!far;
// walk along points with key W like a person who looks where he goes. Returns '' or where it got stuck
const follow=async(q,{dt=DT,run=false,tol=.7}={})=>{key.KeyW=1;key.ShiftLeft=run?1:0;for(const p of q){let n=0,best=1e9,side=0;while(H(p[0]-me.x,p[1]-me.y)>tol){const d=H(p[0]-me.x,p[1]-me.y);if(d<best-.02){best=d;n=0}else n++;if(n>140){clear();return P(me.x,me.y)+' on the way to '+P(...p)}face(...p);if(n>12)me.yaw+=((n/20|0)%2?1.2:-1.2);await frame(dt)}}clear();return''};
const rev=q=>[...q].reverse(),shift=(q,o)=>q.map((p,i)=>{const a=q[Math.max(0,i-1)],b=q[Math.min(q.length-1,i+1)],l=H(b[0]-a[0],b[1]-a[1])||1;return[p[0]-(b[1]-a[1])/l*o,p[1]+(b[0]-a[0])/l*o]});
const ways=T.WAYS.map(w=>w[0]);

// ---- all paths, bridges, gates with real frames, in the middle and near both kerbs
if(want('ways')){const bad=[],go=async(n,q,o)=>{[me.x,me.y]=q[0];const s=await follow(q,o);if(s)bad.push(n+' '+s)};
 await go('round',[[22.7,184],[20.6,192.5],[-13,189.5],...ways[0],...ways[1].slice(1),[95,250],[95.5,262],...rev(ways[1]),[113,293],...rev(T.DRIVE),[106,212],[100,211.5],[60,203],[22.7,195],[22.7,184]]);
 for(let i=0;i<ways.length;i++){const q=ways[i],w=T.WAYS[i][1]/2-.7;await go('way '+i,shift(q,w),{run:true});await go('way '+i+' back',rev(shift(q,-w)),{run:true})}
 for(const[i,b]of T.BRIDGES.entries())for(const o of[-.6,.6]){await go('bridge '+i,shift(b,o));await go('bridge back '+i,rev(shift(b,o)))}
 await go('main gate in and out',[[105.5,213],[106.4,222],[107,240],[107.6,262],[109,280],[113,289],[109,280],[107,240],[105.5,213]]);await go('side gate in and out',[[-13.3,189],[-13.3,198],[-13.3,189]]);
 check('all paths, bridges and gates both ways',!bad.length&&clean(),bad.join(' | '),counts())}

// ---- long walks between random places in the woods, on lawns, by bamboo, palms, hedges
if(want('woods')){const bad=[];let m=0,done=0;const near=t=>{for(let k=0;k<40;k++){const a=rnd()*2*PI,i=ix(t.x+Math.cos(a)*(t.r+.6),t.y+Math.sin(a)*(t.r+.6));if(reach[i]>=0)return i}return-1};
 for(let k=0;k<30;k++){const t=trees[rnd()*trees.length|0],a=near(t);let b=-1;for(let j=0;j<300&&b<0;j++){const u=trees[rnd()*trees.length|0];if(H(u.x-t.x,u.y-t.y)<90&&H(u.x-t.x,u.y-t.y)>25)b=near(u)}if(a<0||b<0)continue;const q=route(a,b);if(!q)continue;[me.x,me.y]=q[0];await frame();const s=await follow(q,{run:k%2===1,dt:k%3?DT:1/60,tol:.6});done++;m+=q.length*1.5;if(s)bad.push(s)}
 // straight at every kind of trunk: it must stop the player or let him slide round, never hold him
 let held=0,through=0,n=0;const kinds=[trees.filter(t=>t.r<.5),trees.filter(t=>t.r===.5),trees.filter(t=>t.r>.7)];for(const l of kinds)for(let k=0;k<25;k++){const t=l[rnd()*l.length|0],i=near(t);if(!t||i<0)continue;n++;[me.x,me.y]=at(i);await frame();for(let j=0;j<30;j++){face(t.x,t.y);key.KeyW=1;await frame();if(H(me.x-t.x,me.y-t.y)<t.r-.12)through++}clear();const s=[me.x,me.y];let d=0;for(let z=0;z<8&&d<1;z++){me.yaw=z*PI/4;for(let j=0;j<8;j++){key.KeyW=1;await frame()}clear();d=Math.max(d,H(me.x-s[0],me.y-s[1]))}if(d<1){held++;bad.push('held at '+P(...s))}}
 check('woods: '+done+' long walks, '+Math.round(m)+' m; '+n+' trunks, palms, bamboo',!bad.length&&!held&&!through&&done>20&&clean(),bad.join(' | '),'inside a trunk',through,counts())}

// ---- water's edge: 5,000 steps with keys in real frames
if(want('edge')){const w0=wet,L=T.LAKE;let still=0,n=0;const bad=[];while(n<5000){let p;do{const a=L[rnd()*L.length|0],r=rnd()*2*PI;p=[a[0]+Math.cos(r)*1.2,a[1]+Math.sin(r)*1.2]}while(shut[ix(...p)]||reach[ix(...p)]<0);[me.x,me.y]=p;await frame();let d=0;const s=[...p];for(let j=0;j<100;j++){if(j%12===0){const a=L.reduce((m,q)=>H(q[0]-me.x,q[1]-me.y)<H(m[0]-me.x,m[1]-me.y)?q:m);face(...a);me.yaw+=(rnd()-.5)*3;key.KeyW=1;key.ShiftLeft=rnd()<.5?1:0;key.KeyA=rnd()<.25?1:0;key.KeyD=rnd()<.25?1:0}await frame(rnd()<.5?DT:1/60);n++;d=Math.max(d,H(me.x-s[0],me.y-s[1]))}clear();if(d<1.5){still++;bad.push(P(...s))}}
 // the same with the plain mover, much more of it
 let m=0,w2=0;for(let k=0;k<400;k++){let p;do{const a=L[rnd()*L.length|0],r=rnd()*2*PI;p=[a[0]+Math.cos(r)*1.5,a[1]+Math.sin(r)*1.5]}while(T.inLake(...p)||reach[ix(...p)]<0);[me.x,me.y]=p;for(let j=0;j<60;j++){const a=rnd()*2*PI;for(let z=0;z<4;z++)G.move(Math.cos(a)*.3,Math.sin(a)*.3);m++;if(T.inLake(me.x,me.y))w2++}}
 check("water's edge: "+n+' steps with keys, '+m+' with the mover',wet===w0&&!w2&&!still,'in the water',wet-w0+w2,'did not get away',still,bad.join(' '),counts())}

// ---- 200 random places on lawns and in the woods: at least 5 m away again, trying directions like a person
if(want('start')){const bad=[],start=async(i,name='')=>{[me.x,me.y]=at(i);await frame();const s=[me.x,me.y];let d=0;for(let z=0;z<24&&d<5;z++){me.yaw=rnd()*2*PI;for(let j=0;j<45&&d<5;j++){key.KeyW=1;await frame();d=H(me.x-s[0],me.y-s[1])}}clear();if(d<5)bad.push(name+P(...at(i))+' only '+r1(d)+' m')};
 const mid=i=>{const[x,y]=at(i);return!T.WAYS.some(([q,w])=>T.near(x,y,q)<w/2)&&!T.onDrive(x,y)},l=cells.filter(mid);for(let k=0;k<200;k++)await start(l[rnd()*l.length|0]);
 for(const[n,[x,y,r]]of Object.entries({play:T.PLAY,machines:T.GYM,terrace:[93.5,243,13],memorial:[114,294,9],parking:[115,251,8]})){const q=cells.filter(i=>{const p=at(i);return H(p[0]-x,p[1]-y)<r});for(let k=0;k<20;k++)await start(q[rnd()*q.length|0],n+' ')}
 check('300 random starting points, 5 m away',!bad.length&&clean(),bad.join(' | '),counts())}

// ---- play area: ladder feet, slide ends, all round the towers, edge of the ground
if(want('play')){const bad=[],[x,y,r]=T.PLAY,hub=cells.find(i=>H(at(i)[0]-x,at(i)[1]-y)<4),pts=[];for(let k=0;k<16;k++)pts.push(['edge',[x+Math.cos(k*PI/8)*(r+.5),y+Math.sin(k*PI/8)*(r+.5)]]);
 for(const s of G.spots.filter(s=>s.way)){pts.push(['ladder '+s.label,[s.x,s.y]]);for(const l of s.way.lanes)pts.push(['end of '+l.name,l.out])}
 for(const[n,p]of pts){let c=-1,b=2.6;each(p[0]-2.6,p[1]-2.6,p[0]+2.6,p[1]+2.6,(i,X,Y)=>{const d=H(X-p[0],Y-p[1]);if(reach[i]>=0&&!shut[i+1]&&!shut[i-1]&&!shut[i+NX]&&!shut[i-NX]&&d<b){b=d;c=i}});if(c<0){if(n==='edge')log('   no free ground at the edge',P(...p));else bad.push(n+' closed '+P(...p));continue}if(n!=='edge'&&b>1.3)bad.push(n+' '+r1(b)+' m from free ground');const q=route(hub,c);if(!q){bad.push(n+' no way');continue}[me.x,me.y]=q[0];const s=await follow(q,{tol:.5})||await follow(rev(q),{tol:.5});if(s)bad.push(n+' '+s)}
 // a full turn on every slide, then walk off
 let rides=0;for(const s of G.spots.filter(s=>s.way))for(let i=0;i<s.way.lanes.length;i++){[me.x,me.y]=[s.x,s.y];await tick(DT,6);clear();G.startMatch(s);let n=0,test=G.spots.find(z=>z.test&&z.label==='Slide again');while(G.match&&n++<600){const t=test?.test();if(t?.ph==='top'&&t.lane!==i){key[i>t.lane?'KeyD':'KeyA']=1;await tick(DT,1);clear();await tick(DT,1);continue}key.Space=t?.ph==='top'&&t.lane===i&&n%4<2?1:0;await tick(DT,1)}clear();if(G.match){bad.push('slide does not end '+s.label);G.endMatch();continue}rides++;await tick(DT,2);const a=[me.x,me.y];if(wall(...a)<.3||T.inLake(...a))bad.push('slide leaves you in a wall '+P(...a));let d=0;for(let z=0;z<16&&d<3;z++){me.yaw=rnd()*2*PI;for(let j=0;j<18&&d<3;j++){key.KeyW=1;await frame();d=H(me.x-a[0],me.y-a[1])}}clear();if(d<3)bad.push('stuck after slide '+s.label+' '+i+' '+P(...a))}
 check('play area: '+pts.length+' places there and back, '+rides+' slides ridden',!bad.length&&clean(),bad.join(' | '),counts())}

// ---- scooter with keys
const rideTo=async(q,v=6)=>{for(const p of q){let n=0,b=1e9;while(H(p[0]-me.x,p[1]-me.y)>2.2){const d=H(p[0]-me.x,p[1]-me.y),e=wrap(Math.atan2(-(p[0]-me.x),p[1]-me.y)-me.yaw);if(d<b-.02){b=d;n=0}else n++;if(n>160){clear();return P(me.x,me.y)+' on the way to '+P(...p)}key.KeyW=me.v<(Math.abs(e)>.5?2.5:v)?1:0;key.KeyS=me.v>v+1?1:0;key.ArrowLeft=e>.06?1:0;key.ArrowRight=e<-.06?1:0;await frame();if(me.mode!=='ride'){clear();return'thrown off at '+P(me.x,me.y)}}}clear();return''};
if(want('ride')){const bad=[],ride=async p=>{clear();G.mode('walk');[me.x,me.y]=p;await tick(DT,2);G.mode('ride');await tick(DT,1)};let off=0;
 await ride([98,211]);face(106,213);let s=await rideTo([[105.6,213],[106.4,222],[107,240],[107.6,262],[109,280],[112,288]]);if(s)bad.push('in: '+s);
 // turn round by the memorial and out again
 s=await rideTo([[116,291],[112,293],[109,283],[107.4,262],[106.8,240],[105.9,222],[105.2,213],[96,210.5]]);if(s)bad.push('out: '+s);
 await ride([107,238]);face(107.2,242);s=await rideTo([[108.5,242],[113,246.4],[117,246.5]],3.5);if(s)bad.push('parking: '+s);s=await rideTo([[111,247],[107.2,254],[107.5,262]],3.5);if(s)bad.push('out of parking: '+s);
 log('   through the gate, drive, parking',bad.length?bad.join(' | '):'fine');
 // side gate: must not get into the garden
 await ride([-13,186.5]);face(-13,200);for(let k=0;k<160;k++){key.KeyW=1;await frame()}clear();if(T.inPark(me.x,me.y,0)&&T.near(me.x,me.y,T.PARK,true)>2)bad.push('scooter came through the side gate to '+P(me.x,me.y));log('   side gate keeps the scooter at',P(me.x,me.y));{const a=[me.x,me.y];s=await(async()=>{key.KeyS=1;for(let k=0;k<60;k++)await frame();clear();return H(me.x-a[0],me.y-a[1])})();if(s<3)bad.push('cannot back off from the side gate '+r1(s))}
 // 60 wild rides on the drive: never in the garden, never far away, always able to go on
 let worst=0,stuck=0,gard=0;for(let k=0;k<60;k++){const D=T.DRIVE,p=k%4===3?[111+rnd()*3,246.5]:D[2+(rnd()*(D.length-3)|0)];await ride(p);me.yaw=rnd()*2*PI;let run=0,mx=0;const s0=[me.x,me.y];for(let j=0;j<120;j++){if(j%15===0){key.KeyW=rnd()<.75?1:0;key.KeyS=key.KeyW?0:1;key.ArrowLeft=rnd()<.4?1:0;key.ArrowRight=!key.ArrowLeft&&rnd()<.5?1:0;key.ShiftLeft=rnd()<.3?1:0}const a=[me.x,me.y];await frame();worst=Math.max(worst,H(me.x-a[0],me.y-a[1]));if(T.inPark(me.x,me.y)&&!T.onDrive(me.x,me.y))gard++;if(T.inLake(me.x,me.y))gard++}clear();
   // still able to drive off: forwards, then backwards
   const a=[me.x,me.y];let d=0;for(const kk of['KeyW','KeyS','KeyW','KeyS']){key[kk]=1;for(let j=0;j<30&&d<2;j++){await frame();d=Math.max(d,H(me.x-a[0],me.y-a[1]))}clear()}if(d<1.2){stuck++;bad.push('scooter stuck '+P(...a)+' yaw '+r1(me.yaw))}
   // get off: free place, and 5 m away on foot
   G.mode('walk');await frame();const b=[me.x,me.y];if(wall(...b)<.3||T.inLake(...b)||G.within(...b,1.7)){off++;bad.push('got off in a wall '+P(...b))}let e=0;for(let z=0;z<16&&e<5;z++){me.yaw=rnd()*2*PI;for(let j=0;j<45&&e<5;j++){key.KeyW=1;await frame();e=H(me.x-b[0],me.y-b[1])}clear()}if(e<5){off++;bad.push('stuck after getting off '+P(...b))}}
 log('   60 wild rides: biggest step in one frame',worst.toFixed(2),'m, frames in the garden',gard,', stuck',stuck,', bad places after getting off',off);if(worst>1.6)bad.push('thrown '+worst.toFixed(1)+' m');if(gard)bad.push('in the garden '+gard);
 // scooter button while standing in the garden: may not trap the player
 const held=[];for(let k=0;k<12;k++){let i;do i=cells[rnd()*cells.length|0];while(T.onDrive(...at(i))||T.near(...at(i),T.PARK,true)<3);await ride(at(i));const a=[me.x,me.y];let d=0;key.KeyW=1;for(let z=0;z<6&&d<2;z++){for(let j=0;j<20;j++){await frame();d=Math.max(d,H(me.x-a[0],me.y-a[1]))}me.yaw+=1.1}clear();if(d<2)held.push(P(...a));if(d>40)bad.push('sent away from '+P(...a));if(me.mode==='ride')bad.push('rides in the garden '+P(me.x,me.y))}if(held.length)bad.push('scooter button in the garden holds the player '+held.length+' of 12');
 clear();G.mode('walk');check('scooter',!bad.length&&clean(),bad.join(' | '),counts())}

// ---- the drone may stop anywhere, also over the lake or in a closed corner: walking must work then
if(want('land')){const bad=[],pts=[[45,240],[60,270],[0,215],[88,215],[40,204]];for(const q of pockets.filter(q=>q.length>5).slice(0,40))pts.push(at(q[q.length>>1]));for(const m of['walk','ride'])for(const p of pts){G.mode('fly');me.h=20;[me.x,me.y]=p;await tick(DT,2);G.mode(m);await tick(DT,3);if(T.inLake(me.x,me.y)){bad.push(m+' in the lake '+P(...p));continue}if(m==='ride')continue;const a=[me.x,me.y];let d=0;for(let z=0;z<24&&d<5;z++){me.yaw=rnd()*2*PI;for(let j=0;j<45&&d<5;j++){key.KeyW=1;await tick(DT,1);d=H(me.x-a[0],me.y-a[1])}clear()}if(d<5)bad.push('closed in at '+P(...a))}G.mode('walk');check('coming down from the drone, '+pts.length+' places',!bad.length,bad.slice(0,12).join(' | '),bad.length>12?'and '+(bad.length-12)+' more':'')}

// ---- outside road from gate 4 to both gates: what is really drawn between 0.3 and 1.8 m, and the walls. 2 m must be free
if(want('road')){const x0=-22,x1=116,y0=183,y1=232,c=.2,w=Math.round((x1-x0)/c),h=Math.round((y1-y0)/c),sol=new Float32Array(w*h).fill(9),who=new Array(w*h),THREE=ctx.THREE;G.scene.updateMatrixWorld();
 const v=[new THREE.Vector3(),new THREE.Vector3(),new THREE.Vector3()],M=new THREE.Matrix4(),I=new THREE.Matrix4(),box=new THREE.Box3();let tri=0;
 const put=(g,mat,name)=>{const p=g.attributes.position,ix=g.index,n=ix?ix.count:p.count;for(let i=0;i<n;i+=3){for(let k=0;k<3;k++)v[k].fromBufferAttribute(p,ix?ix.getX(i+k):i+k).applyMatrix4(mat);const lo=Math.min(v[0].y,v[1].y,v[2].y),hi=Math.max(v[0].y,v[1].y,v[2].y);if(hi<.3||lo>1.8)continue;const X=v.map(q=>q.x),Y=v.map(q=>-q.z);if(Math.max(...X)<x0||Math.min(...X)>x1||Math.max(...Y)<y0||Math.min(...Y)>y1)continue;tri++;for(let a=0;a<3;a++){let p=v[a],q=v[(a+1)%3];const cut=(p,q,h)=>p.y===q.y?p:p.clone().lerp(q,Math.max(0,Math.min(1,(h-p.y)/(q.y-p.y))));if(Math.max(p.y,q.y)<.3||Math.min(p.y,q.y)>1.8)continue;const A=p.y<.3?cut(p,q,.3):p.y>1.8?cut(p,q,1.8):p,B=q.y<.3?cut(q,p,.3):q.y>1.8?cut(q,p,1.8):q,l=H(A.x-B.x,A.z-B.z),m=Math.ceil(l/.1)||1;for(let k=0;k<=m;k++){const t=k/m,i=Math.round((A.x+(B.x-A.x)*t-x0)/c),j=Math.round((-(A.z+(B.z-A.z)*t)-y0)/c);if(i>=0&&j>=0&&i<w&&j<h){sol[j*w+i]=0;who[j*w+i]=name}}}}};
 const skip=o=>{for(;o;o=o.parent)if(!o.visible&&o.name!=='talav')return true};
 const moving=new Set(G.mods.flatMap(m=>m.live&&m.name!=='talav'?[m.live]:[])),isMoving=o=>{for(;o;o=o.parent)if(moving.has(o))return true};
 for(const p of[[24,192],[-12,191],[104,213]]){[me.x,me.y]=p;await tick(DT,4);G.scene.updateMatrixWorld();G.scene.traverse(o=>{if(!o.isMesh||o.isSkinnedMesh||skip(o)||isMoving(o)||!o.geometry.attributes.position)return;const g=o.geometry;if(!g.boundingBox)g.computeBoundingBox();const ok=m=>{box.copy(g.boundingBox).applyMatrix4(m);return box.max.x>x0&&box.min.x<x1&&-box.min.z>y0&&-box.max.z<y1&&box.max.y>.3&&box.min.y<1.8},nm=o.name||o.parent?.name||o.material.name||o.material.type;if(o.isInstancedMesh){for(let i=0;i<o.count;i++){o.getMatrixAt(i,I);M.multiplyMatrices(o.matrixWorld,I);if(ok(M))put(g,M,nm+' x'+o.count+' '+P(M.elements[12],-M.elements[14]))}}else if(ok(o.matrixWorld))put(g,o.matrixWorld,nm)});}
 for(const s of segs){const l=H(s[1][0]-s[0][0],s[1][1]-s[0][1]),m=Math.ceil(l/.1)||1;for(let k=0;k<=m;k++){const i=Math.round((s[0][0]+(s[1][0]-s[0][0])*k/m-x0)/c),j=Math.round((s[0][1]+(s[1][1]-s[0][1])*k/m-y0)/c);if(i>=0&&j>=0&&i<w&&j<h){sol[j*w+i]=0;who[j*w+i]??='wall '+P(...s[0])}}}
 // distance to the nearest thing, then the widest way
 const full=[];for(let i=0;i<w*h;i++)if(!sol[i])full.push(i);const R=8;for(const f of full){const fx=f%w,fy=f/w|0;for(let j=-R;j<=R;j++)for(let i=-R;i<=R;i++){const X=fx+i,Y=fy+j;if(X<0||Y<0||X>=w||Y>=h)continue;const d=H(i,j)*c;if(d<sol[Y*w+X])sol[Y*w+X]=d}}
 const id=(x,y)=>Math.round((y-y0)/c)*w+Math.round((x-x0)/c),wide=(a,b)=>{let best=0,way=[];for(let r=.4;r<=1.6;r+=.1){const q=[id(...a)],s=new Map([[q[0],-1]]);for(let n=0;n<q.length;n++)for(const d of[1,-1,w,-w]){const j=q[n]+d;if(j>=0&&j<w*h&&(d*d>1||(j/w|0)===(q[n]/w|0))&&!s.has(j)&&sol[j]>=r-1e-6){s.set(j,q[n]);q.push(j)}}if(!s.has(id(...b)))return[best*2,way];best=r;way=[];for(let k=id(...b);k>=0;k=s.get(k))way.push([x0+k%w*c,y0+(k/w|0)*c])}return[best*2,way]};
 log('   triangles looked at',tri);for(const[n,a,b]of[['gate 4 to the main gate',[22,191.5],[106,224]],['gate 4 to the side gate',[22,191.5],[-13.3,196]]]){const[m,way]=wide(a,b),q=way.reverse().filter((_,i)=>i%30===0).map(p=>P(...p)).join(' ');check(n+': free width at least '+r1(m)+' m',m>=2,q)}
 // things standing in the straight line, for information
 const seen={};for(const q of[[[22,192.5],[60,201],[105,211.5]]])for(let k=0;k<400;k++){const t=k/400*2,i=Math.min(1,t|0),f=t-i,X=q[i][0]+(q[i+1][0]-q[i][0])*f,Y=q[i][1]+(q[i+1][1]-q[i][1])*f;for(let o=-1;o<=1;o+=.2){const z=id(X,Y+o);if(who[z]){seen[who[z]]??=P(X,Y+o)}}}log('   on the straight line',JSON.stringify(seen).slice(0,700))}

{let nan=0;const s=G.scene.getObjectByName('talav');s.traverse(o=>{const p=o.geometry?.attributes?.position?.array;if(p)for(let i=0;i<p.length;i++)if(p[i]!==p[i]){nan++;break}if(o.matrixWorld.elements.some(e=>e!==e))nan++});check('no broken numbers in the park',!nan,nan)}
log(fails.length?'TALAV FAILED: '+fails.join(' | '):'TALAV OK','total',counts());
