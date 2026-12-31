// A room for two friends. The two browsers talk directly to each other; a free public PeerJS server only helps them find each other.
// How a sport uses it is written in the part "for the sports" below. Everything that comes from the friend is checked and never used as HTML.
import {peerPipe} from './peer-pipe.js';
import {store as S} from '../ui/store.js';
import {BODIES,SHIRTS,TROUSERS,BAGS} from '../ui/person.js';
// The meeting server. To use your own: npx peer --port 9000, then {host:'your.address',port:9000,path:'/',secure:true}
const SERVER={host:'0.peerjs.com',port:443,path:'/',secure:true};
const PROTO=2;                                            // change this number when messages change, so that old and new pages do not mix
const PREFIX='pccoe-campus-walk-',ABC='ABCDEFGHJKMNPQRSTUVWXYZ',WAIT=12000,SILENT=10000,BIG=8000;
const Q=new URLSearchParams(location.search),LOCAL=/^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname);
const FAKE=Q.get('net')==='local',OWN=LOCAL&&/^(127\.0\.0\.1|localhost):\d+$/.exec(Q.get('net')||'')?.[0];   // ?net=local: two tabs without internet. ?net=127.0.0.1:9000: own meeting server, only for tests
// checking what comes in
export const num=(v,a,b,d=0)=>typeof v==='number'&&Number.isFinite(v)?Math.max(a,Math.min(b,v)):d;
export const text=(v,n=14)=>typeof v==='string'?v.slice(0,n*4).replace(/[^\p{L}\p{N} _.-]/gu,'').slice(0,n).trim():'';
export const cleanLook=l=>{l=l&&typeof l==='object'?l:{};const one=(L,v,d)=>L.some(q=>q[0]===v)?v:d;return{k:one(BODIES,l.k,4),shirt:one(SHIRTS,l.shirt,'#a9bfe0'),shorts:one(TROUSERS,l.shorts,'#1b2340'),tone:num(l.tone,0,1.3,.55),bag:one(BAGS,l.bag,null)}};
export const cleanCode=c=>String(c||'').toUpperCase().replace(/[^A-Z]/g,'').slice(0,5);
const SAY={wrong:'No room with this code. Check the letters and try again.',timeout:'Nobody answered. Ask your friend if the room is still open.',full:'This room is full.',version:'You and your friend have different versions of the game. Both of you, please load the page again.',blocked:'Playing with a friend does not work on this page. Open the game from its own website.',offline:'Could not reach the meeting server. Check your internet and try again.'};
const err=why=>Object.assign(new Error(SAY[why]||SAY.offline),{why});
// waits in small steps, so that a page that is busy loading the campus does not give up before it could hear the answer
const patience=f=>{let n=0;const t=setInterval(()=>{if(++n>=WAIT/500){clearInterval(t);f()}},500);return t};
const newCode=()=>[...crypto.getRandomValues(new Uint32Array(5))].map(n=>ABC[n%ABC.length]).join('');
// ---------- two kinds of link. Both give: host(code,onFriend), join(code) → pipe {send(text),fast(text),shut()} and call pipe.got(text), pipe.gone()
function fakeLink(){let ch,dead=false;const end=()=>{dead=true;ch?.close()};
  const pipe=(me,to)=>({send:m=>{if(!dead)ch.postMessage({to,me,m})},fast(m){this.send(m)},shut(){if(!dead)ch.postMessage({to,me,bye:1})},got(){},gone(){}});
  return{end,host:async(code,friend)=>{const L=new Map();ch=new BroadcastChannel(PREFIX+code);ch.onmessage=({data:d})=>{if(d.to!=='host')return;let p=L.get(d.me);if(d.hello){L.set(d.me,p=pipe('host',d.me));ch.postMessage({to:d.me,me:'host',ok:1});friend(p)}else if(d.bye){L.delete(d.me);p?.gone()}else p?.got(d.m)}},
    join:code=>new Promise(ok=>{const id=Math.random().toString(36).slice(2),p=pipe(id,'host');ch=new BroadcastChannel(PREFIX+code);ch.onmessage=({data:d})=>{if(d.to!==id)return;if(d.ok)ok(p);else if(d.bye)p.gone();else p.got(d.m)};ch.postMessage({to:'host',me:id,hello:1})})}}
