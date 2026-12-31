// Choices kept on this device only. Nothing is sent anywhere.
const KEY='pccoeUI',DEF={name:'',look:{k:4,shirt:'#a9bfe0',shorts:'#1b2340',tone:.55,bag:'#2b3a55'},quality:'auto',auto:null,fps:60,sound:true,volume:.6,mouse:1,invert:false,blur:true,behind:true,text:1,contrast:false,quests:{},track:'coffee'};
const isObj=v=>!!v&&typeof v==='object'&&!Array.isArray(v),copy=v=>JSON.parse(JSON.stringify(v)),str=JSON.stringify,parse=t=>{try{const v=JSON.parse(t);return isObj(v)?v:{}}catch{return{}}};
// raw, T: what was last seen in the storage. B: this tab's values at that moment, so S minus B is what this tab changed
let raw;try{raw=localStorage[KEY]}catch{}
let T=parse(raw);const S={...DEF,...T,look:{...DEF.look,...(isObj(T.look)&&T.look)},quests:{...(isObj(T.quests)&&T.quests)}};let B=copy(S);
// the game now starts with the view from behind. Older saves get it once too, after that your own choice is kept
if(!S.behind2){S.behind=S.behind2=true}
// Two open tabs: before each write, and when the other tab writes, its progress is merged into S.
// Coins and counts add up, lists and finished things are joined. Of the other values the last change is stored, and each open tab keeps its own settings.
const PROGRESS=['quests','places','count','fun'],ADD=['coins','spent','binned','energy'],BEST={rideBest:Math.min,quizBest:Math.max},num=Number.isFinite;
const merge=(m,b,t,sum)=>{for(const k in t){const v=t[k];
  if(isObj(v)){if(m[k]===undefined)m[k]={};if(!isObj(b[k]))b[k]={};if(isObj(m[k]))merge(m[k],b[k],v,sum||k==='count')}
  else if(Array.isArray(v)){if(m[k]!==undefined&&!Array.isArray(m[k]))continue;const old=[].concat(b[k]??[]).map(x=>str(x)),own=(m[k]||[]).filter(x=>{const i=old.indexOf(str(x));if(i>=0)old.splice(i,1);return i<0});
    m[k]=[...own,...v].filter(Boolean).sort((x,y)=>k==='log'?y.t-x.t:x-y);if(k==='log')m[k].length=Math.min(300,m[k].length);b[k]=v}
  else if(sum||ADD.includes(k)){if(!num(v))continue;/* no old value: a new player in both tabs gets the first coins once */const d=num(b[k])?(num(m[k])?m[k]:b[k])-b[k]:sum||k==='binned'?m[k]||0:0;m[k]=Math.max(0,Math.min(k==='energy'?100:Infinity,v+d));b[k]=v}
  else if(BEST[k]){if(num(v))m[k]=num(m[k])?BEST[k](m[k],v):v}
  else if(v&&(!m[k]||m[k]===b[k]))m[k]=b[k]=v}};
let gone=false;
const pull=()=>{if(gone)return;let r;try{r=localStorage[KEY]}catch{return}if(r===raw)return;raw=r;T=parse(r);
  if(T.reset>(S.reset||0)){gone=true;location.reload();return}// the other tab started again from zero
  for(const k of PROGRESS)if(isObj(T[k]))merge(S,B,{[k]:T[k]});
  const f=S.fun;if(f&&num(f.coins)&&num(f.spent))f.earned=f.coins+f.spent};
export const store=S,save=()=>{pull();if(gone)return;const out={...T,...S};for(const k in S)if(!PROGRESS.includes(k)&&k in T&&str(S[k])===str(B[k]))out[k]=T[k];
  try{const r=str(out);localStorage[KEY]=r;raw=r;T=parse(r);B=copy(S)}catch{}};
