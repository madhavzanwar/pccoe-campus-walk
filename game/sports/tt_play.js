// You against a student. Keys, mouse or phone buttons move the bat; Hit, Smash and Slice choose the stroke. A fast mouse swing gives power and spin too.
// Swing speed is measured over a fixed short time (idea and numbers from PingPong-3D timing.js, MIT, see licenses/pingpong-MIT.txt), so 30 and 144 pictures a second feel the same.
import * as THREE from 'three';
import {Rally,SX,SY,SZ,TOP,R} from './tt_rally.js';
import {LEVELS,clamp} from './tt_engine.js';
import {V,ease,sweet} from './tt_body.js';
import {Duel} from './tt_duel.js';
// How much the game helps you. late = how much a badly timed press spoils the ball. A ball you only push back without a press counts as very badly timed.
export const HELP={easy:{safe:.68,reach:2.5,err:.4,pull:.6,late:.3},medium:{safe:.45,reach:2.0,err:.48,pull:.4,late:.35},hard:{safe:.38,reach:1.8,err:.5,pull:.3,late:.6},friend:{safe:.48,reach:2.2,err:.52,pull:.5,late:.35}};
const CSS=`.ttp button{pointer-events:auto}.ttp .bt{position:absolute;bottom:22px;touch-action:none}#game .ttp .bt button{position:absolute;border-radius:50%;padding:0;min-height:0;border:0;color:#fff;font-weight:700;touch-action:none;user-select:none;-webkit-user-select:none;box-shadow:0 2px 10px #0004;opacity:.93}.ttp .sc{top:14px}.ttp .nt{top:84px;max-width:calc(100% - 24px)}@media(max-width:620px){.ttp .sc{top:72px}.ttp .nt{top:136px}}`;
// strokes from a key or a button: forward speed of the bat, how long a press stays good (seconds)
const SHOT={hit:1.75,smash:3.2,cut:-1.2},HOLD=.36,BEST=.16;   // BEST: a press this long before the ball is perfect
export function makePlay(ctx,{x,y,CX,CY,me,opp,sound,onScore,group}){
  const ring=new THREE.Mesh(new THREE.RingGeometry(.9,1,40),new THREE.MeshBasicMaterial({color:'#ffd23c',transparent:true,opacity:.95,depthTest:false,depthWrite:false,toneMapped:false,side:THREE.DoubleSide}));ring.visible=false;ring.renderOrder=6;group?.add(ring);
  const X=CX+x,Yc=CY+y,{cam,cv,key,ui}=ctx,ray=new THREE.Raycaster(),plane=new THREE.Plane(V(0,1,0),-1.0),ref=new THREE.PerspectiveCamera(),q=V(),hold=V(),pt={x:0,y:-.45,seen:false},hist=[],pad={l:0,r:0};
  let room=null,duel=null,clock=0,lastT=0,slowPage=false;const foe=()=>room?room.peerName:'Student';
  let r=null,lv='easy',fov0=68,view=1,touch=false,drag=null,bx=.2,bz=1.62,vx=0,vz=0,by=1.02,there=true,since=9,contact=9,kb=false,sw=0,swk='hit',el={},now0=0,over=false,camP=V(),camL=V(),tx=.2,tz=1.62,fh=true,fhk=1,cd=9;
  const mk=(t,c,txt,p)=>{const e=document.createElement(t);if(c)e.style.cssText=c;if(txt!=null)e.textContent=txt;p?.append(e);return e};
  const card='background:var(--bg);border-radius:12px;padding:12px 18px;color:var(--ink);text-align:center;';
  const panel=(title,text,list)=>{el.p?.remove();const p=el.p=mk('div',card+'position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:min(400px,calc(100% - 32px));pointer-events:auto',null,ui);mk('div','font-weight:700;font-size:22px;line-height:1.2;margin-bottom:6px',title,p);mk('div','color:var(--soft);margin-bottom:12px;font-size:15px',text,p);const row=mk('div','display:flex;gap:8px;flex-wrap:wrap;justify-content:center',null,p);for(const[l,f,go]of list){const b=mk('button','flex:1 1 100px',l,row);if(go)b.className='go';b.onclick=()=>{f();cv.focus()}}};
<<<<<<< HEAD
  const begin=l=>{lv=l;over=false;el.p?.remove();el.p=null;if(el.s)el.s.hidden=false;el.lv.textContent=`Student (${LEVELS[l].name})`;r.level=LEVELS[l];r.newMatch(1);r.ls=0;r.srv=[0,0];show();pads();tip(touch?0:12);onScore?.(0,0);if(ctx.quality&&el.snd===undefined){el.snd=1;if(document.getElementById('snd')?.getAttribute('aria-pressed')==='false')ctx.say('Tip: turn Sound on in the menu to hear the ball',3)}};
  const friendNew=()=>{over=false;el.p?.remove();el.p=null;el.s.hidden=false;show();pads();tip(touch?0:12);onScore?.(0,0);note(r.m.state.server===1?'You serve first':foe()+' serves first',2)},
    friendOver=()=>{const s=r.m.state.scores,won=s[0]>s[1];panel(won?`You won ${s[0]} : ${s[1]}`:`${foe()} won ${s[1]} : ${s[0]}`,duel.mine?`Waiting for ${foe()}…`:duel.his?`${foe()} wants to play again.`:`Longest rally: ${r.m.state.bestRally} hits`,[...(duel.mine?[]:[['Play again',()=>{duel.again();if(over&&el.p)friendOver()},1]]),['Leave the game',()=>ctx.endMatch()]]);pads()};
  const choose=()=>{if(room)return;pads();panel('Table tennis',touch?'First to 11, win by 2. Serve changes every 2 points. Move with the two arrows or slide your finger. Press Hit when the ring turns green.':'First to 11, win by 2. Serve changes every 2 points. Move with A and D, the arrows or the mouse. Press Space when the ring turns green.',[['Easy',()=>begin('easy'),1],['Medium',()=>begin('medium')],['Hard',()=>begin('hard')]]);pads()};
=======
  const begin=l=>{lv=l;over=false;el.p?.remove();el.p=null;if(el.s)el.s.hidden=false;el.lv.textContent=`Student (${LEVELS[l].name})`;r.level=LEVELS[l];r.newMatch(1);r.ls=0;r.srv=[0,0];show();pads();tip(touch?0:12);if(l==='hard')note('Hard: no ring. Watch the ball.',3);onScore?.(0,0);if(ctx.quality&&el.snd===undefined){el.snd=1;if(document.getElementById('snd')?.getAttribute('aria-pressed')==='false')ctx.say('Tip: turn Sound on in the menu to hear the ball',3)}};
  const choose=()=>{pads();panel('Table tennis',touch?'First to 11, win by 2. Serve changes every 2 points. Move with the two arrows or slide your finger. Press Hit when the ring turns green.':'First to 11, win by 2. Serve changes every 2 points. Move with A and D, the arrows or the mouse. Press Space when the ring turns green.',[['Easy',()=>begin('easy'),1],['Medium',()=>begin('medium')],['Hard',()=>begin('hard')]]);pads()};
>>>>>>> origin/main
  const show=()=>{const s=r.m.state;el.you.textContent=s.scores[0];el.him.textContent=s.scores[1];el.d1.style.visibility=s.server===1?'visible':'hidden';el.d2.style.visibility=s.server===2?'visible':'hidden'};
  let tipT=0;const tip=t=>{tipT=t;el.h.hidden=!t||touch};
  const pads=()=>{for(const b of el.bt||[])b.hidden=!touch||!!el.p;if(touch&&el.h)el.h.hidden=true;pad.l=pad.r=0};
  const note=(t,s=1.1)=>{el.n.textContent=t;el.n.hidden=!t;el.nt=s};
  const serve=()=>{if(over||!r||el.p)return;if(r.st==='wait'&&r.held===r.human)r.wantServe=true};
  const act=k=>{if(over||!r||el.p)return;if(r.st==='wait'&&r.held===r.human){serve();srv=k}else if(r.st==='rally'||r.st==='toss'){if(now0-prs>.4){prs=now0;sw=HOLD}/* hammering the key does not help: the first press counts */swk=k}};let srv='hit',prs=-9,pressed=0;const timing=()=>sw>0?clamp((Math.abs(now0-prs-BEST)-.05)/.15,0,1):vz>.5&&!kb&&!touch?0:1.4;
  const move=e=>{if(e.pointerType==='touch'){if(drag&&drag.id===e.pointerId){tx=clamp(tx+(e.clientX-drag.x)/Math.min(innerWidth,520)*2.7,-1.1,1.15);drag.x=e.clientX}return}pt.x=e.clientX/innerWidth*2-1;pt.y=1-e.clientY/innerHeight*2;pt.seen=true;if(Math.hypot(e.movementX||0,e.movementY||0)>1||!kb)kb=false},
    down=e=>{if(e.pointerType==='touch'){if(!drag)drag={id:e.pointerId,x:e.clientX};return}move(e);act(e.button===2?'smash':'hit')},up=e=>{if(drag?.id===e.pointerId)drag=null},menu=e=>e.preventDefault(),finger=e=>{if(e.pointerType==='touch'&&!touch){touch=true;if(el.p&&!over&&!room)choose();else pads()}};
  const kd=e=>{if(e.repeat)return;const c=e.code,k=key;if(el.p){if(room){if(over&&c==='Enter'&&e.target.tagName!=='BUTTON'&&!duel.mine){duel.again();if(over&&el.p)friendOver()}return}if(!over&&/^(Digit|Numpad)[123]$/.test(c))begin(['easy','medium','hard'][+c.at(-1)-1]);else if(over&&c==='Enter'&&e.target.tagName!=='BUTTON')begin(lv);return}
    if(c==='Space'){kb=true;act(k.KeyW||k.ArrowUp||k.ShiftLeft||k.ShiftRight?'smash':k.KeyS||k.ArrowDown?'cut':'hit')}else if(c==='KeyK'){kb=true;act('smash')}else if(c==='KeyL'){kb=true;act('cut')}else if(c==='KeyC')view^=1};
  function start(friend=null){room=friend;prs=-9;fov0=cam.fov;me.visible=true;me.noHead=view===0;r=new Rally({x:X,y:Yc,sides:[[me],[opp]],level:friend?LEVELS.friend:LEVELS.easy,sound,human:true,duel:friend?{rate:()=>1}:null,wallN:CY+8,wallS:CY-8,wallE:CX+15,lane:[2.3,-9,9]});r.human=r.P[0][0];r.human.max=3.2;r.human.want=1;r.human.up=view===0;
    r.man=side=>side===2&&room?null:({x:(bx-0)/SX,z:clamp(bz/SZ,4.6,9.2),reach:rk>.8&&there?HELP[lv].reach*1.3:.001,swing:room?st=>duel.own(swing(st),bx/SX):swing});r.humanToss=()=>V(X+clamp(bx,-.6,.6),TOP+.2,-Yc+1.62);
    r.humanServe=()=>{const p=srv==='smash'?1:srv==='cut'?.1:clamp(.35+Math.max(0,vz)/4,0,1),s=clamp(vx+dirKey()*2,-3,3);return{tx:clamp(s*1.1+(Math.random()-.5)*1.6,-3.1,3.1),depth:.5+p*.32,spin:clamp(s*.22,-.6,.6),ts:srv==='cut'?-.4:p>.5?.3:0,pace:p}};
    r.onpoint=e=>{show();onScore?.(...r.m.state.scores);const mine=e.a===1;note(mine?room&&e.b==='missed'||room&&e.b==='twice'?foe()+' missed':'Your point':{net:'In the net',out:'Out',twice:'Missed',missed:'Missed',serve:'Serve fault'}[e.b]||'Missed');sound(mine?'win':'lose',.4)};
    r.onover=e=>{over=true;const s=r.m.state.scores;setTimeout(()=>{if(r&&over){if(room)return friendOver();panel(e.a===1?`You won ${s[0]} : ${s[1]}`:`You lost ${s[0]} : ${s[1]}`,`Longest rally: ${r.m.state.bestRally} hits`,[['Play again',()=>begin(lv),1],['Change level',()=>{over=false;choose()}]]);pads()}},900)};
    r.onhit=e=>{if(e.a===1){since=0;const T=pressed;pressed=0;if(T)note(T,.6);else if(r.m.state.rallyHits>=6)note(`Rally ${r.m.state.rallyHits}`,.8)}};
    const box=mk('div','position:absolute;inset:0');box.className='ttp';ui.textContent='';mk('style','',CSS,box);ui.append(box);const s=el.s=mk('div',card+'position:absolute;left:50%;transform:translateX(-50%);display:flex;gap:14px;align-items:center;font-weight:700;padding:8px 16px;white-space:nowrap',null,box),dot='width:9px;height:9px;border-radius:50%;background:#e8b21a;display:inline-block';s.className='sc';el.d1=mk('i',dot,null,s);mk('span','font-size:15px','You',s);el.you=mk('span','font-size:28px;line-height:1','0',s);mk('span','color:var(--soft)',':',s);el.him=mk('span','font-size:28px;line-height:1','0',s);el.lv=mk('span','font-size:15px','Student',s);el.d2=mk('i',dot,null,s);
    el.n=mk('div','position:absolute;left:50%;transform:translateX(-50%);background:var(--blue);color:#fff;font-weight:700;border-radius:10px;padding:8px 16px;white-space:nowrap',null,box);el.n.className='nt';el.n.hidden=true;el.n.setAttribute('role','status');
    touch=matchMedia('(pointer:coarse)').matches;el.h=mk('div',card+'position:absolute;left:50%;bottom:16px;transform:translateX(-50%);font-size:14px;line-height:1.4;padding:8px 14px;width:max-content;max-width:calc(100% - 32px)','A and D, arrows or mouse: move the bat, also gives the direction. Space or click: hit when the ring is green. Add W for a smash, S for a slice. C changes the view.',box);
    el.sv=mk('button','position:absolute;left:50%;bottom:92px;transform:translateX(-50%);min-width:140px','Serve',box);el.sv.className='go';el.sv.hidden=true;el.sv.onclick=()=>{act('hit');cv.focus()};
    // phone buttons: two arrows under the left thumb, three strokes under the right thumb
    const L=mk('div','left:16px;width:160px;height:76px',null,box),Rr=mk('div','right:16px;width:172px;height:176px',null,box);L.className=Rr.className='bt';el.bt=[L,Rr];
    const pb=(w,t,l,x0,y0,d,c)=>{const b=mk('button',`left:${x0}px;top:${y0}px;width:${d}px;height:${d}px;background:${c}`,t,w);b.type='button';b.setAttribute('aria-label',l);return b};
    for(const[k,t,l,x0]of[['l','\u25C0','Move left',0],['r','\u25B6','Move right',84]]){const b=pb(L,t,l,x0,0,76,'#16202e');b.style.fontSize='24px';const off=()=>pad[k]=0;b.onpointerdown=e=>{e.preventDefault();try{b.setPointerCapture(e.pointerId)}catch{}pad[k]=1};b.onpointerup=b.onpointercancel=b.onlostpointercapture=off}
    for(const[k,t,x0,y0,d,c]of[['hit','Hit',76,80,96,'#2563EB'],['smash','Smash',90,0,74,'#b3261e'],['cut','Slice',0,60,74,'#8a5a14']]){const b=pb(Rr,t,t,x0,y0,d,c);b.onpointerdown=e=>{e.preventDefault();act(k)};if(k==='hit')el.hit=b}
    cv.addEventListener('pointermove',move);cv.addEventListener('pointerdown',down);cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);cv.addEventListener('contextmenu',menu);addEventListener('pointerdown',finger,true);addEventListener('keydown',kd);cv.style.cursor='crosshair';hist.length=0;by=1.02;bx=tx=.2;bz=tz=1.62;since=9;sw=0;kb=true;pt.seen=false;r.st='pause';el.s.hidden=true;camP.set(0,0,0);if(room){lv='friend';el.lv.textContent=foe();duel=new Duel(room,r,{help:HELP.friend,onnew:friendNew,onagain:()=>{if(over&&el.p)friendOver()},onaway:on=>note(on?foe()+' is looking at another window. Please wait.':foe()+' is back',on?600:1.5)});clock=now0;lastT=performance.now()/1000;panel('Table tennis',`Getting the table ready for you and ${foe()}…`,[['Leave the game',()=>ctx.endMatch()]])}else{duel=null;choose()}show();tip(9)}
  // what your swing does to the ball
  function swing(st){const b=r.m.state.ball,h=HELP[lv],tm=timing(),el0=now0-prs;pressed=sw>0&&tm>.55?(el0>BEST?'Too early':'Too late'):0;const p=clamp((vz-.35)/2.7,0,1)*Math.max(0,1-.4*tm),side=clamp(vx,-3.2,3.2),cut=vz<-.55,high=b.y>2.1;
    return{aim:cut?.1:.22-p*(high?1.1:.72),power:p*(high?1:.72)*(1-.45*st),tech:cut?1:p>.55&&!high?2:0,targetX:clamp(b.x*.3+side*1.35+(b.x-bx/SX)*.35,-3.4,3.4),spin:Math.abs(side)>1.3?clamp(side*.22,-.6,.6):0,error:h.err*(1+p*.8)+h.late*tm+.5*st*st*(1-h.safe*.6),safe:h.safe*(1-.5*tm)}}
  let vk=0,rk=0,gx=.2;const dirKey=()=>clamp((key.ArrowRight||key.KeyD?1:0)-(key.ArrowLeft||key.KeyA?1:0)+pad.r-pad.l,-1,1);
  // against a friend real time counts, also on a slow computer: long pictures are cut into short steps
  function update(dt,now){if(!duel){now0=now;return turn(dt,now)}const t=performance.now()/1000;let d=clamp(t-lastT,0,.3);lastT=t;slowPage=d>.04;while(d>1e-4&&r){const h=Math.min(d,.034);clock+=h;d-=h;now0=clock;duel.tick(h,clock);if(r)turn(h,clock)}}
  function turn(dt,now){if(!r)return;const asp=innerWidth/innerHeight;
    // where should the bat be? pointer position on a flat plane at bat height, seen from a fixed eye
    ref.fov=62;ref.aspect=asp;ref.position.set(0,1.72,2.3);ref.lookAt(0,.8,-.35);ref.updateMatrixWorld();ref.updateProjectionMatrix();
    const kx=dirKey();if(kx)kb=true;
    if(!kb&&!touch&&pt.seen){ray.setFromCamera(pt,ref);if(ray.ray.intersectPlane(plane,q)){tx=clamp(q.x*1.15,-1.15,1.2);tz=clamp(q.z,.92,1.86)}}
    else{vk+=clamp(kx*2.5-vk,-dt*22,dt*22);tx=clamp(tx+vk*dt,-1.1,1.15);tz+=(1.56-tz)*Math.min(1,dt*3)}const easyAim=kb||touch;
    const e=1-Math.exp(-dt*38),ox=bx,oz=bz;bx+=(tx-bx)*e;bz+=(tz-bz)*e;
    // help: the bat is drawn a little to the ball. More on Easy and with keys.
    const m=r.m,s=m.state,inc=r.st==='rally'&&s.lastHitter===2,c=inc?m.cross(clamp(bz/SZ,4.6,9.2)):null;let t=9,near=false;
    if(c){t=c.t/r.k-0;const d=c.x*SX-bx,a=HELP[lv].pull*(easyAim?1.25:.55);near=Math.abs(d/SX)<HELP[lv].reach*(rk>.3?1.3:1);if(t<.6){const g=Math.min(Math.abs(d),a*dt*(easyAim?3.6:1.8));if(Math.abs(d)<(easyAim?.8:.45)){bx+=Math.sign(d)*g;if(easyAim)tx+=Math.sign(d)*g}}}
    // the arm needs a moment to go out to the ball; a ball that comes into reach too late is missed, the bat never jumps
    rk=clamp(rk+(near&&t<.24?dt:-dt)/.09,0,1);hist.push([dt,bx,bz,ox,oz]);if(hist.length>24)hist.shift();{let sp=0,i=hist.length-1,fx=bx,fz=bz;for(;i>=0&&sp<.045;i--){sp+=hist[i][0];fx=hist[i][3];fz=hist[i][4]}vx=(bx-fx)/sp;vz=(fz-bz)/sp}
    // a pressed stroke counts for a short time: the ball must arrive in it
    if(sw>0){sw-=dt;vz=SHOT[swk];vx=kx*2||clamp(vx,-2,2)}
    ring.visible=!!c&&near&&t<1.1&&lv!=='hard';if(ring.visible){ring.position.set(X+c.x*SX,TOP+R+(c.y-.22)*SY,-Yc+c.z*SZ);ring.quaternion.copy(cam.quaternion);ring.scale.setScalar(.05+Math.max(0,t-.12)*.32);ring.material.color.set(t<HOLD-.04?'#4dff72':'#ffd23c')}
    const mode=el.p&&!over&&!room?'pause':0;if(mode==='pause'&&r.st!=='pause')r.st='pause';else if(!mode&&r.st==='pause'){r.st='wait'}
    // body follows the bat
    const rel=bx-(r.human.a.x-X);if(fh?rel<-.02:rel>.08)fh=!fh;fhk+=((fh?1:0)-fhk)*Math.min(1,dt*11);gx+=((near&&t<.45?bx+(c.x*SX-bx)*.7:bx)-gx)*Math.min(1,dt*14);{// the feet start as soon as it is clear where the ball comes, as far as the bat is going there too, and arrive just before the ball
      const go=c&&t<.8&&Math.abs(c.x*SX-bx)<1.1;r.human.go(X+(go?bx+(c.x*SX-bx)*.8:gx)*.6-.17,Yc-Math.max(1.8,bz+.5),Math.PI/2,go&&t>.06?now+t:0)}r.human.want=1;
    // the bat itself: rests at the pointer, comes to the ball in the last moment, follows through after the hit
    since+=dt;const serveT=r.st==='toss'&&r.server()===r.human?r.tT-(now-r.t0):9;let ax=X+bx,ah=1.0,az=-Yc+bz,k=0,push=0,lift=0;
    if(serveT<9){t=serveT;k=ease(1-clamp(serveT/.3));q.copy(r.servePt);push=serveT>0?Math.sin(clamp(serveT/.4)*Math.PI)*.2:0;contact=now+serveT}
    else if(c&&near&&t<.5){q.set(X+c.x*SX,TOP+R+(c.y-.22)*SY,-Yc+c.z*SZ);ah+=(q.y-ah)*ease(1-clamp((t-.12)/.38));k=Math.min(ease(rk),ease(1-clamp(t/.13)));push=Math.sin(clamp(t/.3)*Math.PI)*.13*clamp(.4+vz*.3,.3,1.2)}else q.set(ax,ah,az);
    const P=clamp((vz+.4)/2.6,.25,1),f=since<.42?Math.sin(clamp(since/.42)*Math.PI):0;by+=(ah-by)*Math.min(1,dt*22);if(since<.1){}
    hold.set(ax,by,az).lerp(q,k);hold.z+=push-f*.2*P;hold.y+=f*.17*P-push*.35;hold.x-=f*.08*(fh?1:-1);if(since<.09)hold.lerp(lastHit,1-since/.09);
    const n=V((r.ball.x-X)*0-bx*.25,-.12-f*.25,-1).normalize(),back=n.clone().negate(),d=V(.86,.18+f*.5,-.42-f*.3).lerp(V(-.84,.24+f*.4,-.4-f*.3),1-fhk).normalize(),pn=n.lerp(back,1-fhk);if(pn.lengthSq()<.05)pn.set(fh?.5:-.5,0,0);
    // while changing between forehand and backhand turn over the top, not through the body
    if(fhk>.02&&fhk<.98){d.y+=Math.sin(fhk*Math.PI)*.9;d.normalize();pn.x+=Math.sin(fhk*Math.PI)*-.9;pn.normalize()}
    // a hit counts only when the real bat is at the ball: if the arm is still too short, the ball is not touched yet
    there=serveT<9||slowPage||sweet(r.human.bat,q).distanceTo(hold)<.075;
    r.human.manual={at:hold,d,n:pn,tw:(fh?-.12:.12)+f*.2*(fh?1:-1)};
    const h0=r.stats.hits,ph=s.rallyHits;r.update(dt,now);show2(dt);if(r.st==='rally'&&s.rallyHits!==ph&&s.lastHitter===1||serveT<9&&r.st==='rally'){since=0;const b=s.ball;lastHit.copy(serveT<9?r.servePt:r.world(b.x,b.y,b.z));sw=0}
    // eye
    const a=r.human.a,w=Math.min(1,dt*9);if(view===0){me.noHead=true;q.set(a.x+.06,1.70,-a.y+.18);if(asp<1)q.z+=.5*(1-asp)*2,q.y+=.25}else{me.noHead=false;q.set(X+(a.x-X)*.45+.12,2.5,-Yc+3.75)}
    if(!camP.lengthSq())camP.copy(q);camP.lerp(q,w);camL.set(X+(a.x-X)*.35,view?.72:.80,-Yc-(view?.3:.42));cam.position.copy(camP);cam.lookAt(camL);const fv=clamp(Math.max(62,2*Math.atan(Math.tan(.56)/asp)*57.3),50,92);if(Math.abs(cam.fov-fv)>.05){cam.fov=fv;cam.updateProjectionMatrix()}}
  const lastHit=V();
  function show2(dt){const mine=r.st==='wait'&&r.held===r.human&&!el.p&&!over;if(el.sv.hidden===(mine&&!touch))el.sv.hidden=!(mine&&!touch);const ht=mine?'Serve':'Hit';if(el.hit.textContent!==ht)el.hit.textContent=ht;if(!el.n.hidden&&(el.nt-=dt)<0)el.n.hidden=true;if(tipT>0&&!el.p&&(tipT-=dt)<=0)el.h.hidden=true;const sv=r.m.state.server;if(sv!==cd){cd=sv;show()}}
  function stop(){const q=room;room=null;duel?.end();duel=null;cv.removeEventListener('pointermove',move);cv.removeEventListener('pointerdown',down);cv.removeEventListener('pointerup',up);cv.removeEventListener('pointercancel',up);cv.removeEventListener('contextmenu',menu);removeEventListener('pointerdown',finger,true);ring.visible=false;drag=null;removeEventListener('keydown',kd);cv.style.cursor='';cam.fov=fov0;cam.updateProjectionMatrix();ui.textContent='';el={};me.visible=false;me.noHead=false;opp.R=opp.L=null;over=false;r=null;ctx.me.x=X;ctx.me.y=Yc-2.4;ctx.me.yaw=0;ctx.me.pitch=0;onScore?.(0,0);q?.quit()}
  // the two bodies: against a friend they wear what you both chose
  const bodies=(a,b)=>{me=a;opp=b};
  return{start,bodies,get duel(){return duel},update,stop,get rally(){return r},begin,get level(){return lv},set bat(v){pt.seen=false;kb=false;[tx,tz]=v},get dbg(){return{rk,hold:hold.toArray(),fhk,sw,pg:r?.human.a.x-X,pv:r?.human.vx}},get bat(){return[bx,bz,vx,vz]},serve}}
