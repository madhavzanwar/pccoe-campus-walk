// Small jobs that earn coins: rubbish into dustbins, deliveries with a time limit, and a lost wallet for the guard.
// Map metres: x = east, y = north. Coins change only through fun/money.js. Nothing here works in rooms, matches or the tour.
import * as THREE from 'three';
import {ask,bubble,bag,keep,talking} from './talk.js';
import {earn,done,noMore,REWARD} from './money.js';
import {el} from '../ui/store.js';
import {Squad} from '../athlete.js';
import {UNIFORM,side} from '../details.js';
import {GUARD2,HUSH} from '../places.js';
import {inLake} from '../talav_plan.js';
const {hypot,sin,cos,atan2,min,max,round,ceil,PI,random}=Math,campus=d=>dispatchEvent(new CustomEvent('campus',{detail:d}));
const css=`#jobbtn{position:absolute;left:50%;bottom:150px;transform:translateX(-50%);z-index:8;min-height:48px;padding:10px 18px;border-radius:24px;font-weight:700;pointer-events:auto;white-space:nowrap;max-width:94vw}
#jobline{position:absolute;right:16px;bottom:72px;z-index:4;background:#f6f6f1;color:#16202e;border-radius:10px;padding:6px 12px;font:700 14px/1.35 Inter,system-ui,sans-serif;text-align:center;white-space:pre-line;pointer-events:none;max-width:280px}
@media(pointer:coarse){#jobline{right:70px}}@media(max-height:480px){#jobline{bottom:60px;max-width:200px}}
@media(max-width:820px) and (min-height:481px){#jobline{right:auto;left:50%;transform:translateX(-50%);bottom:208px;max-width:70vw}}`;

