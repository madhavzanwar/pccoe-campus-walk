// The living sound of the campus. One place for everything you hear.
// Recordings: sounds/sounds.mp3 (all CC0, see sounds/CREDITS.md). The rest is worked out in code once and kept in small buffers.
// game.js calls update(dt) every frame. Sports send their short beeps through beep(); the ones we know become real sounds, all others stay beeps.
import {LIST} from './sounds/list.js';
import {store} from './ui/store.js';
import {CAN,GATES} from './campus.js';
const {sin,cos,exp,PI,hypot,min,max,abs,round,floor}=Math,R=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a),clamp=(x,a,b)=>x<a?a:x>b?b:x,MAX=24;
// ---------------------------------------------------------------- sounds worked out in code: fn(sample rate) gives a Float32Array
const buf=(s,sr,f)=>{const a=new Float32Array(s*sr|0);for(let i=0;i<a.length;i++)a[i]=f(i/sr,i);return a};
// one filter: k = low, high or band
const filt=(a,sr,k,f,q=.7)=>{const w=2*PI*f/sr,s=sin(w)/(2*q),c=cos(w),A=1+s,b0=(k==='low'?(1-c)/2:k==='high'?(1+c)/2:s)/A,b1=(k==='low'?1-c:k==='high'?-1-c:0)/A,b2=(k==='band'?-s:b0*A)/A,a1=-2*c/A,a2=(1-s)/A;let x1=0,x2=0,y1=0,y2=0;for(let i=0;i<a.length;i++){const x=a[i],y=b0*x+b1*x1+b2*x2-a1*y1-a2*y2;x2=x1;x1=x;y2=y1;y1=y;a[i]=y}return a};
const noise=(s,sr)=>buf(s,sr,()=>R(-1,1)),mix=(...l)=>{const a=new Float32Array(max(...l.map(q=>q[0].length)));for(const[b,g]of l)for(let i=0;i<b.length;i++)a[i]+=b[i]*g;return a};
const peak=(a,p=.85)=>{let m=1e-9;for(const v of a)m=max(m,abs(v));for(let i=0;i<a.length;i++)a[i]*=p/m;return a},level=(a,r=.1)=>{let s=0;for(const v of a)s+=v*v;const k=r/Math.sqrt(s/a.length+1e-12);for(let i=0;i<a.length;i++)a[i]=clamp(a[i]*k,-.95,.95);return a};
const ends=(a,sr,i=.0006,o=.006)=>{const n=max(1,i*sr|0),m=max(1,o*sr|0);for(let k=0;k<n;k++)a[k]*=k/n;for(let k=0;k<m&&k<a.length;k++)a[a.length-1-k]*=k/m;return a};
// the end melts into the start, so a loop has no join
const loopy=(a,sr,x=.8)=>{const n=x*sr|0,L=a.length-n,b=a.slice(0,L);for(let i=0;i<n;i++){const u=i/n*PI/2;b[i]=a[i]*sin(u)+a[L+i]*cos(u)}return b};
// a struck thing: [frequency, strength, seconds to fade]
const struck=(s,sr,m)=>buf(s,sr,t=>{let v=0;for(const[f,a,d]of m)v+=a*sin(2*PI*f*t)*exp(-t/d);return v*min(1,(s-t)/s*6)});
const tick=(s,sr,k,f,q,d)=>{const a=filt(noise(s,sr),sr,k,f,q);for(let i=0;i<a.length;i++)a[i]*=exp(-i/sr/d)*min(1,(1-i/a.length)*6);return a};
const hits=(n,f)=>sr=>Array.from({length:n},(_,i)=>ends(peak(f(sr,1+(i/(n-1||1)-.5)*.14,i)),sr));
// slow random wander between 0 and 1, joined at the ends
const wander=n=>{const p=Array.from({length:n},()=>R());return u=>{const x=(u%1)*n,i=floor(x),k=x-i,s=k*k*(3-2*k);return p[i%n]*(1-s)+p[(i+1)%n]*s}};
// voice: buzz of the throat through three mouth shapes
const speak=(sr,P,f0,air=.35)=>{let T=0;for(const p of P)T+=p.d;const n=T*sr|0,o=new Float32Array(n),y=[[0,0],[0,0],[0,0]];let ph=0,i=0;const cur=[...P[0].f];for(const p of P){const m=p.d*sr|0;for(let k=0;k<m&&i<n;k++,i++){const u=k/m,e=p.a*min(1,u*7)*min(1,(1-u)*5);ph+=f0*(1+.05*sin(i/sr*7)-.1*u*(p.a>.5))/sr;ph%=1;const g=(ph<.6?sin(ph/.6*PI)**2:0)-.3,s=(g*(1-air)+R(-1,1)*air)*e;for(let q=0;q<3;q++){cur[q]+=(p.f[q]-cur[q])*.0016;const bw=[80,110,160][q],r=exp(-PI*bw/sr),v=s*(1-r)*[1,.6,.3][q]+2*r*cos(2*PI*cur[q]/sr)*y[q][0]-r*r*y[q][1];y[q][1]=y[q][0];y[q][0]=v;o[i]+=v}}}return o};
const LOOPS={
 wind:sr=>{const a=noise(9,sr),g=wander(7);filt(a,sr,'low',420,.5);filt(a,sr,'high',90,.6);for(let i=0;i<a.length;i++)a[i]*=.45+.55*g(i/a.length);return level(loopy(a,sr))},
 leaves:sr=>{const a=noise(8,sr),g=wander(9),h=wander(90);filt(a,sr,'band',3300,.45);filt(a,sr,'low',6500,.6);for(let i=0;i<a.length;i++){const u=i/a.length;a[i]*=.12+g(u)**2*(.5+.7*h(u))}return level(loopy(a,sr),.07)},
 // small petrol engine: one push of the piston about 27 times a second, no two the same
 engine:sr=>{const n=54,s=2,a=new Float32Array(s*sr|0),P=Array.from({length:n},()=>R(.8,1.15));for(let i=0;i<a.length;i++){const t=i/a.length*n,k=floor(t),u=t-k;a[i]=P[k]*(exp(-u*7)*sin(u*2*PI*3.2)+.5*exp(-u*4)*sin(u*2*PI*7)+.25*exp(-u*12)*R(-1,1))}const b=new Float32Array(a.length*2);b.set(a);b.set(a,a.length);filt(b,sr,'low',1500,.6);filt(b,sr,'high',55,.7);return level(b.slice(a.length))},
 drone:sr=>{const F=[176,181,188.5,193],s=2,a=buf(s,sr,t=>{let v=0;for(const f of F)for(let h=1;h<8;h++)v+=sin(2*PI*f*h*t+h*f)/h**1.15*(h%2?1:.7);return v}),b=filt(noise(2.4,sr),sr,'band',1700,.6);return level(mix([a,.12],[loopy(b,sr,.4),.5]))},
 // cold cupboard, fans and lights: mains hum and a little air
 hum:sr=>level(mix([buf(3,sr,t=>sin(2*PI*50*t)+.8*sin(2*PI*100*t+1)+.35*sin(2*PI*200*t+2)+.14*sin(2*PI*300*t)),.2],[loopy(filt(noise(3.5,sr),sr,'band',380,.5),sr,.5),.35])),
 air:sr=>level(loopy(filt(filt(noise(6.8,sr),sr,'low',700,.5),sr,'high',70,.6),sr)),
 belt:sr=>level(mix([loopy(filt(noise(2.9,sr),sr,'band',520,.7),sr,.5),.8],[buf(2.4,sr,t=>sin(2*PI*120*t)*(1+.4*sin(2*PI*2.5*t))+.4*sin(2*PI*240*t)),.1])),
 chant:sr=>{const a=[720,1150,2450],i=[300,2200,2950],k=[400,1600,2500],w=()=>{const q=R(.85,1.15);return[{d:.035*q,f:k,a:.12},{d:.1*q,f:a,a:1},{d:.035*q,f:[350,900,2300],a:.15},{d:.095*q,f:a,a:.85},{d:.03*q,f:[350,1700,2600],a:.15},{d:.11*q,f:i,a:.7},{d:R(.02,.07),f:k,a:.001}]};return level(loopy(filt(speak(sr,Array.from({length:11},w).flat(),132,.45),sr,'low',2600,.6),sr,.12))}
};
const ONCE={
 squeak:hits(5,(sr,k,i)=>{const d=.06+.022*i,f0=R(1500,2300)*k,up=i%2?1.25:.82,j=wander(9);let p=0;return filt(buf(d,sr,t=>{const u=t/d;p+=f0*(1+(up-1)*u)*(1+.06*j(u))/sr;return(sin(2*PI*p)+.5*sin(4*PI*p)+.28*sin(6*PI*p)+R(-.25,.25))*sin(PI*min(1,u*1.15))**.6}),sr,'high',900)}),
 bat:hits(3,(sr,k)=>mix([struck(.16,sr,[[430*k,1,.018],[910*k,.8,.012],[1730*k,.55,.007],[2900*k,.3,.004]]),1],[tick(.05,sr,'band',2600,.6,.004),1.6],[tick(.16,sr,'low',500,.7,.03),.5])),
 stump:hits(3,(sr,k)=>mix([struck(.3,sr,[[760*k,1,.035],[1320*k,.7,.024],[2250*k,.4,.013]]),.8],[tick(.05,sr,'band',3000,.6,.004),1.2],[buf(.3,sr,t=>t<.07?0:sin(2*PI*1050*k*t)*exp(-(t-.07)/.022)*min(1,(t-.07)/.001)),.45])),
 volley:hits(3,(sr,k)=>mix([buf(.17,sr,t=>sin(2*PI*(150*k*t+3*(1-exp(-t/.02))))*exp(-t/.035)),1],[tick(.05,sr,'band',1100*k,.7,.008),1.5],[struck(.1,sr,[[410*k,.5,.02]]),.6])),
 slap:hits(3,(sr,k)=>mix([tick(.08,sr,'band',900*k,.6,.011),1],[buf(.08,sr,t=>sin(2*PI*190*k*t)*exp(-t/.016)),.45])),
 post:hits(2,(sr,k)=>mix([struck(1,sr,[[612*k,1,.24],[1497*k,.6,.15],[2710*k,.35,.08],[4180*k,.18,.04]]),.6],[tick(.06,sr,'low',400,.7,.02),1.4])),
 ttbat:hits(4,(sr,k)=>mix([struck(.07,sr,[[1080*k,1,.007],[1920*k,.45,.005],[480*k,.5,.01]]),1],[tick(.03,sr,'band',2400,.5,.003),.8])),
 tttable:hits(4,(sr,k)=>mix([struck(.08,sr,[[1560*k,1,.008],[820*k,.6,.012],[3300*k,.3,.004]]),1],[tick(.02,sr,'band',4000,.5,.0018),.6])),
 ttfloor:hits(3,(sr,k)=>struck(.08,sr,[[930*k,1,.009],[2100*k,.4,.005]])),
 net:hits(2,(sr,k)=>tick(.14,sr,'band',520*k,.8,.03)),
 disc:hits(4,(sr,k)=>mix([struck(.06,sr,[[1350*k,1,.006],[2650*k,.6,.004],[620*k,.5,.01]]),1],[tick(.02,sr,'high',2500,.7,.002),.7])),
 // whistle with the small ball inside
 whistle:hits(2,(sr,k,i)=>{const d=i?.62:.38;let p=0,q=0;return filt(mix([buf(d,sr,t=>{const w=.5+.5*sin(2*PI*31*t);p+=(2630+110*w)/sr;q+=(2980+60*w)/sr;return(sin(2*PI*p)+.45*sin(2*PI*q))*(.55+.45*w)*min(1,t/.02)*min(1,(d-t)/.05)}),1],[filt(noise(d,sr),sr,'band',2800,1.5),.12]),sr,'low',5200)}),
 horn:hits(4,(sr,k,i)=>{const f=[415,370,470,520][i],g=f*[1.25,1.2,1.26,1.19][i],P=[[0,.28],[0,.13,.2,.34],[0,.42],[0,.1,.16,.26]][i],d=P[P.length-1];const a=buf(d+.03,sr,t=>{let e=0;for(let j=0;j<P.length;j+=2)if(t>P[j]&&t<P[j+1])e=min(1,(t-P[j])/.012,(P[j+1]-t)/.02);let v=0;for(let h=1;h<9;h++)v+=(sin(2*PI*f*h*t)+sin(2*PI*g*h*t+1))/h**.8*(h>2&&h<6?1.3:.7);return v*e});return filt(a,sr,'low',3200,.8)}),
 splash:hits(3,(sr,k)=>{const a=tick(.16,sr,'band',2300*k,.5,.04);return mix([a,1],[tick(.12,sr,'high',4500,.7,.02),.4])}),
 // the electric bell of a college corridor: a small hammer, about 13 blows a second
 bell:sr=>{const a=new Float32Array(4.2*sr|0),one=struck(1.2,sr,[[1180,1,.34],[2390,.7,.2],[3270,.5,.12],[4610,.3,.07],[590,.25,.4]]);for(let t=0;t<2.9;t+=R(.071,.079)){const o=t*sr|0,g=R(.75,1)*min(1,.5+t*3);for(let i=0;i<one.length&&o+i<a.length;i++)a[o+i]+=one[i]*g}return[ends(peak(a),sr,.001,.4)]}
};
const room=(sr,s,lp)=>{const L=[0,1].map(()=>{const a=filt(noise(s,sr),sr,'low',lp,.6);for(let i=0;i<a.length;i++){const t=i/sr;a[i]*=t<.008?0:exp(-t*6.9/s)*min(1,(t-.008)/.004)}let e=0;for(const v of a)e+=v*v;const k=1/Math.sqrt(e);for(let i=0;i<a.length;i++)a[i]*=k;return a});return L};
// ---------------------------------------------------------------- the player of sounds. ac can also be an OfflineAudioContext, for tests
export function campusSound({traffic=[]}={}){
 let ac=null,N=null,on=false,vol=-1,voices=0,G=null,test=null,acc=0,raw=null,job=0;const MORE={},bank={},loops={},last={},T={},tm={},L={x:0,y:0,h:1.7,rx:1,ry:0},O={x:0,y:0};
 // the browser holds the sound back (a phone call, no tap yet): what starts now would all be heard at once later
 const still=()=>!test&&ac.state!=='running';
 const V=()=>clamp(store.volume??.6,0,1),loud=()=>.8*(V()/.6)**1.5;
 const node=(k,o={},...to)=>{const n=ac['create'+k]();for(const q in o)n[q]?.setValueAtTime?n[q].value=o[q]:n[q]=o[q];for(const t of to)n.connect(t);return n};
 function build(c){ac=c;const lim=node('DynamicsCompressor',{threshold:-14,knee:6,ratio:20,attack:.002,release:.18}),safe=node('WaveShaper',{oversample:'none'}),end=node('Gain',{gain:.62});
  // the limiter lifts quiet sound a little by itself; `end` takes that back. The last curve can never pass -3.6 dB
  const q=new Float32Array(2049);for(let i=0;i<q.length;i++){const x=i/1024-1,a=abs(x);q[i]=Math.sign(x)*(a<.5?a:.5+.16*Math.tanh((a-.5)/.16))}safe.curve=q;end.connect(safe).connect(ac.destination);lim.connect(end);
  const master=node('Gain',{gain:0},lim),ins=node('Gain',{gain:1},master),outF=node('BiquadFilter',{type:'lowpass',frequency:18000,Q:.4},master),out=node('Gain',{gain:1},outF),ui=node('Gain',{gain:.6},master),wetS=node('Gain',{gain:0}),wetH=node('Gain',{gain:0});ins.connect(wetS);ins.connect(wetH);
  for(const[w,s,f]of[[wetS,.45,3800],[wetH,1.3,3000]]){const l=room(ac.sampleRate,s,f),b=ac.createBuffer(2,l[0].length,ac.sampleRate);l.forEach((a,i)=>b.copyToChannel(a,i));const v=ac.createConvolver();v.normalize=false;v.buffer=b;w.connect(v).connect(master)}
  N={master,ins,out,outF,ui,wetS,wetH};vol=-1}
 const put=(k,a,sr)=>{const b=ac.createBuffer(1,a.length,sr);b.copyToChannel(a,0);(bank[k]||=[]).push(b)};
 // recordings are cut out of the one file; code sounds are made one at a time, between frames
 async function fill(wait=true){const sr=ac.sampleRate,j=++job,rest=()=>wait?new Promise(r=>setTimeout(r,30)):0,mine=()=>j===job&&ac;
  const rec=(async()=>{raw||=fetch(new URL('sounds/sounds.mp3',import.meta.url)).then(r=>{if(!r.ok)throw Error('sounds '+r.status);return r.arrayBuffer()});const d=await ac.decodeAudioData((await raw).slice(0));if(!mine())return;const a=d.getChannelData(0);for(const k in LIST){const long=/crowd|rain|crickets|traffic/.test(k),l=[];for(const[s,n]of LIST[k]){let b=a.slice(max(0,(s-.002)*d.sampleRate),(s+n+(long?0:.004))*d.sampleRate);b=long?level(loopy(b.slice(.05*d.sampleRate),d.sampleRate,1.2)):ends(b,d.sampleRate,.0015,.008);l.push(b)}for(const b of l)put(k,b,d.sampleRate);await rest()}})().catch(e=>{raw=null;console.warn('Recorded sounds did not load, using the ones made in code.',e.message)});
  for(const k in LOOPS){if(!mine())return;put(k,LOOPS[k](sr),sr);await rest()}for(const k in ONCE){if(!mine())return;for(const a of ONCE[k](sr))put(k,a,sr);await rest()}for(const k in MORE){if(!mine())return;own(k);await rest()}await rec}
 const own=k=>{for(const a of [MORE[k](ac.sampleRate)].flat())put(k,a,ac.sampleRate)};
 // ---- where a sound is, seen from the listener
 const rel=(x,y,P)=>{const dx=x-P.x,dy=y-P.y,d=hypot(dx,dy,P===O?0:L.h-1.2),k=d>.3?(dx*L.rx+dy*L.ry)/d:0;return[d,clamp(k*min(1,d/2),-1,1)*.75]};
 const fall=(d,ref)=>ref/(ref+max(0,d-ref)*1.15)*(d>ref*22?max(0,1-(d-ref*22)/(ref*10)):1),dull=d=>clamp(19000*exp(-d/55),700,19000);
 // one short sound. o: g strength, x y place on the map, ref metres where it is full, d if the distance is already in g
 function play(k,o={}){const l=bank[k];if(!on&&!test||!ac||still()||!l?.length||voices>=MAX-(o.g>.3?0:4))return null;let i=R(l.length)|0;if(l.length>1&&i===last[k])i=(i+1+R(l.length-1)|0)%l.length;last[k]=i;
  let g=(o.g??1)*R(.84,1.12),d=o.d??0,pan=o.pan||0;if(o.x!==undefined){const[D,p]=rel(o.x,o.y,o.out?O:L);pan=p;if(o.d===undefined){d=D;g*=fall(D,o.ref||4)}}if(!(g>.0025))return null;
  const s=node('BufferSource',{buffer:l[i]}),v=node('Gain',{gain:g}),p=node('StereoPanner',{pan});s.playbackRate.value=clamp((o.rate||1)*R(1-(o.j??.06),1+(o.j??.06)),.25,4);const lp=min(o.lp||2e4,dull(d));if(lp<15000)s.connect(node('BiquadFilter',{type:'lowpass',frequency:lp,Q:.5},v));else s.connect(v);v.connect(p).connect(N[o.bus||(G?.room?'ins':'out')]);voices++;s.onended=()=>{voices--;p.disconnect()};s.start(ac.currentTime+max(0,o.t||0));if(o.len){const e=ac.currentTime+(o.t||0)+o.len;v.gain.setValueAtTime(g,e-.6*o.len);v.gain.linearRampToValueAtTime(0,e);s.stop(e+.02)}return s}
 // long sounds: say each time how loud they should be; the ones nobody asks for fade out and stop
 function want(id,k,g,o={}){let q=loops[id];if(!q){if(g<.002||!bank[k]?.length||voices>=MAX)return;const s=node('BufferSource',{buffer:bank[k][0],loop:true}),f=node('BiquadFilter',{type:'lowpass',frequency:o.lp||19000,Q:.4}),v=node('Gain',{gain:0}),p=node('StereoPanner',{pan:o.pan||0});s.connect(f).connect(v).connect(p).connect(N[o.bus||'out']);s.playbackRate.value=o.rate||1;s.start(ac.currentTime,R(s.buffer.duration));voices++;s.onended=()=>{voices--;p.disconnect()};q=loops[id]={s,f,v,p,w:R(9),off:0}}
  const t=ac.currentTime,c=o.tc||.35,set=(p,v,e)=>{if(p.was===undefined||abs(v-p.was)>e){p.was=v;p.setTargetAtTime(v,t,c)}};q.seen=true;set(q.v.gain,g,g*.02+.0002);set(q.p.pan,o.pan||0,.01);set(q.f.frequency,o.lp||19000,40);set(q.s.playbackRate,(o.rate||1)*(o.steady?1:1+.025*sin(t*.23+q.w)),.004)}
 const sweep=dt=>{for(const id in loops){const q=loops[id];if(!q.seen)want(id,'',0,{tc:.25,rate:q.s.playbackRate.was,lp:q.f.frequency.was,pan:q.p.pan.was});q.seen=false;q.off=q.v.gain.was<.002?q.off+dt:0;if(q.off>2){q.s.stop();delete loops[id]}}};
 // at about every `mean` seconds, never like a clock
 const now=(id,mean,dt)=>{const t=tm[id]??=R(.3,1)*mean;if((tm[id]=t-dt)>0)return false;tm[id]=mean*clamp(-Math.log(R(.02,1)),.25,2.6);return true};
 const mod=f=>{try{return G.mods.find(f)}catch{}},safe=f=>{try{f()}catch(e){if(!T.warned){T.warned=1;console.warn('sound',e.message)}}};
 // ---------------------------------------------------------------- beeps of the sports turned into real sounds
 // key: wave, first frequency, last frequency. v is the loudness the sport asked for, already smaller when far away
 const F=[// wave, from, to, last, name, times louder ('' = part of a sound we already play)
  ['gym','triangle',1110,1250,760,'ttbat',1.1],['gym','sine',390,450,250,''],['gym','sine',1550,1750,1180,'tttable',1.1],['gym','triangle',715,805,560,''],['gym','triangle',190,190,110,'net',1],['gym','sine',920,1040,700,'ttfloor',1],['gym','triangle',580,655,380,'disc',.9],['gym','square',280,320,170,'metal',1.4],
  ['out','sine',170,170,62,'punch',1.5],['out','triangle',420,420,120,''],['out','sine',140,140,70,'touch',1.7],['out','sine',120,120,65,'bounce',1.1],['out','sine',105,105,55,'wall',1.3],['out','sine',612,612,606,'post',2.2],['out','sine',1490,1490,1480,''],['out','sine',190,190,90,''],
  ['out','sine',190,190,95,'volley',3],['out','triangle',420,420,160,'bat',2.6],['out','square',1100,1100,500,''],['out','triangle',260,260,120,'tap',3.4],['out','triangle',900,900,300,'hand',3],['out','triangle',1500,1500,700,'stump',2.6],['out','triangle',980,980,500,''],['out','sine',2500,2720,0,'whistle',1.5],['out','sawtooth',330,630,-1,'cheer',3]];
 const map3=v=>[v.x,-v.z],ball=()=>{const m=mod(m=>m.m&&m.fr);return m?m.fr.to(m.m.b.x,m.m.b.y):null},D=(p)=>hypot(p[0]-L.x,p[1]-L.y),near=(l,d)=>l.filter(p=>p&&isFinite(p[0])).sort((a,b)=>abs(D(a)-d)-abs(D(b)-d))[0];
 function sport(f,t,d,v,ty,f2){const r=G?.room?.id;
  if(r==='sport'){if(ty==='square'&&d===.018)return true;if(ty==='sine'&&f===210&&f2===90){play('punch',{g:v*1.1,rate:1.25,lp:900,...T.rk});return true}
   if(ty!=='triangle'||abs(f2/f-.32)>.005)return false;const k={1500:1.5,1150:1,1200:1,950:.75}[f]||.45,dd=max(0,(.34*k/v-1)/.22),m=mod(m=>m.test?.G&&m.test.st),p=m&&near(m.test.st.filter(s=>s.on).map(s=>map3(s.p)),dd);T.rk={d:dd,...(p?{x:p[0],y:p[1]}:{})};play('racket',{g:v*2.1,rate:{1500:1.06,950:.94}[f]||(k<.5?.9:1),lp:k<.5?5000:0,...T.rk});if(R()<.3)play('squeak',{g:v*R(.12,.4)/k,t:R(.12,.6),...T.rk});return true}
  for(const q of F){if(q[1]!==ty||f<q[2]-.01||f>q[3]+.01||(q[0]==='gym')!==(r==='gym')||r&&r!=='gym')continue;const k=q[5];if(k==='whistle'?f2!==f||d!==.05:k==='cheer'?d!==.35:abs(f2-q[4])>.01)continue;if(!k)return true;let g=v*q[6],p,o={};
   if(r==='gym'){const m=mod(m=>m.test?.T1);if(m&&/^tt|net/.test(k)){const b=G.match&&m.test.play.rally?.ball;p=b&&g>.09?map3(b):map3((R()<.5?m.test.T1:m.test.T3).ball)}else if(m&&k==='disc'){const c=m.test.cq.a[0];p=[c.x,c.y]}else if(m){const c=m.test.gq.a[2];p=[c.x,c.y]}}
   else{const m=mod(m=>m.cr&&m.k),dd=Math.sqrt(max(0,(.16*({tap:.5,whistle:.5,cheer:.3,bat:1.3}[k]||1)/v-1)*60)),c=m?.cr,kb=m?.k?.raider&&[m.k.raider.x,m.k.raider.y];if(/punch|touch|bounce|wall|post/.test(k))p=ball();else if(k==='volley'){p=near([m&&map3(m.v.bp),kb],dd);if(p&&p===kb){play('punch',{g,x:p[0],y:p[1],d:D(p),rate:.75,lp:900});return true}}else if(k==='whistle'){if(t>0)return true;p=kb}else if(k==='cheer'){if((T.ch||0)>ac.currentTime-1.5)return true;T.ch=ac.currentTime;p=near([c&&map3(c.bp),kb],dd);if(p)cheer(p[0],p[1],.5);return true}else if(k==='tap'){p=near([c&&map3(c.bp),kb],dd);if(p&&p===kb){play('slap',{g,x:p[0],y:p[1],d:D(p)});return true}}else p=c&&map3(c.bp)}
   if(p)o={x:p[0],y:p[1],d:D(p)};const n={touch:['punch',{rate:1.35,lp:1400}],bounce:['punch',{rate:.8,lp:700}],wall:['punch',{rate:.7,lp:1200}],tap:['punch',{rate:1.7,lp:1800}]}[k]||[k,{}];play(n[0],{g,...o,...n[1]});return true}
  return false}
 // everybody shouts, some clap
 function cheer(x,y,g=1,ref=18){const o={x,y,ref};for(let i=0;i<2;i++)play('crowd',{...o,g:.48*g,rate:R(1.05,1.3),t:i*.18,len:R(1.9,2.9),j:.04});play('clapping',{...o,g:.26*g,t:.35,len:R(2.6,4),j:.05});for(let i=0;i<5;i++)play('hand',{...o,g:R(.1,.25)*g,t:R(.3,2.6),j:.12})}
 function claps(x,y,g){for(let i=0,t=.25;i<7;i++){play('hand',{x,y,ref:5,g:g*R(.6,1),t,j:.1});t+=R(.16,.3)}}
 function beep(f,t,d,v,ty='sine',f2=f){if(!on||!ac||still())return;let done=false;safe(()=>{done=sport(f,t,d,v,ty,f2)});if(done||voices>=MAX)return;
  const o=ac.createOscillator(),g=ac.createGain(),T=ac.currentTime+t;o.type=ty;o.frequency.setValueAtTime(f,T);o.frequency.exponentialRampToValueAtTime(f2,T+d);g.gain.setValueAtTime(0,T);g.gain.linearRampToValueAtTime(v,T+.01);g.gain.exponentialRampToValueAtTime(.0001,T+d);o.connect(g).connect(N.ui);voices++;o.onended=()=>{voices--;g.disconnect()};o.start(T);o.stop(T+d+.02)}
 // ---------------------------------------------------------------- the world
 const seg=(q)=>{let m=1e9;for(let i=1;i<q.length;i++){const a=q[i-1],b=q[i],x=b[0]-a[0],y=b[1]-a[1],u=clamp(((L.x-a[0])*x+(L.y-a[1])*y)/(x*x+y*y||1),0,1);m=min(m,hypot(L.x-a[0]-x*u,L.y-a[1]-y*u))}return m};
 const deck=()=>{const c=G.ctx,b=c.LIST.find(b=>b.base);return b&&c.inside(G.me.x,G.me.y,b.p)||c.roofs.some(f=>f(G.me.x,G.me.y))};
 function floorAt(){const c=G.ctx,r=G.room,x=G.me.x,y=G.me.y;if(r)return r.id==='sport'||r.id==='gym'&&x<r.c[0]?'soft':'tiles';if(T.deck)return'tiles';if(c.inside(x,y,c.FIELD))return'grass';if(c.inside(x,y,c.RED))return'soil';const w={main:3.4,two:2.7,sports:2.7,one:2.2};for(const k in c.ROAD)if(seg(c.ROAD[k])<(w[k]||2.5))return'road';return c.inside(x,y,c.BOUND)?'road':'grass'}
 const FEET={road:[.3,1],grass:[.42,.95],soil:[.3,.8],soft:[.26,.9],tiles:[.22,1]};
 function feet(){const m=G.me,x=m.x,y=m.y,d=T.fx===undefined?0:hypot(x-T.fx,y-T.fy);T.fx=x;T.fy=y;if(m.mode!=='walk'||G.match||T.tour||d>3||!T.play){T.walk=0;return}const v=T.v=(T.v||0)*.8+(d/max(.008,T.dt))*.2;if(d<.002){T.walk=min(T.walk||0,.5);return}T.walk=(T.walk||0)+d/(.55+.19*v);if(T.walk<1)return;T.walk%=1;const k=floorAt(),[g,r]=FEET[k],f=clamp(v/5,.45,1.25),L1=T.foot=-(T.foot||1);play(k,{g:g*f,rate:r*(.94+.03*v),pan:.12*L1,j:.08,lp:k==='soil'?5200:9000});if(k==='tiles'||k==='road'&&v>5)play('soft',{g:.1*f,rate:.8,pan:.12*L1});if(T.rain&&!G.room&&!T.deck)play('splash',{g:.1*f,pan:.12*L1,j:.12})}
 function world(dt){const c=G.ctx,m=G.me,r=G.room,time=c.time(),fly=m.mode==='fly'&&T.play&&!r&&!G.match,high=clamp((L.h-6)/50,0,1),t=ac.currentTime;T.rain=time===3;T.deck=!r&&!fly&&T.play&&deck();
  // going through a door
  if(T.room!==r){if(T.seen){const o={bus:'ins',g:.24};play('open',o);play('close',{...o,g:.2,t:R(.55,.75)})}T.room=r;T.seen=true;const h=r?.id==='sport'?.42:0,s=r?r.id==='gym'?.3:r.id==='lib'?.12:.2:0;N.wetH.gain.setTargetAtTime(h,t,.2);N.wetS.gain.setTargetAtTime(s,t,.2);N.out.gain.setTargetAtTime(r?.26:1,t,.22);N.outF.frequency.setTargetAtTime(r?620:18000,t,.22)}
  // wind, leaves, rain
  T.gust=.55+.45*sin(t*.11)*sin(t*.047+1);const w=[1,.85,.6,1.5][time]*T.gust;want('wind','wind',(.1+.28*high)*w+(m.mode==='ride'&&T.play?min(.3,abs(m.v)*.018):0),{rate:1+.3*high});want('leaves','leaves',.13*w*(1-high)*(T.deck?.5:1));
  if(T.rain){want('rain','rain',.36*(T.deck?.6:1)*(1-.3*high),{lp:T.deck?5200:15000});want('rain2','rain',.17*(1-high),{rate:.72,lp:3000,pan:.2})}
  // living things
  const far=()=>{const a=R(2*PI),d=R(9,48);return{x:O.x+cos(a)*d,y:O.y+sin(a)*d,ref:11,out:1,bus:'out'}},quiet=1-high*.8;
  if(time<2&&now('bird',time?6.5:2.7,dt))play('bird',{...far(),g:R(.1,.34)*quiet,j:.09});if(time<2&&now('crow',time?13:21,dt)){const o=far(),n=1+R(3.4)|0;for(let i=0;i<n;i++)play('crow',{...o,g:.1*quiet,rate:.86,t:i*R(.55,.8),j:.05})}
  if(time===1||time===2){const g=time===2?.17:.055;want('cr1','crickets',g*quiet,{rate:1.02,pan:-.45});want('cr2','crickets',g*.7*quiet,{rate:.86,pan:.5,lp:9000})}
  if(time===2&&now('dog',32,dt)){const o=far();for(let i=0,n=1+R(4)|0,q=0;i<n;i++){play('dog',{...o,g:.17*quiet,ref:7,rate:.9,t:q,lp:2400});q+=R(.3,.75)}}
  // the road outside: many far away, the nearest one by itself, a horn now and then
  let b=null,bd=1e9;for(const v of traffic){const p=v.m.position,d=hypot(p.x-O.x,-p.z-O.y);if(d<bd){bd=d;b=v}}const gate=min(...GATES.map(q=>hypot(q[1]-O.x,q[2]-O.y))),busy=[1,1.15,.5,.85][time];want('traffic','traffic',busy*(.035+.24*fall(min(gate,bd),16)+.05*high),{lp:clamp(5200*exp(-gate/70),650,5200)});
  if(b){const[d,p]=rel(b.m.position.x,-b.m.position.z,O);want('auto','engine',.4*fall(hypot(d,high*40),7),{rate:1.25+b.v*.045,pan:p,lp:dull(d*1.6)*.6,tc:.18});if(now('horn',time===2?48:19,dt)){const v=traffic[R(traffic.length)|0].m.position;play('horn',{x:v.x,y:-v.z,out:1,bus:'out',ref:15,g:.2,lp:2600,j:.03})}}
  // yours
  if(m.mode==='ride'&&T.play&&!T.tour&&!G.match){const s=abs(m.v);want('mine','engine',.15+min(.17,s*.014),{bus:'out',rate:.85+s*.145,lp:1300+s*260,tc:.12,steady:1})}
  if(fly&&!T.tour)want('drone','drone',.1+min(.05,(m.v||0)*.002),{rate:1+min(.22,(m.v||0)*.006)+(G.key.Space?.08:0)-(G.key.KeyC?.06:0),tc:.25,lp:5200,steady:1});
  // rooms
  if(r){want('air','air',r.id==='sport'?.06:.05,{bus:'ins'});if(/^(cs|it|clab|bat|admin|sem|lrdc)$/.test(r.id))want('hum','hum',.05,{bus:'ins',rate:1.5,lp:900});if(r.id==='mess'||r.id==='gcan'){want('people','crowd',.13,{bus:'ins',rate:.9,lp:3000});want('people2','crowd',.08,{bus:'ins',rate:1.08,pan:.4,lp:2200});if(now('mess',2.4,dt))play('plates',{x:r.c[0]+R(-12,12),y:r.c[1]+R(-7,7),g:R(.08,.22)})}}
  else canteen(dt,time,high);
  if(r?.id==='gym')safe(()=>gym(dt));if(!r)safe(()=>grounds(dt));
  // the bell for the next class, every ten minutes in the day
  if(T.play&&time!==2&&(T.bell=(T.bell??420)-dt)<0){T.bell=600;ring(.3)}}
 function canteen(dt,time,high){const q=mod(m=>m.test?.WK&&m.test.toMap),C=q?.c||CAN,[d,p]=rel(C[0],C[1],L);if(d>85)return;const near=clamp(1-(d-14)/60,0,1)**2*(1-high),M=q?q.test.toMap:(x,y)=>[CAN[0],CAN[1]],n=[1,1,.45,1.1][time],lp=clamp(9000*exp(-max(0,d-14)/22),700,8000);want('people','crowd',.2*n*near,{rate:.92,lp,pan:p*.6});want('people2','crowd',.13*n*near,{rate:1.09,lp:lp*.7,pan:-p*.3+.25});
  const at=(x,z,k,o)=>{const[X,Y]=M(x,z);play(k,{x:X,y:Y,ref:4,...o})};if(now('plates',1.9/n,dt))at(R(8,44),R(8,20),'plates',{g:R(.1,.3),j:.1});if(now('steam',17,dt))at(7.2,5.6,'steam',{g:.12,rate:R(.45,.8),lp:7000});
  const f=M(9.25,18.4),[fd,fp]=rel(f[0],f[1],L);want('fridge','hum',.2*fall(fd,2),{pan:fp,lp:1200,steady:1})}
 function gym(dt){const g=mod(m=>m.test?.gq)?.test.gq.a;if(!g)return;const[d,p]=rel(g[0].x,g[0].y,L);want('belt','belt',.17*fall(d,2.5),{bus:'ins',pan:p,steady:1,rate:1});T.tr=(T.tr??0)-dt;if(T.tr<0){T.tr=max(.05,T.tr+R(.345,.385));play('soft',{x:g[0].x,y:g[0].y,ref:3,g:.34,rate:.72,lp:1500})}if(now('clink',6,dt)){const a=g[[4,5][R(2)|0]];play(R()<.6?'metal':'weight',{x:a.x,y:a.y,ref:3,g:R(.08,.22),rate:.85})}}
 function grounds(dt){const g=mod(m=>m.cr&&m.k),k=g?.k,f=mod(m=>m.m&&m.fr);if(k?.raider&&k.phase==='raid'){const[d,p]=rel(k.raider.x,k.raider.y,L);if(d<60)want('chant','chant',.3*fall(d,4),{pan:p,lp:dull(d*1.5),tc:.2})}if(f){const c=f.fr.c,[d,p]=rel(c[0],c[1],L);if(d<70)want('fans','crowd',.045*fall(d,12),{pan:p,lp:1800,rate:.96});if(d<70&&f.m.t>1&&(T.shout=(T.shout??3)-dt)<0){T.shout=R(4,13);const b=ball();if(b)play('crowd',{x:b[0],y:b[1],ref:8,g:R(.05,.14),rate:R(.95,1.35),len:R(.35,.8)})}}}
 addEventListener('campus',e=>{if(!on||!G)return;const k=e.detail?.type||e.detail;safe(()=>{if(k==='football-goal'){const f=mod(m=>m.m&&m.fr),c=ball()||f.fr.c;play('whistle',{x:c[0],y:c[1],ref:12,g:.24,t:.35});cheer(c[0],c[1],1)}else if(k==='badminton-point')claps(L.x+2,L.y+6,.16);else if(k==='coffee'){play('steam',{g:.2,rate:.6,pan:.2});play('plates',{g:.2,t:1.1,pan:.1})}else if(k==='food')play('plates',{g:.25})})});
 // the bell hangs on the academic building
 function ring(g=.5){play('bell',{g,j:.01,bus:'out',x:66,y:-10,ref:45,out:1})}
 function update(dt,force){if(!test)G=window.__g;if(!on||!ac||!N||!G?.cam||still())return;const v=V();if(v!==vol){vol=v;N.master.gain.setTargetAtTime(v?loud():0,ac.currentTime,.05)}
  const e=G.cam.matrixWorld.elements,q=G.cam.position,l=hypot(e[0],e[2])||1;L.x=q.x;L.y=-q.z;L.h=q.y;L.rx=e[0]/l;L.ry=-e[2]/l;const r=G.room;O.x=r?r.out[0]:L.x;O.y=r?r.out[1]:L.y;T.dt=dt;
  safe(feet);if((acc+=dt)<.05&&!force)return;const a=min(acc,.5);acc=0;const s=document.getElementById('start');T.play=!s||s.hidden;T.tour=document.getElementById('cap')?.hidden===false;safe(()=>world(a));sweep(a)}
 // ---------------------------------------------------------------- on and off
 let sleep=0;const live=()=>on&&!document.hidden,wake=()=>{clearTimeout(sleep);if(!ac||test)return;if(live()){ac.resume?.().catch?.(()=>{});vol=-1}else{N.master.gain.cancelScheduledValues(ac.currentTime);N.master.gain.setTargetAtTime(0,ac.currentTime,.03);sleep=setTimeout(()=>{if(!live())ac.suspend()},180)}};
 document.addEventListener('visibilitychange',wake);for(const k of['pointerup','keydown'])addEventListener(k,()=>{if(live()&&ac&&!test&&ac.state!=='running')ac.resume()},true);
 const toggle=()=>{on=!on;if(on&&!ac){try{build(new(window.AudioContext||window.webkitAudioContext)({latencyHint:'interactive'}))}catch(e){console.warn('sound',e.message);ac=null;return on=false}fill()}wake();return on};
 // For other files (ctx.sfx). add(name, rate=>Float32Array or a list of them, -0.9..0.9) once; then
 // play(name,{x,y,g,ref,out:1,bus:'out'}) for one short sound, or hold(id,name,{x,y,g,ref,rate}) every frame for a long one: it fades out when you stop calling.
 // x,y map metres, g loudness 0..1, ref metres where it is still full. Or make your own nodes: ac, and bus('out') to connect to
 const add=(k,f)=>{MORE[k]=f;if(ac&&!test)own(k)},hold=(id,k,o)=>{if(!on||!ac)return;const P=G?.room?O:L,[d,p]=rel(o.x,o.y,P);want('+'+id,k,(o.g??.3)*fall(d,o.ref||6),{pan:p,lp:dull(d),rate:o.rate,steady:o.steady,bus:o.bus||'out',tc:.15})};
 return{beep,ring,update,play,cheer,toggle,add,hold,get ac(){return ac},bus:k=>N?.[k||'out'],get on(){return on},
  // for tests: draw the sound of a scene without speakers. step(t) moves the world by 1/20 s
  async render(sec,step,sr=44100){const old={ac,N,on,b:{...bank},l:{...loops},v:voices};for(const o of[bank,loops,tm,T,last])for(const k in o)delete o[k];test=true;voices=0;on=true;G=window.__g;const c=new OfflineAudioContext(2,sec*sr,sr);build(c);await fill(false);let top=0,ms=0,n=0;const go=()=>{const t0=performance.now();update(.05,true);ms+=performance.now()-t0;n++;top=max(top,voices)};step?.(0);go();for(let t=.05;t<sec-.01;t+=.05)c.suspend(t).then(()=>{step?.(t);go();c.resume()});const o=await c.startRendering();for(const k of[bank,loops,tm,T])for(const q in k)delete k[q];job++;ac=old.ac;N=old.N;on=old.on;voices=old.v;Object.assign(bank,old.b);Object.assign(loops,old.l);test=null;vol=-1;return{l:o.getChannelData(0),r:o.getChannelData(1),top,ms:ms/n}},
  synth:sr=>({...Object.fromEntries(Object.entries(LOOPS).map(([k,f])=>['~'+k,[f(sr)]])),...Object.fromEntries(Object.entries(ONCE).map(([k,f])=>[k,f(sr)]))}),info:()=>({voices,loops:Object.keys(loops),bank:Object.keys(bank).length,state:ac?.state})}}
