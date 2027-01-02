// Architecture goal. Loaded on the first visit only. Football keeps its
// match state and lends us its ball mesh, net and pitch coordinates.
import * as THREE from 'three';
import {Squad} from '../athlete.js';
import {Person} from '../ui/person.js';
import {el} from '../ui/store.js';
import {HL,GW,GH,R} from './football.js';
import {DIST,STEP,kick,handsAt} from './penalty_core.js';

const {min,max,abs,sin,cos,PI}=Math,clamp=(x,a=0,b=1)=>min(b,max(a,x)),mix=(a,b,t)=>a+(b-a)*t;
const RUN=.76,SPOT=HL-DIST,H=.05;
const css=`
#pen{position:absolute;left:50%;bottom:max(14px,env(safe-area-inset-bottom));transform:translateX(-50%);width:min(390px,94vw);box-sizing:border-box;padding:10px 12px;background:#10271ff2;color:white;border-radius:14px;box-shadow:0 4px 16px #0004;font:700 14px/1.3 Inter,system-ui,sans-serif;user-select:none;pointer-events:auto}
#pen .score,#pen .controls{display:flex;align-items:center;justify-content:space-between;gap:14px}
#pen .marks{letter-spacing:5px;color:#bdfa8c}
#pen .controls{margin-top:8px}
#pen .pad{position:relative;flex:1;height:88px;background:#28654e;border-radius:7px;touch-action:none;cursor:crosshair}
#pen .net{position:absolute;inset:11% 9%;border:2px solid #fff;border-bottom:1px dashed #fff9;background:linear-gradient(#fff2 1px,transparent 1px),linear-gradient(90deg,#fff2 1px,transparent 1px);background-size:12.5% 25%}
#pen .dot{position:absolute;transform:translate(-50%,-50%);width:13px;height:13px;background:#ffdc39;border-radius:50%;box-shadow:0 0 0 2px #10271f}
#pen .kick{flex:1.07;text-align:center;font-size:12px}
#pen .meter{margin:7px 0;height:9px;background:#ffffff30;border-radius:5px;overflow:hidden}
#pen .meter i{display:block;height:100%;background:#c2fa80;transform-origin:left}
#pen button{width:100%;min-height:44px;border:0;border-radius:8px;background:#c2fa80;color:#10271f;font:bold 15px system-ui;cursor:pointer;touch-action:none}
#pen button:disabled{background:#fff2;color:white}
#pen .result{font-size:18px;text-align:center;padding:7px 0 2px}
#pen .controls[hidden]{display:none}
@media(max-height:490px){#pen{bottom:6px;padding:5px 10px;font-size:12px}#pen .controls{margin-top:3px}#pen .pad{height:72px}#pen .meter{margin:3px 0;height:6px}}
`;
const arrows={ArrowLeft:[-1,0],KeyA:[-1,0],ArrowRight:[1,0],KeyD:[1,0],ArrowUp:[0,1],KeyW:[0,1],ArrowDown:[0,-1],KeyS:[0,-1]};
const fire=['Space','Enter','NumpadEnter'];
const words={goal:'GOAL!',save:'Saved!',post:'Off the post!',bar:'Crossbar!',wide:'Wide!',over:'Over the bar!'};