export async function build(ctx){
  const{scene,solids,blocks,inside,me,ROAD,ROOMS,say}=ctx,doc=document,root=new THREE.Group();scene.add(root);doc.head.append(el('style',{},css));
  const btn=el('button',{id:'jobbtn',type:'button',hidden:true}),line=el('div',{id:'jobline',hidden:true});doc.getElementById('hud').append(btn,line);
  // ---------- free ground
  const seg=(x,y,a,b)=>{const dx=b[0]-a[0],dy=b[1]-a[1],t=max(0,min(1,((x-a[0])*dx+(y-a[1])*dy)/(dx*dx+dy*dy||1)));return hypot(x-a[0]-dx*t,y-a[1]-dy*t)};
  const clear=(x,y,r)=>!blocks.some(b=>hypot(x-b.c[0],y-b.c[1])<b.r+r&&(inside(x,y,b.p)||b.p.some((a,i)=>seg(x,y,a,b.p[(i+1)%b.p.length])<r)))&&!solids.some(s=>seg(x,y,s[0],s[1])<r)&&!inLake(x,y)&&!(ctx.low?.(x,y)<-.03);
  const free=(x,y,r=.8,far=8)=>{for(let d=0;d<=far;d+=.5)for(let k=0;k<(d?12:1);k++){const p=[x+cos(k*.5236)*d,y+sin(k*.5236)*d];if(clear(...p,r))return p}return null};
  // no dustbin and no rubbish on the playing grounds
  const onField=([x,y],r=.3)=>[ctx.FIELD,ctx.RED].some(p=>inside(x,y,p)||p.some((a,i)=>seg(x,y,a,p[(i+1)%p.length])<r));
  // places beside the roads
  const pool=[];for(const k of['main','two','one','sports']){const q=ROAD[k];let d=9;for(let i=0;i<q.length-1;i++){const a=q[i],b=q[i+1],l=hypot(b[0]-a[0],b[1]-a[1]),u=[(b[0]-a[0])/l,(b[1]-a[1])/l];for(;d<l;d+=9){const o=(pool.length%2?1:-1)*(2.2+pool.length%3*.6),p=free(a[0]+u[0]*d-u[1]*o,a[1]+u[1]*d+u[0]*o,.7,3);if(p&&!onField(p))pool.push(p)}d-=l}}
  const std=c=>new THREE.MeshStandardMaterial({color:c,roughness:.7}),mesh=(g,m,x,h,y,into=root)=>{const o=new THREE.Mesh(g,m);o.position.set(x,h,-y);o.castShadow=true;into.add(o);return o};

  // ---------- 8 dustbins
  const bins=[],binG=new THREE.CylinderGeometry(.3,.24,.8,14),rimG=new THREE.CylinderGeometry(.34,.34,.07,14),green=std('#1f8a4c'),dark=std('#22272b');
  // a dustbin stands on the footpath, never on a road or a playing ground
  const HALF={main:3.2,two:2.5,one:2,sports:2.5},onRoad=(x,y,r)=>Object.entries(ROAD).some(([k,q])=>q.some((a,i)=>i&&seg(x,y,q[i-1],a)<(HALF[k]||2.5)+r)),
    footpath=(x,y)=>{for(let d=0;d<=8;d+=.5)for(let k=0;k<(d?12:1);k++){const p=[x+cos(k*.5236)*d,y+sin(k*.5236)*d];if(!onRoad(...p,.7)&&!onField(p,1)&&clear(...p,.9)&&inside(...p,ctx.BOUND))return p}return null};
  for(const[x,y]of[[1,-36],[4.5,-52.5],[58,-20],[50.5,110],...[.1,.35,.6,.85].map(f=>pool[f*pool.length|0]),...pool]){if(bins.length>=8)break;const p=footpath(x,y);if(!p||bins.some(b=>hypot(b[0]-p[0],b[1]-p[1])<25))continue;bins.push(p);
    mesh(binG,green,p[0],.4,p[1]);mesh(rimG,dark,p[0],.83,p[1]);const s=ctx.sign('',.56,.24,{bg:'#f6f6f1',ink:'#14532d',lines:['USE ME']});s.position.set(p[0],1.12,-p[1]);root.add(s);const t=s.clone();t.rotation.y=PI;root.add(t);solids.push([[p[0]-.25,p[1]],[p[0]+.25,p[1]]])}

  // ---------- rubbish
  const spots=pool.filter(p=>!bins.some(b=>hypot(b[0]-p[0],b[1]-p[1])<3)),N=25,
    junk=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(.16,0),new THREE.MeshStandardMaterial({roughness:.6,flatShading:true}),N),dm=new THREE.Object3D(),col=new THREE.Color();junk.frustumCulled=false;root.add(junk);
  const R=[],draw=i=>{const q=R[i],s=q.off>0?0:1;dm.position.set(q.p[0],.09,-q.p[1]);dm.scale.set(s,s*.65,s*1.25);dm.rotation.set(0,i*2.1,0);dm.updateMatrix();junk.setMatrixAt(i,dm.matrix);junk.instanceMatrix.needsUpdate=true},
    place=()=>{let p;for(let k=0;k<60;k++){p=spots[random()*spots.length|0];if(hypot(p[0]-me.x,p[1]-me.y)>15&&!R.some(q=>q.p===p))break}return p};
  for(let i=0;i<N;i++){R.push({p:spots[(i*spots.length/N|0)],off:0});junk.setColorAt(i,col.set(['#f4f4ee','#e8b21a','#c4281f','#2b6cb0','#b9d9e8'][i%5]));draw(i)}
  let held=0;
  const take=i=>{if(held>=5||R[i].off>0)return;held++;R[i].off=60;draw(i)};
  const throwIn=()=>{let got=0;const n=held;if(!n)return;held=0;for(let i=0;i<n;i++){got+=earn(REWARD.rubbish,'Rubbish in the bin',{key:'bin',max:10});campus('clean')}
    say(`${n} in the bin${got?`, +${got} coins`:''}.${got<n*REWARD.rubbish?' '+noMore('bin',10):''}`,3);bag.binned=(bag.binned||0)+n;keep();award('broom','First broom');if(bag.binned>=10)award('clean','Campus cleaner')};

  // ---------- 6 awards, 10 coins each, only once
  bag.awards={...bag.awards};
  const award=(id,name)=>{if(bag.awards[id])return;bag.awards[id]=name;keep();if(earn(REWARD.award,'Award: '+name,{once:'award-'+id}))say(`Award: ${name}! +${REWARD.award} coins`,4)};

  // ---------- people and the arrow
  const lane=(id,o=2.6)=>{const r=ROOMS.find(q=>q.id===id);return free(r.out[0]+r.n[0]*o+r.n[1]*2,r.out[1]+r.n[1]*o-r.n[0]*2,.9)||r.out};
  const P={canteen:['the canteen',free(-4,-41,.9)],mess:['the boys hostel',lane('mess')],lib:['the library door',lane('lib')],sport:['the sports complex',lane('sport')],cs:['the CS study hall',lane('cs')]};
  const JOBS=[['canteen','a samosa','I ordered and then sat down. Big mistake.'],['mess','a phone charger','My friend has 2 percent. It is an emergency.'],['lib','a lab file','Submission in two minutes. Maybe three.'],['sport','a water bottle','Our team is thirsty and also losing.']];
  const give=new Squad(ctx.PP,JOBS.map(([at],i)=>{const[x,y]=P[at][1];return{k:[3,6,4,3][i],clip:'idle',x,y,f:-PI/2,h:.03,t:i,...UNIFORM[i%4],staff:true}}));root.add(give.g);
  const yellow=new THREE.MeshBasicMaterial({color:'#ffc21f',toneMapped:false,fog:false});
  const marks=JOBS.map(([at])=>{const g=new THREE.Group(),[x,y]=P[at][1];mesh(new THREE.CylinderGeometry(.1,.06,.42,8),yellow,0,.3,0,g);mesh(new THREE.SphereGeometry(.09,8,6),yellow,0,-.04,0,g);g.position.set(x,2.25,-y);root.add(g);return g});
  const arrow=new THREE.Group(),am=new THREE.MeshBasicMaterial({color:'#2f8cff',depthTest:false,transparent:true,opacity:.9,fog:false,toneMapped:false});mesh(new THREE.ConeGeometry(.7,1.2,4),am,0,0,0,arrow).rotation.x=PI;mesh(new THREE.CylinderGeometry(.28,.28,1,8),am,0,1.05,0,arrow);for(const c of arrow.children)c.renderOrder=30;arrow.visible=false;root.add(arrow);

  // ---------- deliveries
  let run=null;
  // each student, the guard and the proxy friend pay once; later they only say thank you
  const THANKS='You already helped me, champion!',helped=at=>done('deliver-'+at),thank=(x,y,id)=>{bubble(()=>[x,y,1.9],THANKS,4,id);say(THANKS,3)};
  const offer=i=>{if(helped(JOBS[i][0]))return thank(...P[JOBS[i][0]][1],'job');if(ctx.tasking?.())return say('Finish your task first (or press Cancel).',3);const[at,what,why]=JOBS[i],from=P[at][1],far=Object.keys(P).filter(k=>k!==at&&hypot(P[k][1][0]-from[0],P[k][1][1]-from[1])>40),to=far[random()*far.length|0],d=hypot(P[to][1][0]-from[0],P[to][1][1]-from[1]),t=round(min(150,max(90,40+d*.8)));
    ask({name:'Student in a hurry',text:`${why}\nPlease take ${what} to ${P[to][0]}. You have ${t} seconds.\nIn time: ${REWARD.job} coins. Late: ${REWARD.late} coins.`,options:[{t:'Yes, I will take it',go(){run={what,to,t,left:t,from:at}}},{t:'Not now'}]})};
  const arrive=()=>{const late=run.left<=0,got=earn(late?REWARD.late:REWARD.job,late?'Late delivery':'Delivery',{once:'deliver-'+run.from}),[x,y]=P[run.to][1];campus('delivery');
    say(got?`${late?'Late, but delivered':'Delivered in time'}: +${got} coins`:THANKS,4);bubble(()=>[x,y,1.9],late?'I have grown old waiting.':'Legend! You are faster than the wifi.',5,'job');run=null;late?award('late','Better late than never'):award('fast','Express delivery')};

  // ---------- lost wallet
  const wallet=new THREE.Group();mesh(new THREE.BoxGeometry(.34,.07,.24),std('#6b3a1b'),0,.05,0,wallet);mesh(new THREE.BoxGeometry(.08,.075,.245),std('#d8b24a'),.1,.052,0,wallet);root.add(wallet);
  const W={p:null,off:0,held:false},drop=()=>{W.p=spots[random()*spots.length|0];wallet.position.set(W.p[0],0,-W.p[1]);W.off=0};drop();wallet.position.y=0;
  const found=()=>ask({name:'A lost wallet',text:'Somebody dropped a wallet. What will you do?',options:[{t:'Take it to the guard'+(done('wallet-returned')?'':` (+${REWARD.wallet} coins)`),go(){W.held=true;W.off=300}},{t:'Keep it',go(){W.off=300;say('It was empty. Karma.',4);award('karma','Karma collector')}},{t:'Leave it there'}]});
  const hand=()=>{if(!W.held)return;W.held=false;const got=earn(REWARD.wallet,'Lost wallet returned',{once:'wallet-returned'});award('honest','Honest soul');HUSH.t=5;if(!got)return thank(...GUARD2,'guard2');say(`Wallet returned: +${got} coins`,4);bubble(()=>[GUARD2[0],GUARD2[1],1.75],'Honest student? I must write this down.',5,'guard2')};

  // ---------- proxy: a friend of a late student waits near the Academic Building
  const A=side('academic',29),PX=free(...A.P(.5,9,4),.9)||A.P(.5,9,4);let wait=0;
  const friend=new Squad(ctx.PP,[{k:4,clip:'idle',x:PX[0],y:PX[1],f:atan2(A.n[1],A.n[0]),h:.03,t:2,...UNIFORM[2],staff:true}]);root.add(friend.g);
  const proxy=()=>{if(done('proxy-done'))return thank(...PX,'proxy');const right=random()*3|0,say1=i=>()=>{wait=30;const ok=i===right,got=ok?earn(REWARD.proxy,'Proxy attendance',{once:'proxy-done'}):0;
      bubble(()=>[PX[0],PX[1],1.9],ok?'Sir said OK! You are a voice artist.':'Sir looked up. Sir is looking at the empty chair.',5,'proxy');say(ok?`It worked: +${got} coins`:'It did not work. No coins.',4);if(ok)award('voice','Voice artist')};
    ask({name:'Proxy please!',text:`Roll number 42 is still sleeping. Answer the roll call for a friend.\nWhich voice? The right one gets ${REWARD.proxy} coins.`,options:[{t:'Deep voice',go:say1(0)},{t:'Squeaky voice',go:say1(1)},{t:'Half asleep voice',go:say1(2)},{t:'No, attendance is sacred'}]})};

  // ---------- the one button: the nearest thing you can do
  let act=null;const near=(p,r)=>hypot(me.x-p[0],me.y-p[1])<r;
  const todo=()=>{if(me.mode==='fly')return null;
    if(run&&near(P[run.to][1],4))return[`Give ${run.what}`,arrive];
    if(W.held&&near(GUARD2,3.2))return['Give the wallet to the guard',hand];
    if(me.mode!=='walk')return null;
    if(held&&bins.some(b=>near(b,2.2)))return[`Throw ${held} in the bin`,throwIn];
    if(wait<=0&&!done('proxy-done')&&near(PX,2.8))return['Proxy please!',proxy];
    const s=run?-1:JOBS.findIndex(([at])=>near(P[at][1],2.8));if(!run){const i=JOBS.findIndex(([at])=>!helped(at)&&near(P[at][1],2.8));if(i>=0)return['Talk to the student',()=>offer(i)]}
    if(W.off<=0&&near(W.p,1.6))return['Pick up the wallet',found];
    const i=R.findIndex(q=>q.off<=0&&near(q.p,1.6));if(i>=0)return held<5?[`Pick up rubbish (${held}/5)`,()=>take(i)]:['Hands full. Find a dustbin.',()=>{}];
    if(s>=0)return['Talk to the student',()=>offer(s)];
    if(done('proxy-done')&&near(PX,2.8))return['Say hi to the friend',proxy];
    return null};
  const press=()=>{if(act&&!talking()){act[1]();refresh()}};
  const shut=()=>me.x>600||doc.getElementById('hud').classList.contains('match')||!!doc.querySelector('.touring'); // near a door both buttons show, and E does the job first
  const refresh=()=>{act=shut()||talking()?null:todo();btn.hidden=!act;if(act){const t=act[0]+(matchMedia('(pointer:fine)').matches?' (E)':'');if(btn.textContent!==t)btn.textContent=t}};
  btn.onclick=e=>{if(e.detail>1)return;press();ctx.cv.focus()};
  addEventListener('keydown',e=>{if(e.code==='KeyE'&&!e.repeat&&act&&!btn.hidden&&!doc.querySelector('dialog[open]')&&!/^(INPUT|TEXTAREA|SELECT)$/.test(e.target?.tagName||'')){e.stopImmediatePropagation();press()}},true);
  let clock=0;
  return{always:true,c:[0,0],update(dt){clock+=dt;wait-=dt;if(me.x<600){friend.g.visible=true;friend.update(dt);if(wait<=0&&near(PX,9)&&!talking())bubble(()=>[PX[0],PX[1],1.9],done('proxy-done')?'Thanks for the proxy, champion!':'Psst! Proxy please!',1,'proxy')}else friend.g.visible=false;
      R.forEach((q,i)=>{if(q.off>0&&(q.off-=dt)<=0){q.p=place();q.off=0;draw(i)}});
      if(W.off>0&&!W.held&&(W.off-=dt)<=0)drop();wallet.visible=W.off<=0&&!W.held;
      if(run)run.left-=dt;
      const out=me.x<600;root.visible=out;give.g.visible=out;if(out)give.update(dt);
      marks.forEach((g,i)=>{g.visible=!run&&!helped(JOBS[i][0]);g.position.y=2.25+sin(clock*3+i)*.1});
      const goal=run?P[run.to][1]:W.held?GUARD2:null;arrow.visible=!!goal;if(goal){arrow.position.set(goal[0],3.4+sin(clock*3)*.25,-goal[1]);arrow.rotation.y=clock*2}
      refresh();
      const text=[];if(goal){const d=round(hypot(me.x-goal[0],me.y-goal[1])),a=atan2(-(goal[0]-me.x),goal[1]-me.y)-me.yaw,dir='↑↖←↙↓↘→↗'[(round(a/(PI/4))%8+8)%8];
        text.push(run?`Take ${run.what} to ${P[run.to][0]}\n${dir} ${d} m · ${run.left>0?ceil(run.left)+' s':'late'}`:`Wallet for the guard\n${dir} ${d} m`)}
      if(held)text.push(`Rubbish in hand: ${held}/5`);line.hidden=!text.length||shut();const s=text.join('\n');if(line.textContent!==s)line.textContent=s},
    test:{PX,proxy,R,bins,P,JOBS,W,take,throwIn,offer,arrive,hand,found,press,state:()=>({held,run,act:act?.[0]}),late:()=>{if(run)run.left=0}}}}
