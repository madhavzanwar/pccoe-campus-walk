// Shared by all funny things: the talking box with answers, speech bubbles over heads, and the bag (ID card, helmet, coins).
// ask({name,text,options:[{t:'words on the button',go(){}}]})  opens the box; the game keeps still until an answer is chosen. go may call ask again.
// bubble(()=>[x,y,height],text,seconds,id)  words over a head, map metres. The same id replaces the old words.  talking() is true while the box is open.
// bag.id, bag.helmet, bag.coins, bag.got ({name:true} for unlocked things); after a change call keep(). Listen with onBag(fn).
import {store as S,save,el} from '../ui/store.js';
import {land,rise} from '../land.js';
export const bag=S.fun={id:false,helmet:false,coins:0,...S.fun,got:{...S.fun?.got}};
const L=new Set();export const onBag=f=>(L.add(f),()=>L.delete(f)),keep=()=>{save();for(const f of L)f(bag)};
// another tab wrote: store.js has merged it already (its listener is older), here only the screen is told
addEventListener('storage',()=>{for(const f of L)f(bag)});
let G=null,box=null,layer=null,leave=null;const B=new Map();
const css=`#talk{position:fixed;inset:0;z-index:60;display:flex;align-items:flex-end;justify-content:center;background:rgba(10,16,28,.25);padding:16px}
#talk>div{width:min(560px,100%);max-height:80vh;overflow:auto;background:#f6f6f1;color:#16202e;border-radius:16px;padding:18px 20px;box-shadow:0 12px 40px rgba(0,0,0,.35);margin-bottom:max(12px,env(safe-area-inset-bottom));font:400 17px/1.4 Inter,system-ui,sans-serif}
#talk b{display:block;color:#1d4ed8;margin-bottom:4px}#talk p{margin:0 0 14px;white-space:pre-line}#talk button{display:block;width:100%;min-height:46px;margin-top:8px;padding:10px 14px;text-align:left;border:1px solid #c9cdd4;border-radius:10px;background:#fff;color:#16202e;font:600 16px/1.3 Inter,system-ui,sans-serif;cursor:pointer}
#talk button:hover,#talk button:focus-visible{border-color:#2563eb;outline:2px solid #2563eb}
#bubbles{position:fixed;inset:0;pointer-events:none;overflow:hidden;z-index:5}#bubbles div{position:absolute;left:0;top:0;max-width:min(230px,calc(100vw - 40px));overflow-wrap:anywhere;background:#fff;color:#16202e;border-radius:14px;padding:8px 12px;font:600 14px/1.3 Inter,system-ui,sans-serif;box-shadow:0 3px 14px rgba(0,0,0,.3);text-align:center;will-change:transform}
#bubbles div::after{content:'';position:absolute;left:50%;bottom:-6px;width:12px;height:12px;margin-left:-6px;background:#fff;transform:rotate(45deg)}`;
export const talking=()=>!!box;
export function close(){box?.remove();box=null;G?.cv.focus()}
export function ask({name='',text='',options=[{t:'OK'}],esc}){close();leave=()=>{if(options.length===1)return b[0].click();close();esc?.()};for(const k in G.key)G.key[k]=0;G.stick.x=G.stick.y=0;G.me.v=0;document.exitPointerLock?.();
  const born=performance.now(),b=options.map(o=>el('button',{type:'button',onclick(e){if(e.isTrusted&&performance.now()-born<250)return;/* a double click must not answer the next box too */close();o.go?.()}},o.t));box=el('div',{id:'talk',role:'dialog','aria-label':name||'Talk'},el('div',{},el('b',{},name),el('p',{},text),...b));document.body.append(box);b[0]?.focus()}
// while the box is open no key reaches the game; 1, 2, 3 choose an answer, Esc closes it without an answer (a box with one answer: takes it; `esc` is called instead of an answer)
addEventListener('keydown',e=>{if(!box)return;e.stopImmediatePropagation();const b=box.querySelectorAll('button'),i=+e.key-1;if(e.repeat&&(b[i]||/^(Enter|NumpadEnter|Space)$/.test(e.code)))e.preventDefault();/* a held key answers only one box */else if(b[i]){e.preventDefault();b[i].click()}else if(e.code==='Escape'){e.preventDefault();leave()}else if(e.code==='ArrowDown'||e.code==='ArrowUp'){e.preventDefault();b[([...b].indexOf(document.activeElement)+(e.code==='ArrowDown'?1:-1)+b.length)%b.length].focus()}},true);
export function bubble(at,text,s=4,id=text){let q=B.get(id);if(!q){q={e:el('div')};layer.append(q.e);B.set(id,q)}q.at=at;q.t=s;q.e.textContent=text}
export const hush=id=>{const q=B.get(id);if(q){q.e.remove();B.delete(id)}};
// Read the real wrapped sizes together, before writing any transforms.
function place(visible,w,h){
  const gap=12, pad=8; // leave room for the tail
  const across=(a,b)=>a.x<b.x+b.w+pad&&b.x<a.x+a.w+pad;
  for(const a of visible){
    a.w=a.e.offsetWidth;
    a.h=a.e.offsetHeight;
    a.x=Math.max(pad,Math.min(a.x-a.w/2,w-pad-a.w));
    a.y=Math.min(a.y,h-gap)-a.h;
  }
  // Start at the lowest head. Equal projections keep their Map insertion order.
  visible.sort((a,b)=>b.y-a.y);
  const placed=[];
  for(const a of visible){
    for(const b of placed){
      if(across(a,b)&&a.y+a.h+gap>b.y&&a.y<b.y+b.h+gap)a.y=b.y-gap-a.h;
    }
    placed.push(a);
    placed.sort((a,b)=>b.y-a.y);
  }
  // A stack near the top can run out of room. Push it back down in order.
  placed.reverse();
  for(const [i,a] of placed.entries()){
    a.y=Math.max(pad,a.y);
    for(let j=0;j<i;j++){
      const b=placed[j];
      if(across(a,b))a.y=Math.max(a.y,b.y+b.h+gap);
    }
    a.e.style.transform=`translate(${a.x}px,${a.y}px)`;
  }
}
export async function build(ctx){G=ctx;document.head.append(el('style',{},css));layer=el('div',{id:'bubbles'});document.body.append(layer);const v=new ctx.THREE.Vector3();
  return{always:true,c:[0,0],update(dt){if(!B.size)return;const w=innerWidth,h=innerHeight,c=ctx.cam;c.updateMatrixWorld();/* the same height of the eye as stand() in game.js: the ground under you, not under the camera behind you */const me=ctx.me,tour=!document.getElementById('cap').hidden,up=tour?land(c.position.x,-c.position.z):me.mode==='fly'||(ctx.low?.(me.x,me.y)||0)<-.3?land(me.x,me.y):rise(me.x,me.y);
    const visible=[];
    for(const[id,q]of B){
      if((q.t-=dt)<=0){hush(id);continue}
      const p=q.at(),d=Math.hypot(p[0]-c.position.x,p[1]+c.position.z);
      /* the ground lifts the head and the eye */v.set(p[0],p[2]+rise(p[0],p[1])-up,-p[1]).project(c);
      const on=d<22&&v.z<1&&Math.abs(v.x)<=1&&Math.abs(v.y)<=1&&!box&&!document.getElementById('hud').classList.contains('match');
      q.e.style.display=on?'':'none';
      if(on)visible.push({e:q.e,x:(v.x*.5+.5)*w,y:(-v.y*.5+.5)*h});
    }
    place(visible,w,h);
  }}
}