addEventListener('storage',pull);
// Start again from zero: coins, stamps, jobs, ID card, helmet, bought things, awards and attendance go. Only the choices in KEEP stay.
// `gone` and pagehide stop the running game from writing the old progress back before the page has loaded again.
const KEEP=['name','look','quality','auto','fps','sound','volume','mouse','invert','blur','behind','behind2','text','contrast'];
export const resetGame=()=>{const k=JSON.stringify({...Object.fromEntries(KEEP.map(n=>[n,S[n]])),reset:Date.now()}),wipe=()=>{try{localStorage[KEY]=k;localStorage.removeItem('pccoeStamps');localStorage.removeItem('pccoeHow')}catch{}};gone=true;wipe();addEventListener('pagehide',wipe);location.reload()};
// buildings are saved by game.js, the other places (S.places) by quests.js
// `known`: game.js writes only the buildings of its own tab, so put back what another tab has written over
let known={};export const stamps=()=>{try{const b=parse(localStorage.pccoeStamps);if(Object.keys(known).some(k=>!b[k])){pull();if(!gone)localStorage.pccoeStamps=str({...known,...b})}if(!gone)known={...known,...b}}catch{}return{...known,...S.places}};
export const $=i=>document.getElementById(i);
// small helper to make page parts: el('button.go',{onclick},'Play')
export const el=(tag,props={},...kids)=>{const[t,...c]=tag.split('.'),e=document.createElement(t||'div');if(c.length)e.className=c.join(' ');for(const[k,v]of Object.entries(props))k in e&&k!=='list'?e[k]=v:e.setAttribute(k,v);e.append(...kids.flat().filter(x=>x!=null));return e};
const P={hub:'M6 6h.01M12 6h.01M18 6h.01M6 12h.01M12 12h6M6 18h.01M12 18h.01M18 18h.01',map:'M9 4 3 6.5v13L9 17l6 2.5 6-2.5V4l-6 2.5L9 4Zm0 0v13m6-10.5v13',book:'M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3V4Zm0 13a3 3 0 0 1 3-3h11M9 8h6',list:'M9 6h11M9 12h11M9 18h11M4 6l.8.8L6.2 5M4 12l.8.8 1.4-1.8M4 18l.8.8 1.4-1.8',camera:'M4 8h3.5L9 5.5h6L16.5 8H20v11H4V8Zm8 8.5a3.2 3.2 0 1 0 0-6.4 3.2 3.2 0 0 0 0 6.4Z',gear:'M12 15.2a3.2 3.2 0 1 0 0-6.4 3.2 3.2 0 0 0 0 6.4ZM12 3v3m0 12v3M3 12h3m12 0h3M5.6 5.6l2.1 2.1m8.6 8.6 2.1 2.1m0-12.8-2.1 2.1m-8.6 8.6-2.1 2.1',close:'M6 6l12 12M18 6 6 18',up:'M12 19V5m-6 6 6-6 6 6',down:'M12 5v14m-6-6 6 6 6-6',run:'M13.5 5.2a1.3 1.3 0 1 0 0-.1M8 10l4-2 3 2.5 3 .5M12 8l-1.5 5 3.5 2.5V20M10.500 13 9 16.500 5 18',plus:'M12 5v14M5 12h14',minus:'M5 12h14',arrow:'M12 4l6 15-6-3.500-6 3.500L12 4Z',me:'M12 11a3.500 3.500 0 1 0 0-7 3.500 3.500 0 0 0 0 7Zm-7 9c.6-4 3.500-6 7-6s6.400 2 7 6',walk:'M13 5a1.300 1.300 0 1 0 0-.1M12 8l-2.500 1.500L9 13m3-5 2.500 3.500L17 12M12 8l-1 5.500L13.500 16l.5 4M11 13.500 9 20'};
export const icon=n=>{const s=document.createElementNS('http://www.w3.org/2000/svg','svg');s.setAttribute('viewBox','0 0 24 24');s.setAttribute('aria-hidden','true');s.classList.add('ico');const p=document.createElementNS(s.namespaceURI,'path');p.setAttribute('d',P[n]);s.append(p);return s};
