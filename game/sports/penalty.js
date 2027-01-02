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
  const keeper=new Squad(ctx.PP,[{k:0,h:0,f:fr.a+PI,clip:'crouch',clip2:'idle',mix:.45,shirt:'#d7e32f',shorts:'#17181b',tone:.55}]);
  pivot.add(keeper.g);
  const mark=new THREE.Mesh(new THREE.RingGeometry(.095,.135,24),new THREE.MeshBasicMaterial({color:'#ffdc39',depthTest:false,transparent:true,toneMapped:false}));
  mark.renderOrder=100;
  const group=new THREE.Group();group.add(pivot,ball,mark);group.visible=false;scene.add(group);
  const foot={w:0,p:vec()},plant={w:0,p:vec()},gloves=[{w:0,p:vec()},{w:0,p:vec()}];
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
  function dive(dt,t){
    const plan=s.shot?.plan,w=clamp((t+RUN)/.55);
    const {x,y,d}=plan?handsAt(plan,t):{x:0,y:1.12,d:0};
    const a=keeper.a[0],side=plan?.side||0,low=y<1;
    const land=side?clamp((t-s.shot.time)/.36):0;
    const angle=side*d*mix(low?1.27:.78,1.48,land);
    pivot.quaternion.setFromAxisAngle(axis,angle);
    place(HL-.35,-x*w+sin(angle)*1.04,mix(max(0,y-1.12*cos(angle))*.68,.17,land),pivot.position);
    a.mix=clamp(.45+d*(low?-.43:.55));a.crouch=low&&!side?d*.22:0;
    // Athlete targets are in the keeper's local space, before the pivot.
    for(const [i,g] of gloves.entries()){
      g.w=(.48+.52*d)*(1-land*.45);
      place(HL-.5,-x*w+(i?-1:1)*(.23-.12*d),mix(y,.28,land),g.p);
      g.p.sub(pivot.position).applyAxisAngle(axis,-angle);
    }
    [a.R,a.L]=gloves;keeper.update(dt);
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
    const push=clamp((t+RUN)/(RUN+.48)),end=s.ph==='over'?1:s.ph==='wait'?clamp(s.t*2):0;
    const goal=s.shot?.result==='goal',save=s.shot?.result==='save';
    const pan=(s.shot?.at.x||0)*end;
    const portrait=cam.aspect<.85,k=portrait?max(1.18,.52/cam.aspect):1;
    cam.fov=(portrait?57:46)-push*4;
    place(SPOT-6.6*k+push*3.9+end*(portrait?1:goal?3.6:save?2.6:1.4),-(portrait?.02:1.25)*(1-push)-pan*.4,2.27+push*.34-end*.62,cam.position);
    place(HL-2*(1-push),-pan*.68,.5+end*(save?.32:.55),look);cam.lookAt(look);
    // Reserve room for the controls below the player's feet.
    const h=ctx.cv.clientHeight,width=ctx.cv.clientWidth;
    const shift=h*((portrait?.09:h<490?.22:.16)*(1-clamp(t*2.5))+end*.035);
    cam.setViewOffset(width,h,0,shift,width,h);mark.quaternion.copy(cam.quaternion);
  }
  function update(dt){
    if(!s)return;
    if(s.ph==='over'){camera(2);return}
    s.t+=dt;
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