export function shootout(ctx,f,reward){
  const {cam,scene,ui,say}=ctx,fr=f.fr,vec=()=>new THREE.Vector3(),look=vec();
  const place=(x,y,z,v)=>{const [X,Y]=fr.to(x,y);return v.set(X,H+z,-Y)};
  const ball=f.play[1].clone(),pivot=new THREE.Group(),axis=new THREE.Vector3(cos(fr.a),0,-sin(fr.a));
  const keeper=new Squad(ctx.PP,[{k:0,h:0,f:fr.a+PI,shirt:'#d7e32f',shorts:'#17181b',tone:.55}]);
  pivot.add(keeper.g);
  const mark=new THREE.Mesh(new THREE.RingGeometry(.095,.135,24),new THREE.MeshBasicMaterial({color:'#ffdc39',depthTest:false,transparent:true,toneMapped:false}));
  mark.renderOrder=100;
  const group=new THREE.Group();group.add(pivot,ball,mark);group.visible=false;scene.add(group);
  const foot={w:0,p:vec()},plant={w:0,p:vec()};
  const text=el('span'),marks=el('span.marks'),dot=el('i.dot'),net=el('div.net',{},dot),pad=el('div.pad',{'aria-label':'Drag to aim'},net);
  const line=el('i'),tip=el('div'),go=el('button',{type:'button'},'Hold to shoot'),result=el('div.result',{role:'status'});
  const controls=el('div.controls',{},pad,el('div.kick',{},tip,el('div.meter',{},line),go));
  const box=el('div',{id:'pen'},el('style',{},css),el('div.score',{},text,marks),controls,result);
  let s,player,restore,events,drag,held;
  const keys=new Set();
  const score=()=>{
    text.textContent=`Shot ${s.ph==='wait'?s.n:s.n+1} / 5   ·   ${s.goals} ${s.goals===1?'goal':'goals'}`;
    marks.textContent=s.marks.join('')+'○'.repeat(5-s.n);
  };
  function aim(x,y){
    s.x=clamp(x,-GW*1.2,GW*1.2);s.y=clamp(y,R,GH*1.18);
    dot.style.left=(.5+s.x/(2*GW))*100+'%';dot.style.top=(1-s.y/GH)*100+'%';
    place(HL,-s.x,s.y,mark.position);
  }
  function ready(){
    Object.assign(s,{ph:'aim',t:0,shot:null,power:0});
    controls.hidden=false;result.hidden=true;mark.visible=true;go.disabled=false;
    go.textContent='Hold to shoot';tip.textContent=matchMedia('(pointer:coarse)').matches?'Drag to aim':'Arrows · Hold Space';
    line.style.transform='scaleX(0)';score();aim(0,1.05);place(SPOT,0,R,ball.position);
  }
  const open=()=>s?.ph==='aim'&&!document.querySelector('dialog[open]');
  function charge(id){
    if(!open()||held!=null)return;
    held=id;s.since=performance.now();go.textContent='Release to kick';
  }
  const power=()=>clamp((performance.now()-s.since)/930);
  function release(id){
    if(held!==id)return;
    held=null;
    if(!open())return cancel();
    s.power=power();s.shot=kick({GW,GH,R},s.memory,s,s.power);
    s.ph='run';s.t=0;mark.visible=false;go.disabled=true;controls.hidden=true;
    result.hidden=false;result.style.color='white';result.textContent=`${Math.round(s.power*100)}% power`;
    keys.clear();drag=null;
  }
  function cancel(){
    held=drag=null;keys.clear();
    if(s?.ph==='aim'){go.textContent='Hold to shoot';line.style.transform='scaleX(0)'}
  }
  function point(e){
    if(!open()||drag!==e.pointerId)return;
    const b=net.getBoundingClientRect();
    aim(((e.clientX-b.left)/b.width*2-1)*GW,(1-(e.clientY-b.top)/b.height)*GH);
  }
  pad.onpointerdown=e=>{if(open()&&e.button===0){drag=e.pointerId;pad.setPointerCapture(drag);point(e)}};
  pad.onpointermove=point;
  pad.onlostpointercapture=e=>{if(drag===e.pointerId)drag=null};
  go.onpointerdown=e=>{if(e.button===0&&open()){e.preventDefault();go.setPointerCapture(e.pointerId);charge(e.pointerId)}};
  go.onpointerup=e=>release(e.pointerId);
  go.onlostpointercapture=e=>{if(held===e.pointerId)cancel()};
  function key(e){
    const code=e.code;
    if(!arrows[code]&&!fire.includes(code))return;
    if(e.type==='keyup'){keys.delete(code);release(code);return}
    if(!open()||e.target?.id==='quit'||e.ctrlKey||e.metaKey||e.altKey)return;
    e.preventDefault();e.stopImmediatePropagation();
    if(e.repeat)return;
    if(arrows[code]){
      keys.add(code);const [x,y]=arrows[code];aim(s.x+x*.08,s.y+y*.08);
    }else charge(code);
  }
  function start(){
    const outfit=ctx.look||ctx.hero.a[0];
    if(!player){player=new Person(ctx.PP,outfit);group.add(player.g)}
    else if(['k','shirt','shorts','tone','bag'].some(k=>player.look[k]!==outfit[k]))player.set(outfit);
    const update=f.update,visible=f.play.map(o=>o.visible),fov=cam.fov;
    restore=()=>{f.update=update;f.play.forEach((o,i)=>o.visible=visible[i]);cam.fov=fov;cam.clearViewOffset()};
    s={n:0,goals:0,marks:[],memory:{history:[],x:0,y:.45,confidence:0}};
    f.play.forEach(o=>o.visible=false);f.update=dt=>{for(const g of f.goals)g.update(dt)};
    ui.append(box);group.visible=true;
    events=new AbortController();const options={signal:events.signal,capture:true};
    addEventListener('keydown',key,options);addEventListener('keyup',key,options);addEventListener('blur',cancel,options);
    document.addEventListener('visibilitychange',cancel,options);
    ready();
  }
  function settle(){
    const {result:k,at}=s.shot,good=k==='goal';
    s.n++;s.marks.push(good?'●':'×');if(good)s.goals++;
    s.ph='wait';s.t=0;score();
    const [x,y]=fr.to(HL,-at.x);
    if(good){f.goals[1].hit({k:'b',x:.9,y:-at.x,z:at.y,d:.35});ctx.sfx.cheer(x,y,.65)}
    else if(k==='save')ctx.sfx.play('punch',{x,y,g:.9,rate:.82});
    else if(k==='wide'||k==='over')ctx.beep(360,0,.3,.18,'triangle',105);
    else ctx.sfx.play('post',{x,y,g:1});
    result.textContent=words[k];result.style.color=good?'#c2fa80':k==='save'?'#ffdf75':'#ffafa0';
  }
  function finish(){
    s.ph='over';text.textContent='Full time';result.style.color='white';
    result.textContent=`${s.goals} of 5 goals. ${reward(s.goals)}.`;
    say(result.textContent,5);
  }
  function stop(){
    if(!s)return;
    if(s.ph==='fly'&&s.n===4)settle();
    if(s.ph==='wait'&&s.n===5)finish();
    if(s.ph!=='over'&&s.n)say('Shootout stopped. No coins.',3);
    cancel();events.abort();restore();box.remove();group.visible=false;s=null;
  }
  // The last stride plants the left foot. Drive the right ankle through
  // the back of the ball and up, then blend back to the running clip.
  function striker(dt,t){
    const a=player.a,u=clamp((t+RUN)/RUN),run=clamp(u*6)*clamp((.38-t)*4);
    const line=s.x/GW,back=1-u,side=.15+back*(cam.aspect<.85?.5+line*.15:.76+line*.38);
    [a.x,a.y]=fr.to(SPOT-.29-2.35*back+.26*clamp(t/.3),side);
    a.h=H;a.f=fr.a-.24*back-.16*line*u;a.lean=run*.16;
    a.clip='idle';a.clip2='run';a.mix=run;a.rate=1.05;
    if(s.ph==='wait'&&s.shot.result==='goal'){a.clip2='cheer';a.mix=clamp(s.t*3)}
    const swing=clamp((t+.16)/.16),follow=clamp(t/.18);
    plant.w=clamp((t+.23)*12)*clamp((.25-t)*7);
    foot.w=clamp((t+.25)*12)*clamp((.34-t)*7);
    place(SPOT-.1,.24,.09,plant.p);
    place(SPOT-.21-.76*(1-swing)+.56*follow,-.06*line*follow,.105+.36*(1-swing)+.47*follow,foot.p);
    a.RF=foot;a.LF=plant;player.update(dt);
  }
  // Pose the keeper about the pelvis. In this frame x points to the
  // shooter's right, y is height and z points back towards the ball.
  const right=new THREE.Vector3(sin(fr.a),0,cos(fr.a)),a=keeper.a[0];
  const limb=()=>({p:vec(),w:1}),hand=()=>({...limb(),aim:vec(),face:axis.clone().negate()});
  Object.assign(a,{h:-.895,clip:'idle',clip2:null,t:0,rate:0,R:hand(),L:hand(),RF:limb(),LF:limb()});
  const mitts=new THREE.InstancedMesh(new THREE.SphereGeometry(1,10,7),new THREE.MeshStandardMaterial({roughness:.78}),4);
  const glove=new THREE.Object3D(),up=vec().set(0,1,0);
  for(let i=0;i<4;i++)mitts.setColorAt(i,new THREE.Color(i%2?'#133649':'#f9fcf9'));
  mitts.frustumCulled=false;pivot.add(mitts);
  const smooth=x=>{x=clamp(x);return x*x*(3-2*x)};
  let beat=0;
  function dive(dt,t){
    beat+=dt;
    const shot=s.shot,plan=shot?.plan,side=plan?.side||0,save=shot?.result==='save';
    const time=shot?.time||0,after=t-time;
    // Set, plant and drive. A slow shot leaves time for a short adjustment
    // step before take-off. A committed guess still starts before the strike.
    const push=plan?min(time-.14,max(plan.reaction,time-(plan.early?.53:.38))):0;
    const set=smooth((t+RUN)/.52),load=set*(1-smooth((t-push)/.12));
    const fly=plan?clamp((t-push)/(time-push)):0,reach=smooth(fly*1.12);
    const read=plan?handsAt(plan,time):{x:0,y:1.12};
    const x=save?shot.at.x:read.x,y=save?shot.at.y:read.y;
    const high=smooth((y-.38)/1.3),wide=side?smooth(abs(x)/.92):0;
    // Keep the knees soft for central blocks. For a dive, follow the
    // leading hand down onto the hip, tuck a knee and push off the turf.
    const fallTime=.18+.22*high,fall=clamp(after/fallTime);
    const down=smooth(fall),brace=smooth((after-.45)/.28);
    const kneel=smooth((after-.60)/.37),rise=smooth((after-.89)/.34);
    const back=smooth((after-1.05)/.48),recover=1-back;
    const angle=side*wide*mix(mix(1.28,.68,high)*smooth(fly),1.42,down)*(1-kneel);
    const stride=clamp((after-1.05)/.48);
    const sway=sin(beat*3.4)*.055*(1-set*recover);
    const preload=(plan?.lean||0)*.64*set-side*.043*load;
    const run=mix(preload,x*mix(.29,.54,wide),smooth(fly));
    const hip=sway+(run+side*wide*.22*down)*recover;
    const base=.805+.016*cos(beat*6.8)-load*.105;
    const airborne=mix(.39+.62*high,.34+.69*high,wide);
    const top=mix(base,airborne,smooth(fly))+.09*high*sin(fly*PI);
    const floor=mix(mix(.44,.71,high),.285,wide);
    const height=mix(mix(mix(top,floor,fall*fall),.52+.14*high*(1-wide),kneel),base,rise)
      -.04*wide*sin(PI*stride*2)**2-.04*sin(PI*clamp((after-fallTime)/.14));
    pivot.quaternion.setFromAxisAngle(axis,angle);
    place(HL-.105,-hip,height,pivot.position);
    a.lean=.19+.15*load+(.2*wide*brace+.76*(1-wide)*(1-high)*reach)*(1-rise)-.16*high*reach*(1-down);
    a.twist=-side*.21*reach*(1-rise);a.look=clamp((s.x-hip)*.14,-.28,.28)*(1-down);
    a.pitch=.08-.32*high*reach*(1-down);
    // Convert contact targets to the unrotated rig before its two-bone IK.
    const local=(p,l,h,z)=>{p.copy(right).multiplyScalar(l).addScaledVector(axis,-z);p.y=h;return p.applyAxisAngle(axis,-angle)};
    let i=0;
    for(const n of ['R','L']){
      const sign=n==='R'?-1:1,lead=sign===side,arm=a[n],leg=a[n+'F'];
      const step=clamp(stride*1.65-(lead?.65:0)),lift=sin(PI*step)*wide;
      const tuck=lead?.24:0,trail=side*wide;
      const kick=smooth((fly-(lead?.04:.22))/(lead?.96:.78));
      const planted=sign*.32+preload*smooth((t+RUN)/.36);
      const legX=hip-trail*(.74-tuck)+sign*mix(.29,.12,wide)*cos(angle);
      const legY=max(.11,height-.76*cos(angle)+tuck*wide+.12*high);
      const folded=hip+sign*.26-trail*(lead?.04:.45)*(1-rise);
      const footX=mix(mix(mix(planted,legX,kick),folded,brace),sign*.32,smooth(step));
      const footY=mix(mix(.11,legY,kick),.11,down)+.095*lift;
      local(leg.p,footX-hip,footY-height,mix(.04,lead?.33:-.16,wide*kick*(1-rise)));
      // Both hands attack a central shot. On a stretch the far hand
      // trails, then braces on the grass while the keeper gets up.
      const readyX=hip+sign*(.41+.08*load),readyY=height+.23+.035*sin(beat*4+sign);
      const spread=wide*(lead?0:.29);
      const handX=x+sign*.09-side*spread-side*wide*.063;
      const handY=max(.16,y-(high-.5)*.1-spread*.58);
      const stretch=reach*(1-down),support=down*(1-rise);
      const groundX=hip+side*wide*(lead?.8:.44)+sign*.21*(1-wide);
      const groundY=mix(.62,lead?.115:.27,wide)+.14*kneel;
      const gx=readyX+(handX-readyX)*stretch+(groundX-readyX)*support;
      const gy=readyY+(handY-readyY)*stretch+(groundY-readyY)*support;
      local(arm.p,gx-hip,gy-height,.37-.12*stretch+.055*support);
      local(arm.aim,sign*.24+side*wide*stretch,mix(.36,high*1.55-.72,stretch)-support*.46,.62-.49*stretch).normalize();
    }
    keeper.update(dt);
    for(const arm of [a.R,a.L]){
      const wrist=a.joint(arm===a.R?'R Hand':'L Hand',glove.position);
      glove.quaternion.setFromUnitVectors(up,arm.aim);
      glove.scale.set(.052,.044,.05);glove.updateMatrix();mitts.setMatrixAt(i+1,glove.matrix);
      wrist.addScaledVector(arm.aim,.087);
      glove.scale.set(.072,.107,.056);glove.updateMatrix();mitts.setMatrixAt(i,glove.matrix);i+=2;
    }
    mitts.instanceMatrix.needsUpdate=true;
  }
  function flight(dt,t){
    const {path,at,time,result:k}=s.shot;
    if(t<time){
      const n=min(path.length-2,Math.floor(t/STEP)),p=path[n],q=path[n+1];
      const u=clamp((t-n*STEP)/(min(time,(n+1)*STEP)-n*STEP));
      place(HL-mix(p.z,q.z,u),-mix(p.x,q.x,u),mix(p.y,q.y,u),ball.position);
    }else{
      const u=clamp((t-time)/.85),out=k==='over'||k==='wide',goal=k==='goal';
      const travel=goal?.84*min(1,5*u):out?3*u:-2.7*u;
      const drop=out?max(0,u-.45):u;
      const z=max(R,at.y+(goal?0:sin(PI*u)*.38)-4*drop*drop);
      place(HL-at.z+travel,-at.x*(1+(goal?0:.4*u)),z,ball.position);
    }
    ball.rotation.x-=dt*18;
  }
  function camera(t){
    const push=clamp((t+RUN)/(RUN+.48)),end=s.ph==='over'?1:s.ph==='wait'?smooth(s.t*2):0;
    const focus=s.shot?smooth(t/s.shot.time)*(1-end):0;
    const goal=s.shot?.result==='goal',save=s.shot?.result==='save';
    const pan=(s.shot?.at.x||0)*end;
    const portrait=cam.aspect<.85,k=portrait?max(1.18,.52/cam.aspect):1;
    cam.fov=(portrait?57:46)-push*4-focus*(portrait?3:7);
    place(SPOT-6.6*k+push*3.9+focus*(portrait?.6:1.6)+end*(portrait?1:goal?3.6:save?2.6:1.4),-(portrait?.02:1.25)*(1-push)-pan*.4,2.27+push*.34-end*.62,cam.position);
    place(HL-2*(1-push),-pan*.68,.5+focus*.42+end*(save?.32:.55),look);cam.lookAt(look);
    // Reserve room for the controls below the player's feet.
    const h=ctx.cv.clientHeight,width=ctx.cv.clientWidth;
    const shift=h*((portrait?.09:h<490?.22:.16)*(1-clamp(t*2.5))+end*.035);
    cam.setViewOffset(width,h,0,shift,width,h);mark.quaternion.copy(cam.quaternion);
  }
  function update(dt){
    if(!s)return;
    if(s.ph==='over'){camera(2);return}
    // Hold the last part of the flight a little longer. Only the playback
    // clock changes, so gloves and ball still reach the same contact frame.
    s.t+=s.ph==='fly'&&s.t>s.shot.time-.21?dt*.68:dt;
    if(s.ph==='aim'){
      for(const k of keys){const [x,y]=arrows[k];aim(s.x+x*dt*1.85,s.y+y*dt*1.48)}
      if(held!=null){
        const v=power();line.style.transform=`scaleX(${v})`;line.style.background=v>.84?'#ff9066':'#c2fa80';
        tip.textContent=Math.round(v*100)+(v>.84?'% · Less accurate':'% power');
      }
    }else if(s.ph==='run'&&s.t>=RUN){
      s.ph='fly';s.t-=RUN;
      const [x,y]=fr.to(SPOT,0);ctx.sfx.play('punch',{x,y,g:.85,rate:1.08});
    }else if(s.ph==='fly'&&s.t>=s.shot.time)settle();
    else if(s.ph==='wait'&&s.t>1.55)s.n<5?ready():finish();
    const t=s.ph==='aim'?-RUN:s.ph==='run'?s.t-RUN:s.ph==='fly'?s.t:s.shot.time+min(1.55,s.t);
    if(t>=0)flight(dt,t);
    striker(dt,t);dive(dt,t);camera(t);
  }
  return{start,update,stop,get state(){return s}};
}
