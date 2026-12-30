// The wide ground in front of the boys hostel: kabaddi on red soil by the hostel, cricket on the dry grass in the middle,
// volleyball on the hard court beside the sports complex. All to watch.
import * as THREE from 'three';
import {volley,VC,VA,cx,cy,toU,toV} from './ground_volley.js';
import {cricket,PC,PA,px,py} from './ground_cricket.js';
import {kabaddi,KC,KA,kx,ky,kS,kT} from './ground_kabaddi.js';
import {Players,loadHands} from './ground_people.js';
import {dress} from '../uniform.js';
import {person,setup,drive,Y0} from './ground_move.js';
import {surface,chalk,Kit,volleyNet,greenFence,scoreBoard,hardCourt,bench,bag,bottle,shoes,stumps} from './ground_props.js';
export async function build(ctx){
  await loadHands();
  const fixed=new THREE.Group(),live=new THREE.Group();ctx.scene.add(fixed,live);const kit=new Kit(),solids=ctx.solids;
  const vf=(u,v)=>[cx(u,v),cy(u,v)],kf=(s,t)=>[kx(s,t),ky(s,t)],cf=(s,t)=>[px(s,t),py(s,t)];
  // ---- ground
  const S=surface(ctx,fixed,[[kf,20,15.5,2.4,1,1],[kf,44,9,2.5,.4,1],[vf,27,17,2,.3],[cf,30,6,2.5,.3],[(s,t)=>cf(s+10,t),6,5,1.5,.4],[(s,t)=>cf(s-13,t),9,3,1.2,.4]],[...Array.from({length:30},()=>[...kf((Math.random()-.5)*13,(Math.random()-.5)*10),.5+Math.random(),.5]),[...cf(9,-.3),.7,.8],[...cf(-9,.6),.7,.8]],new THREE.Vector4(PC[0],PC[1],Math.cos(PA),Math.sin(PA)),(x,y)=>Math.abs(toU(x,y))<12.6&&Math.abs(toV(x,y))<7.6);
  hardCourt(fixed);volleyNet(ctx,fixed,kit,solids);
  // brown paved strip with a yellow line, between the red soil and the parked cars
  {const B=new ctx.Batch(),Lb=new ctx.Batch();B.flat(ctx.ccw([kf(-26,7.7),kf(27,7.7),kf(27,11.2),kf(-26,11.2)].map(p=>[Math.max(48.6,Math.min(102.2,p[0])),p[1]])),Y0-.004,'#d9bfa6');for(let s=-23;s<26;s+=2)Lb.box(...kf(s,8.15),Y0,[Math.cos(KA),Math.sin(KA)],1.99,.13,.004,'#e9b92c');fixed.add(B.mesh(ctx.M.paver,false),Lb.mesh(ctx.M.line,false))}
  const lines=[],K=(a,b,c,d)=>lines.push([kf(a,b),kf(c,d),.06]);for(const t of[-5,5,-4,4])K(-6.5,t,6.5,t);for(const s of[-6.5,6.5,0])K(s,-5,s,5);for(const s of[-4.75,-3.75,3.75,4.75])K(s,-4,s,4);
  const Q=(a,b,c,d)=>lines.push([cf(a,b),cf(c,d),.05]);for(const e of[-1,1]){Q(e*10.06,-1.32,e*10.06,1.32);Q(e*8.84,-1.7,e*8.84,1.7);for(const t of[-1.32,1.32])Q(e*8.84,t,e*10.6,t)}
  chalk(fixed,lines);stumps(kit,...cf(-10.06,0),[-Math.sin(PA),Math.cos(PA)]);
  // ---- things round the games
  greenFence(ctx,fixed,kit,solids,[100.3,88],[102,137]);
  const vb=scoreBoard(fixed,kit,...vf(3.4,-7.6),VA-Math.PI/2,'VOLLEYBALL',['BLUE','RED']),kb=scoreBoard(fixed,kit,...kf(8.6,3.4),KA+Math.PI-.25,'KABADDI',['NAVY','WHITE']),cb=scoreBoard(fixed,kit,...cf(17.6,10.4),PA+Math.PI+.35,'CRICKET',['RUNS','WICKETS']);
  const cu=['#23292f','#7a2430','#27405f','#3f4a3a','#8a5a2b'];
  bench(kit,...cf(15.9,14.6),-PA*-1+.0,2);[[14.3,15],[17.2,14.9],[17.7,14.3]].forEach(([s,t],i)=>bag(kit,...cf(s,t),i*.9,cu[i],cu[(i+2)%5]));bottle(kit,...cf(15.4,13.9));bottle(kit,...cf(16.7,14));
  for(let i=0;i<9;i++)shoes(kit,...kf(-6.2+i*.42,6.25+(i%3)*.06),KA+Math.PI*.5*0+.1,['#e8e6df','#23262b','#2a4a7a','#8a2f2a','#4b4f55'][i%5]);
  [[-7.9,5.6],[-8.4,4.9],[8.3,-5.9]].forEach(([s,t],i)=>bag(kit,...kf(s,t),1+i,cu[(i+1)%5],cu[i]));for(const[s,t]of[[-7.4,5.2],[-7.3,4.95],[7.7,-5.6],[7.9,-6.2]])bottle(kit,...kf(s,t));
  [[-6,-6.6],[-6.7,-6.5],[6.4,6.4]].forEach(([u,v],i)=>bag(kit,...vf(u,v),i,cu[(i+3)%5],cu[i]));for(const[u,v]of[[-5.4,-6.6],[-5.2,-6.4],[5.8,6.4]])bottle(kit,...vf(u,v));
  fixed.add(kit.mesh(new THREE.MeshStandardMaterial({vertexColors:true,roughness:.62})));
  // ---- people who watch: light blue shirts, some talk, some clap
  const watch=[[kf(-3.2,7.1),0,'idle',3,0],[kf(-2.4,7.2),0,'talk',4,0],[kf(.6,7),0,'clap',3,0],[kf(3.6,7.1),0,'idle',2,0],[kf(4.4,7.2),0,'talk',6,0],[kf(9,-1.2),0,'idle',4,0],[kf(9.1,-2.2),0,'clap',3,0],[vf(-2.6,-7.8),1,'talk',3,1],[vf(-3.5,-7.9),1,'idle',5,1],[cf(17.2,12.6),2,'idle',4,2]].map(([p,w,c,k],i)=>{const a=person({k,x:p[0],y:p[1],clip:c,pose0:c,tone:.45+(i*37%45)/100,shirt:k===6||k===5?null:i%4===3?'#d8dde0':'#8fb4d4',shorts:k>4?null:['#22262d','#2b3140','#3b3f46'][i%3]});a.w=w;a.f=Math.atan2([KC,VC,PC][w][1]-p[1],[KC,VC,PC][w][0]-p[0]);a.st={w:.3,s:.04*(i%3),d:.01,open:.24,lean:.02,knee:.2,arms:null};return a}),ws=new Players(ctx.PP,dress(watch,'watching',true),{open:true});live.add(ws.g);setup(ws);
  // ---- sounds, softer when far
  const sound=(k,p)=>{const c=ctx.cam.position,d=Math.hypot(p?p.x-c.x:20,p?p.z-c.z:20),v=.16/(1+d*d/60),b=(...a)=>ctx.beep?.(...a);if(v<.004)return;if(k==='ball'){b(190,0,.09,v,'sine',95)}else if(k==='bat'){b(420,0,.06,v*1.3,'triangle',160);b(1100,0,.03,v*.5,'square',500)}else if(k==='tap'||k==='slap')b(260,0,.05,v*.5,'triangle',120);else if(k==='clap')b(900,0,.04,v*.5,'triangle',300);else if(k==='stump'){b(1500,0,.08,v,'triangle',700);b(980,.05,.09,v*.7,'triangle',500)}else if(k==='whistle')for(let i=0;i<7;i++)b(2500+(i%2)*220,i*.045,.05,v*.5,'sine');else if(k==='cheer')for(let i=0;i<9;i++)b(330+Math.random()*300,Math.random()*.5,.35,v*.3,'sawtooth',300+Math.random()*250)};
  const at3=(c,f)=>(k,p)=>f(k,p||new THREE.Vector3(c[0],1,-c[1]));
  const v=volley(ctx,live,at3(VC,sound)),c=cricket(ctx,live,at3(PC,sound)),k=kabaddi(ctx,live,at3(KC,sound));v.onScore=(s,_,q)=>vb(s[0],s[1],`Sets ${q[0]} - ${q[1]}`);c.onScore=(r,w,b)=>cb(r,w,`Overs ${b/6|0}.${b%6}`);k.onScore=(a,b,x)=>kb(a,b,x);cb(0,0,'Overs 0.0');
  // each game keeps its own clock; a game far from the camera is worked out less often
  const run=[[v,VC],[c,PC],[k,KC]].map(([g,p],i)=>({g,p,t:0,acc:0,i}));for(const r of run){r.g.update(0,0);r.g.start()}let n=0;const up=new THREE.Vector3();k.fans=[watch.filter(a=>!a.w),()=>n/60];
  return{c:[80,106],range:150,live,v,cr:c,k,watch,update(dt){n++;const q=ctx.cam.position;for(const r of run){const d=Math.hypot(q.x-r.p[0],q.z+r.p[1],q.y),e=d>100?5:d>85?3:d>55?2:1;r.acc+=dt;if((n+r.i)%e)continue;let left=Math.min(r.acc,.15);r.acc=0;while(left>1e-4){const s=Math.min(left,.026);r.t+=s;left-=s;r.g.update(s,r.t)}}
    if(n%3===0&&Math.hypot(q.x-80,q.z+106)<95){const g=[v.bp,c.bp,up.set(k.raider?.x??KC[0],1,-(k.raider?.y??KC[1]))];for(const a of watch){a.gaze=g[a.w];drive(a,dt*3,n/60)}ws.update(dt*3)}
    S.blades.userData.level(ctx.quality());S.blades.userData.update(q,false)}}}
