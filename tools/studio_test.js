// The Architecture studio: enter, let it move, then check people, furniture and ways. Use: shot.py '["start",{"js":"@studio_test.js"}]'
(()=>{const G=__g,{hypot,min,max,abs}=Math,r=G.ROOMS.find(q=>q.id==='arch'),m=G.mods.find(q=>q.room==='arch'),[X,Y]=r.c,W=r.w/2,D=r.d/2,out={};
if(!document.getElementById('start').hidden)document.getElementById('play').click();G.enter(r);for(let i=0;i<40;i++){m.update(.05);r.sq.update(.05)}
const a=m.test.cast;out.people=a.length;out.students=a.filter(q=>q.job!=='teacher').length;
const S=G.ctx.solids.filter(([c,d])=>abs((c[0]+d[0])/2-X)<=W&&abs((c[1]+d[1])/2-Y)<=D);
const near=(x,y)=>min(...S.map(([c,d])=>{const dx=d[0]-c[0],dy=d[1]-c[1],t=max(0,min(1,((x-c[0])*dx+(y-c[1])*dy)/(dx*dx+dy*dy||1)));return hypot(x-c[0]-dx*t,y-c[1]-dy*t)}));
// every free place (player radius .45, room edges, people) must be reachable from the door
const g=.15,nx=Math.ceil(r.w/g),ny=Math.ceil(r.d/g),ok=[];for(let i=0;i<nx;i++)for(let j=0;j<ny;j++){const x=X-W+(i+.5)*g,y=Y-D+(j+.5)*g;ok[i*ny+j]=abs(x-X)<=W-.45&&y-Y>=-D+.5&&y-Y<=D-.45&&near(x,y)>=.45&&a.every(p=>hypot(p.x-x,p.y-y)>(p.clip==='sit'?.42:.52))}
const s=Math.floor((r.start[0]-X+W)/g)*ny+Math.floor((r.start[1]-Y+D)/g),seen=new Set([s]),Q=[s];for(const q of Q)for(const n of[q+ny,q-ny,q%ny<ny-1?q+1:-1,q%ny?q-1:-1])if(ok[n]&&!seen.has(n)){seen.add(n);Q.push(n)}
out.startFree=!!ok[s];out.pockets=ok.map((v,q)=>v&&!seen.has(q)?[+(-W+((q/ny|0)+.5)*g).toFixed(1),+(-D+(q%ny+.5)*g).toFixed(1)]:0).filter(Boolean).filter((_,i)=>i%6==0);out.freeCells=ok.filter(Boolean).length;out.cutOff=out.freeCells-seen.size;
let bad=0,moved=0;const p0=a.map(q=>[q.x,q.y]),h0=a.map(q=>q.R?.p.clone());for(let i=0;i<600;i++){m.update(.05);r.sq.update(.05);a.forEach((q,k)=>{if(q.R)moved=max(moved,q.R.p.distanceTo(h0[k]));for(const M of q.M)if(!M.elements.every(Number.isFinite))bad++})}
out.badNumbers=bad;out.bodyMoved=max(...a.map((q,k)=>hypot(q.x-p0[k][0],q.y-p0[k][1])));out.handMoved=+moved.toFixed(2);
// lowest point of the standing people's feet, metres above the floor
out.feet=a.filter(q=>q.clip!=='sit').map(q=>+min(...['L Toe0','R Toe0','L Foot','R Foot'].map(n=>q.joint(n).y)).toFixed(3));
// hand to target
out.handMiss=a.filter(q=>q.R).map(q=>q.job+' '+q.joint('R Hand').distanceTo(q.R.p).toFixed(2));
let t0=performance.now();for(let i=0;i<300;i++){m.update(.016);r.sq.update(.016)}out.msPerFrame=+((performance.now()-t0)/300).toFixed(2);
return JSON.stringify(out)})()