function realLink(){let peer,csp=false,dead=false,stop=null,active=null;const ticket=crypto.randomUUID?.()||[...crypto.getRandomValues(new Uint8Array(18))].map(n=>n.toString(16).padStart(2,'0')).join('');const pipes=new Set();const see=e=>{if(e.effectiveDirective==='connect-src'&&String(e.blockedURI).includes(OWN||SERVER.host)){csp=true;stop?.(err('blocked'))}};/* the page forbids our connection: say it at once */addEventListener('securitypolicyviolation',see);
  const end=()=>{dead=true;removeEventListener('securitypolicyviolation',see);for(const p of pipes)p.shut();pipes.clear();peer?.destroy()};
  const sick=e=>{const t=e?.type;if(t==='peer-unavailable')return err('wrong');if(csp||t==='browser-incompatible'||typeof RTCPeerConnection==='undefined'||/(^|\.)(claude\.(ai|com)|claudeusercontent\.com|anthropic\.com)$/.test(location.hostname)||location.origin==='null')return err('blocked');return err('offline')};
  const up=id=>new Promise(async(ok,no)=>{stop=no;let P;try{({Peer:P}=await import('./vendor/peerjs.min.js'))}catch(e){return no(sick(e))}if(dead)return;const own=OWN?{host:OWN.split(':')[0],port:+OWN.split(':')[1],path:'/',secure:false,config:{iceServers:[]}}:SERVER;peer=id?new P(id,{...own,debug:0}):new P({...own,debug:0});
    peer.once('open',ok);peer.on('error',e=>{if(e.type==='unavailable-id')no(e);else setTimeout(()=>no(sick(e)),80)/* the browser tells a moment later that the page forbids connections */});
    // the meeting server may drop us while we wait: come back with the same code
    peer.on('disconnected',()=>{if(!dead&&!peer.destroyed)setTimeout(()=>{if(!dead&&!peer.destroyed&&peer.disconnected)peer.reconnect()},1500)})});
  const wrap=(c,caller)=>{const p=peerPipe(c,{peer,caller,ticket,onReady:p=>active=p});pipes.add(p);return p};
  return{end,ticket,host:async(code,friend)=>{await up(PREFIX+code);peer.on('connection',c=>c.on('open',()=>{if(!active?.replace(c))friend(wrap(c,false))}))},
    join:async code=>{await up();return new Promise((ok,no)=>{peer.on('error',e=>no(sick(e)));const c=peer.connect(PREFIX+code,{reliable:true,serialization:'json'});c.on('open',()=>ok(wrap(c,true)));c.on('error',()=>no(err('timeout')))})}}}

// ---------- the room
const ons=new Map();let link=null,pipe=null,beat=0,heard=0,ticked=0,seqOut=0,seqIn=new Map(),bucket=0,filled=0,best=[],asked='',wanted='',job=0;
const emit=(t,d)=>{for(const f of[...ons.get(t)||[]])try{f(d)}catch(e){console.error(e)}};
const lag=()=>FAKE||OWN?num(+Q.get('lag'),0,2000)+Math.random()*num(+Q.get('shake'),0,500):0;   // ?lag=80: extra delay each way, for tests
const drop=()=>(FAKE||OWN)&&Math.random()*100<num(+Q.get('loss'),0,50);   // ?loss=3: 3 of 100 messages get lost, for tests. The ones that must arrive come later, as on a real line
const late=[];const out=(t,d,fast)=>{const p=pipe;if(!p)return;const lose=drop();if(fast&&lose)return;const m=JSON.stringify(fast?{t,d,n:++seqOut}:{t,d}),w=lag()+(lose?350:0);if(m.length>BIG){console.warn('message too long',t);return}if(!w)return fast?p.fast(m):p.send(m);
  if(fast)return setTimeout(()=>p.fast(m),w);const at=Math.max(performance.now()+w,late.at(-1)?.at||0),go=()=>{while(late[0]&&late[0].at<=performance.now()+1){const q=late.shift();q.p.send(q.m)}if(late[0])setTimeout(go,late[0].at-performance.now())};late.push({at,p,m});if(late.length===1)setTimeout(go,w)};
