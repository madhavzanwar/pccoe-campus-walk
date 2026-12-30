(()=>{const G=__g,me=G.me,fr=(x,z)=>[-8.6+.652*x+.758*z,-25+.758*x-.652*z],out={};G.leave();const seg=(x,y,a,b)=>{const dx=b[0]-a[0],dy=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*dx+(y-a[1])*dy)/(dx*dx+dy*dy||1)));return Math.hypot(a[0]+dx*t-x,a[1]+dy*t-y)};
const go=(mode,pts)=>{G.mode(mode);[me.x,me.y]=pts[0];let stops=0,n=0,slow=0;for(const p of pts.slice(1)){let k=0;while(Math.hypot(p[0]-me.x,p[1]-me.y)>.5&&k++<900){const a=Math.atan2(p[1]-me.y,p[0]-me.x),x=me.x,y=me.y;me.yaw=a-Math.PI/2;G.move(Math.cos(a)*.18,Math.sin(a)*.18);n++;if(Math.hypot(me.x-x,me.y-y)<.05){slow++;if(slow>25){stops++;(out.where||=[]).push([mode,((me.x+8.6)*.652+(me.y+25)*.758).toFixed(1),((me.x+8.6)*.758-(me.y+25)*.652).toFixed(1),'nearest wall '+Math.min(...G.ctx.solids.map(s=>seg(me.x,me.y,...s))).toFixed(2)].join(' '));[me.x,me.y]=p;slow=0}}else slow=0}if(k>=900)stops++}return stops};
// from the Mechanical side along the front to the other end, up the steps, in under the building
const way=i=>{const o=(i%7-3)*.35;return[fr(-9.3+o*.7,50),fr(-9.3+o*.7,22),fr(-9.3+o,4),fr(-6,2+i%3),fr(-2,8+o),fr(2,8+o)]};
out.walk=0;out.ride=0;for(let i=0;i<20;i++){out.walk+=go('walk',way(i));out.ride+=go('ride',way(i).slice(0,3))}
out.toCounter=0;for(let i=0;i<10;i++)out.toCounter+=go('walk',[fr(-4,2.8),fr(1.6,2.9),fr(5.2,3.1),fr(7,3.9)]);
out.underTent=0;for(const z of[18.5,25,31.5])out.underTent+=go('walk',[fr(-13.7,z-3),fr(-13.7,z-1.8)]);
// canteen people: nobody walks through walls or parked things
const T=G.mods.find(m=>m.test?.WK).test,c=fr(15,10),S=G.ctx.solids.filter(s=>Math.hypot(s[0][0]-c[0],s[0][1]-c[1])<45),touch={};let coffee=0;const min={};
me.x=900;for(let k=0;k<6000;k++)for(const a of T.WK){T.step(a,.05);if(a.line==='coffee'&&a.carry)coffee++;if(k%4)continue;for(const s of S){const d=seg(a.x,a.y,...s);if(d<.16){const q=a.line+a.i+' '+a.st+' '+a.px.toFixed(0)+','+a.pz.toFixed(0);touch[q]=(touch[q]||0)+1}}}out.coffee=coffee;out.touch=touch;
// walkers on the campus lane against posts, pots and benches
[me.x,me.y]=fr(-9.5,20);const A=fr(-9.5,6),B=fr(-9.5,45);out.laneGap=Math.min(...G.ctx.solids.filter(s=>{const x=(s[0][0]+8.6)*.652+(s[0][1]+25)*.758,z=(s[0][0]+8.6)*.758-(s[0][1]+25)*.652;return z>6&&z<45&&x<-8&&x>-16}).map(s=>Math.min(seg(s[0][0],s[0][1],A,B),seg(s[1][0],s[1][1],A,B)))).toFixed(2);
// football, coffee
const F=G.mods.find(m=>m.m&&m.fr),p3=F.m.p[3],b0=[p3.x,p3.y];let far=-99;for(let i=0;i<1800;i++){F.update(.033,i*.033);if(i%6===0)for(const p of F.m.p){const q=F.fr.to(p.x,p.y);far=Math.max(far,(q[0]+8.6)*.652+(q[1]+25)*.758)}}out.football={moved:Math.hypot(p3.x-b0[0],p3.y-b0[1]).toFixed(1),closest:far.toFixed(1)+' (wall -16.4, tents -15.95)'};
let got=0;addEventListener('campus',e=>{if(e.detail==='coffee')got=1});const s=G.spots.find(s=>s.label==='Coffee shop');G.startMatch(s);document.querySelectorAll('#game button').forEach(b=>b.textContent==='Buy coffee'&&b.click());out.bought=got;G.endMatch();out.shop=[s.x.toFixed(2),s.y.toFixed(2)];
return JSON.stringify(out)})()
