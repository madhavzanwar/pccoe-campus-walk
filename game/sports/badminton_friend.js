// Badminton with a friend: screens, looks and the link to the room. Loaded only when two friends are connected.
// The match itself is in badminton_net.js. Names and other things from the friend are only ever shown as plain text.
import {Play} from './badminton_game.js';
import {NetMatch} from './badminton_net.js';
import {Players,Athlete,Look,FLOOR} from './badminton_view.js';
const NETCSS=`.bdm.two .sc{display:grid;grid-template-columns:minmax(96px,1fr) minmax(96px,1fr);gap:0 2px}.bdm.two .sc span{padding:5px 12px 4px;max-width:150px;overflow:hidden;text-overflow:ellipsis}.bdm.two .sc b{padding:5px 12px 6px;font-size:22px}.bdm.two .sc [data-a]{grid-area:1/1}.bdm.two .sc [data-b]{grid-area:1/2}.bdm.two .sc [data-x]{grid-area:2/1}.bdm.two .sc [data-y]{grid-area:2/2}.bdm.two .ms{top:98px}.bdm .pz{position:absolute;right:16px;top:68px}.bdm .pn .row{display:flex;gap:8px;flex-wrap:wrap}@media(max-width:620px){.bdm.two .ms{top:150px}}@media(max-height:400px){.bdm.two .sc{top:14px;grid-template-columns:1fr 1fr;max-width:calc(100% - 360px)}.bdm.two .sc span{min-width:0}.bdm.two .pz{left:16px;right:auto}.bdm.two .ms{top:86px;max-width:calc(100% - 360px);font-size:14px}}`;
const make=(t,c,x,f)=>{const e=document.createElement(t);if(c)e.className=c;if(x)e.textContent=x;if(f){e.type='button';e.onclick=f}return e};
export class FriendPlay extends Play{
  constructor(ctx,court,group,room){super(ctx,court,group);this.room=room}
  start(){super.start();this.level='medium';const{room,ui}={room:this.room,ui:this.ctx.ui},box=ui.querySelector('.bdm');box.classList.add('two');box.prepend(make('style','',NETCSS));this.menu=false;this.pz=false;this.key='';this.panel='';this.rallies=0;
    const m=this.m=new NetMatch({host:room.host,send:d=>room.send('bd',d),fast:d=>room.fast('bp',d)});this.off=[room.on('bd',d=>m.got(d)),room.on('bp',d=>m.gotFast(d))];
    this.pb=make('button','pz','Pause',()=>this.hold(!this.pz));this.pb.title='Pause (P)';box.append(this.pb);const on=(t,e,f)=>{t.addEventListener(e,f);this.L.push([t,e,f])};
    on(window,'keydown',e=>{if(e.code==='KeyP'&&!e.repeat)this.hold(!this.pz)});on(document,'visibilitychange',()=>{if(document.hidden&&!m.over)m.pause(true)});
    this.el.pn.hidden=true;this.el.sc.hidden=false;this.hint(true);this.pads();this.score()}
  get friend(){return this.room.peerName||'Your friend'}
  hold(on){if(!this.m||this.m.over||!this.m.live)return;this.pz=on;this.ctx.cv.focus({preventScroll:true})}
  go(){const m=this.m;if(!m)return;if(m.over)m.again();else if(this.pz)this.hold(false)}
  // the same for both players: the aim is fixed when you press
  input(){const m=this.m,k=this.ctx.key,x=this.aim(),z=Math.max(-1,Math.min(1,(k.KeyW||k.ArrowUp?1:0)-(k.KeyS||k.ArrowDown?1:0)+this.stick.y)),l=Math.max(1,Math.hypot(x,z)),still=m.paused;m.input=still?{x:0,z:0}:{x:x/l,z:z/l};
    const busy=!!document.querySelector('dialog[open]');if(!m.over)m.pause(this.pz||busy||document.hidden||this.room.reconnecting);/* no points while the line is cut */else if(m.offP)m.pause(false);
    if(still&&!m.paused&&m.phase!=='dead')this.msg('Go on. This rally is played again',1.8);this.screen(busy)}
  // one panel: pause, or the end of the match
  screen(busy){const m=this.m,f=this.friend,w=m.over&&this.res?'end'+(m.againMe?1:0)+(m.againF?1:0):m.paused&&!busy&&!m.over?'pause'+(this.pz?1:0)+(m.offF?1:0)+(this.room.reconnecting?'r':''):'';this.menu=!!w||busy;if(w===this.panel)return;this.panel=w;const p=this.el.pn;p.hidden=!w;this.pads();this.pb.hidden=!!w;if(!w){this.hint(this.rallies<4);this.ctx.cv.focus({preventScroll:true});return}
    this.el.hp.hidden=true;const row=make('div','row'),r=this.res,b=(t,go,fn)=>{const q=make('button',go?'go':'',t,fn);row.append(q);return q};let t,s;
    if(w[0]==='e'){t=r.win?'You won!':f+' won';s=`Final score ${r.a} : ${r.b}. `+(m.againMe?`Waiting for ${f}…`:m.againF?`${f} wants to play again.`:r.win?'Well played.':'Good fight.');if(!m.againMe)b('Play again',true,()=>m.again());b('Back to the hall',false,()=>this.ctx.endMatch())}
    else{t='Paused';s=this.room.reconnecting?`The connection to ${f} is cut. Trying again…`:this.pz?m.offF?`${f} paused too.`:`${f} is waiting for you.`:`${f} paused the game. It goes on when ${f} comes back.`;if(this.pz)b('Go on',true,()=>this.hold(false));b('Back to the hall',false,()=>this.ctx.endMatch())}
    p.replaceChildren(make('h2','',t),make('p','',s),row);row.querySelector('.go')?.focus({preventScroll:true})}
  menuShow(res){this.res=res||null}
  score(){const m=this.m,e=this.el,n=this.room.name;e.a.textContent=n;e.b.textContent=this.friend;e.x.textContent=m.score[0];e.y.textContent=m.score[1];e.a.className=m.live&&m.serving===0?'on':'';e.b.className=m.live&&m.serving===1?'on':''}
  events(E){const m=this.m,f=this.friend;for(const e of E){if(e.type==='set'&&e.fresh){this.res=null;this.endT=0;this.score();if(m.game>1)this.msg('New game. First to 11',1.8)}
      if(e.type!=='point')continue;this.rallies++;this.score();const y=e.team===0,b=e.by===m.p[0];if(y)dispatchEvent(new CustomEvent('campus',{detail:'badminton-point'}));this.msg((e.why==='in'?(y?'Point to you':'Point to '+f):e.why==='net'?(b?'Into the net':f+' hit the net'):b?'Out':'Out. Point to you')+(e.shots>9?`  (${e.shots} shots)`:''),1.9);this.ctx.beep(y?660:300,.15,.16,.12,'triangle',y?990:220);if(this.rallies===4)this.el.hp.style.opacity=0;if(e.end)this.endT=2.6}
    super.events(E.filter(e=>e.type!=='point'))}
  view(dt,t,sh,me){const m=this.m,k=m.live+m.score.join()+m.serving+this.friend;if(k!==this.key){this.key=k;this.score()}if(!(this.mt>0)&&!this.menu){if(!m.live)this.msg(`Waiting for ${this.friend}…`,.3);else if(m.phase==='set'&&!m.server.me&&m.pt>1&&!m.server.stroke)this.msg(`${this.friend} serves`,.3)}super.view(dt,t,sh,me)}
  stop(){for(const f of this.off)f();super.stop();this.res=null}
}
const far=(a,b)=>{const p=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16));const x=p(a),y=p(b);return Math.hypot(...x.map((q,i)=>q-y[i]))};
// Woman 1 wears a jacket that looks like skin to athlete.js, see game/ui/person.js
const jacket=m=>{const old=m.onBeforeCompile;m.onBeforeCompile=s=>{old(s);s.fragmentShader=s.fragmentShader.replace('bool sk=','vec2 ju=vec2(vMapUv.x,1.-vMapUv.y);bool jk=ju.x<.665&&ju.y<.8&&!(ju.y<.3&&(ju.x<.21||ju.x>.46));bool sk=!jk&&')};m.customProgramCacheKey=()=>'ui-jacket'};
// two people in their own clothes. The friend gets another shirt on your screen when both look the same
export function pair(ctx,room,court,group){const A=ctx.look||{k:4,shirt:'#a9bfe0',shorts:'#1b2340',tone:.55},B={...room.peerLook};if(far(A.shirt,B.shirt)<70)B.shirt=far(A.shirt,'#9c2f2a')<120?'#e4e2dc':'#9c2f2a';
  const people=[A,B].map(l=>new Athlete({k:l.k,shirt:l.shirt,shorts:l.shorts,tone:l.tone,x:court.X,y:court.Y,h:FLOOR,s:.97})),squad=new Players(ctx.PP,people);for(const s of squad.set)if(s.p===ctx.PP[6])jacket(s.m.material);group.add(squad.g);
  return{people,squad,L:people.map(a=>new Look(a,court)),end(){group.remove(squad.g);for(const s of squad.set){s.t.dispose();s.m.material.dispose();s.m.customDepthMaterial.dispose();s.m.dispose()}}}}