const mine=()=>({v:PROTO,name:text(S.name),look:cleanLook(S.look),session:link?.ticket});
const them=d=>{room.peerName=text(d?.name)||'Your friend';room.peerLook=cleanLook(d?.look)};
const wipe=()=>{clearInterval(beat);const l=link;link=pipe=null;room.open=false;room.reconnecting=false;room.state='idle';room.code='';room.ping=0;asked=wanted='';seqIn.clear();best=[];if(l)setTimeout(l.end,400)};
const lost=why=>{if(!room.open)return;const name=room.peerName;stopGame();pipe?.shut();wipe();emit('close',{why,name})};
const stopGame=()=>{const g=room.playing;if(!g)return;room.playing='';try{room.games.get(g)?.stop?.()}catch(e){console.error(e)}emit('stop',{id:g})};
// both agreed: leave whatever the player is doing, then the sport takes over
const startGame=id=>{const g=room.games.get(id),G=window.__g,$=i=>document.getElementById(i);asked=wanted='';if(!g)return;stopGame();emit('start',{id});try{if($('start')&&!$('start').hidden)$('play').click();if(G?.match)G.endMatch();for(const b of['tour','bell'])if(/^Stop/.test($(b)?.textContent||''))$(b).click();room.playing=id;emit('game',{id});g.start()}catch(e){console.error(e);room.quit()}};
const inner={
  '~me':d=>them(d),
  '~ping':d=>out('~pong',{a:num(d?.a,0,1e12),b:performance.now()}),
  '~pong':d=>{const n=performance.now(),r=n-num(d?.a,0,1e12,-1);if(r<0||r>5000)return;/* it waited in the queue while the line was down: not the speed of the line */room.ping=room.ping?room.ping+(r-room.ping)*.25:r;best.push([r,num(d?.b,0,1e12)+r/2-n]);if(best.length>20)best.shift();room.shift=best.reduce((a,b)=>b[0]<a[0]?b:a)[1]},
  '~ask':d=>{const id=text(d?.id,20);if(!window.__g||!room.games.has(id)||room.playing){out('~no',{id,why:window.__g?'busy':'loading'});return}if(asked===id){out('~yes',{id});startGame(id);return}wanted=id;emit('ask',{id,label:room.games.get(id).label,name:room.peerName})},
  '~yes':d=>{if(asked&&asked===d?.id)startGame(asked);else if(d?.id!==room.playing)out('~quit',{})/* we took the question back while the yes was on its way: the friend must not play alone */},
  '~no':d=>{if(asked&&asked===d?.id){asked='';emit('no',{name:room.peerName,why:d.why==='loading'?'loading':''})}},
  '~unask':()=>{if(wanted){wanted='';emit('unask',{})}},
  '~quit':()=>{if(room.playing){stopGame();emit('quit',{name:room.peerName})}},
  '~say':d=>{const i=d?.i;if(Number.isInteger(i)&&room.phrases[i])emit('say',{i,text:room.phrases[i],name:room.peerName})},
  '~bye':()=>lost('left')};
const take=m=>{heard=performance.now();bucket=Math.min(400,bucket+(heard-filled)*.3);filled=heard;if(bucket<1||typeof m!=='string'||m.length>BIG)return null;bucket--;try{const o=JSON.parse(m);return o&&typeof o==='object'&&typeof o.t==='string'&&o.t.length<25?o:null}catch{return null}};
// names of our own events: a friend must not be able to set them off with a message
const OURS=new Set(['open','close','connection','version','ask','unask','no','quit','say','start','stop','game']);
const read=m=>{const o=take(m);if(!o||OURS.has(o.t))return;if(o.t[0]==='~'){if(Object.hasOwn(inner,o.t))inner[o.t](o.d);return}if(o.n!==undefined){const n=num(o.n,0,1e12,-1);if(n<=(seqIn.get(o.t)??-1))return;seqIn.set(o.t,n)}emit(o.t,o.d)};
const opened=(p,d)=>{pipe=p;them(d);room.open=true;room.state='open';heard=ticked=performance.now();p.got=read;p.gone=()=>lost('lost');p.status=on=>{room.reconnecting=on;if(!on)heard=performance.now();emit('connection',{reconnecting:on})};p.resume?.(d?.session);
  clearInterval(beat);beat=setInterval(()=>{const n=performance.now();if(n-ticked>3000)heard+=n-ticked;/* our own page was asleep */ticked=n;if(n-heard>SILENT){if(p.retry?.())return;return lost('lost')}out('~ping',{a:n})},1000);out('~ping',{a:performance.now()});emit('open',{name:room.peerName})};
