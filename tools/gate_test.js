(()=>{// walks and rides at the gates in many ways. Good: stop30 30, all "ok" true
const G=__g,me=G.me,b=G.ctx.gates,g=n=>b.find(q=>q.name===n),bag=G.ctx.bag,res={};document.getElementById('start').hidden=true;document.getElementById('hud').hidden=false;
const shut=()=>document.getElementById('talk')?.remove();
// from side o0 to the other side with steps like the game makes. returns the last o
const go=(q,s,o0,dir,step,mode,n=140,tilt=0)=>{G.mode('fly');me.x=600;G.move(0,0);G.mode(mode);[me.x,me.y]=q.P(s,o0);G.move(0,0);const vx=q.v[0]*dir+q.u[0]*tilt,vy=q.v[1]*dir+q.u[1]*tilt,l=Math.hypot(vx,vy);let far=-99;for(let i=0;i<n;i++){G.move(vx/l*step,vy/l*step);const o=q.so(me.x,me.y)[1];far=Math.max(far,o*dir)}return far*dir};
const set=(id,shown,h)=>{bag.id=id;bag.got.gate3=shown;bag.helmet=h};
const g3=g('Gate 3'),many=(q,mode,dir,o0)=>{let c=0,w=[];for(let i=0;i<30;i++){const o=go(q,-2.2+i%8*.62,o0,dir,.05+i%6*.05,mode,i%6?140:260,(i%3-1)*.18);if(o*dir>1)c++;w.push(+o.toFixed(1))}return[c,Math.min(...w),Math.max(...w)]};
set(false,false,false);res.noCardWalk=many(g3,'walk',1,-7);res.noCardRide=many(g3,'ride',1,-8);res.outWalk=many(g3,'walk',-1,6).map(x=>x);res.outRide=many(g3,'ride',-1,6);
set(true,true,false);res.cardWalk=many(g3,'walk',1,-7);res.cardRideNoHelmet=many(g3,'ride',1,-8);set(true,true,true);res.cardRideHelmet=many(g3,'ride',1,-8);
for(const q of b){if(q===g3)continue;set(false,false,false);const a=many(q,'walk',1,-7)[0],r=many(q,'ride',1,-8)[0],o=many(q,'ride',-1,6)[0];set(false,false,true);res[q.name]={walkIn:a,rideNoHelmet:r,rideOut:o,rideHelmet:many(q,'ride',1,-8)[0]}}
set(false,false,false);G.mode('walk');shut();const m=G.ctx;[me.x,me.y]=m.gateStart;res.startFree=!G.within(me.x,me.y,1.7);{const[x,y]=[me.x,me.y];G.move(0,0);res.startPushed=+Math.hypot(me.x-x,me.y-y).toFixed(2)}/* walk from the start to the counter of the shop, then out again */{const t=m.shopAt(-.6,-1.1);for(let i=0;i<400;i++){const dx=t[0]-me.x,dy=t[1]-me.y,l=Math.hypot(dx,dy);if(l<.3)break;G.move(dx/l*.2,dy/l*.2)}res.toShop=+Math.hypot(t[0]-me.x,t[1]-me.y).toFixed(2);res.shopBlocked=!G.within(...m.shopAt(0,2),1.7)?'NO':'yes'}return JSON.stringify(res)})()