const busy=()=>{if(room.open)room.leave();wipe();return++job};
export const room={
  // ---------- for the sports
  host:false,open:false,reconnecting:false,code:'',ping:0,peerName:'',peerLook:cleanLook(),playing:'',
  get name(){return text(S.name)||'You'},
  on(t,f){if(!ons.has(t))ons.set(t,new Set());ons.get(t).add(f);return()=>ons.get(t).delete(f)},
  send(t,d){out(t,d,false)},          // arrives always and in order
  fast(t,d){out(t,d,true)},           // newest wins, may get lost
  games:new Map(),                     // id → {label,start(),stop()}
  quit(){if(!this.playing)return;out('~quit',{});stopGame()},   // a player pressed "Stop playing": ends the game for both, the room stays open. Safe to call twice.
  shift:0,peerClock(){return performance.now()+this.shift},      // the friend's performance.now(), as well as we can know it
  // ---------- for the friends screen
  state:'idle',phrases:['Nice shot','Good game','One more?','Wait'],
  say(i){out('~say',{i})},
  ask(id){if(!window.__g||!this.open||this.playing||!this.games.has(id))return;out('~me',mine());if(wanted===id)return this.answer(true);asked=id;out('~ask',{id})},
  unask(){if(asked){asked='';out('~unask',{})}},
  get asked(){return asked},get wanted(){return wanted},
  answer(yes){const id=wanted;if(!id)return;wanted='';if(!yes){out('~no',{id});return}out('~me',mine());out('~yes',{id});startGame(id)},
  get local(){return LOCAL},           // the game runs from your own computer: a link to it does not work for anybody else
  get address(){const u=new URL(location.href);u.hash='room='+this.code;return u.href},
  async make(){const my=busy();this.state='making';this.host=true;for(let k=0;;k++){const code=newCode(),l=link=FAKE?fakeLink():realLink();let t;
      try{await Promise.race([l.host(code,p=>this.friend(p,l)),new Promise((_,no)=>t=patience(()=>no(err('offline'))))]);if(my!==job){l.end();return''}this.code=code;this.state='waiting';return code}
      catch(e){l.end();if(my!==job)return'';if(e.type==='unavailable-id'&&k<4)continue;wipe();throw e.why?e:err('offline')}finally{clearInterval(t)}}},
  // somebody knocks at our room
  friend(p,l){if(link!==l)return;p.got=m=>{const o=take(m);if(o?.t!=='~hi'){p.shut();return}if(this.open||link!==l){p.send(JSON.stringify({t:'~full'}));p.shut();return}p.send(JSON.stringify({t:'~hi',d:mine()}));if(num(o.d?.v,0,1e6,-1)!==PROTO){p.shut();emit('version',{});return}opened(p,o.d)}},
  async join(raw){const code=cleanCode(raw);if(code.length!==5)throw err('wrong');const my=busy();this.state='joining';this.host=false;const l=link=FAKE?fakeLink():realLink();let t;
    try{await Promise.race([(async()=>{const p=await l.join(code);if(my!==job)return p.shut();await new Promise((ok,no)=>{p.gone=()=>no(err('timeout'));p.got=m=>{if(my!==job)return p.shut();const o=take(m);if(o?.t==='~full'){p.gone=()=>{};no(err('full'))}else if(o?.t==='~hi'){if(num(o.d?.v,0,1e6,-1)!==PROTO){p.gone=()=>{};return no(err('version'))}this.code=code;opened(p,o.d);ok()}};p.send(JSON.stringify({t:'~hi',d:mine()}))})})(),new Promise((_,no)=>t=patience(()=>no(err('timeout'))))])}
    catch(e){l.end();if(my!==job)return;/* cancelled: no late error on the next screen */wipe();throw e.why?e:err('offline')}finally{clearInterval(t)}},
  leave(){job++;if(this.open){pipe.send(JSON.stringify({t:'~bye'}));stopGame();const name=this.peerName;pipe.shut();wipe();emit('close',{why:'me',name})}else wipe()}};
bucket=400;addEventListener('pagehide',()=>{if(room.open)pipe.send('{"t":"~bye"}')});
