// Carrom without pictures: board, sliding pieces, rules and the computer player. No Three.js and no page, so node can test it (tools/carrom_test.mjs).
// Sliding, collisions and pockets come from our own tt_carrom.js. The way the computer thinks (make many shots, play each one on a copy of the board,
// count what it brings, take the best) follows CARROM-X by Nikhil Chary Sriramoju (MIT, text in licenses/carromx-MIT.txt).
// Fixed time steps and only + - * / and square roots while pieces move: the same shot ends in the same places on every computer.
// Metres. u = right, v = away from side 0. Side 0 sits at v<0, side 1 at v>0. Piece 0 is the queen, odd pieces are white, even ones black.
export const A=.37,RP=.0159,RS=.0207,RK=.0235,PC=A-.021,BASE=.268,CIRC=.235,FREE=CIRC-RS-RP,DT=1/480,VMAX=3.7,VMIN=.45,FWD=.12;
export const POCK=[[PC,PC],[-PC,PC],[-PC,-PC],[PC,-PC]],WHITE=1,BLACK=0,QUEEN=2;
const SLOW=.95,MS=15,MP=5.5,r5=x=>Math.round(x*1e5)/1e5,len=(a,b)=>Math.sqrt(a*a+b*b),clamp=(x,a,b)=>x<a?a:x>b?b:x;
export class Board{
  constructor(first=0,turnBy=Math.random()*1.047){this.S={u:0,v:0,vu:0,vv:0,in:true,s:1};this.P=[];this.first=this.turn=first;this.n=0;this.pend=-1;this.queen=-1;this.debt=[0,0];this.fouls=[0,0];this.idle=0;this.over=null;this.got=[];this.foul=false;this.ev=null;
    const put=(i,u,v)=>this.P[i]={u:r5(u),v:r5(v),vu:0,vv:0,in:false,c:i?i%2:QUEEN};put(0,0,0);let w=1,b=2;
    for(let i=0;i<6;i++){const a=turnBy+i*Math.PI/3,d=RP*2.012;put(i%2?(b+=2)-2:(w+=2)-2,Math.cos(a)*d,Math.sin(a)*d)}
    for(let i=0;i<12;i++){const a=turnBy+i*Math.PI/6,d=RP*2.012*(i%2?1.7321:2);put(i%2?(b+=2)-2:(w+=2)-2,Math.cos(a)*d,Math.sin(a)*d)}}
  // white always breaks
  colour(side){return side===this.first?WHITE:BLACK}
  left(c){let n=0;for(const p of this.P)if(p.c===c&&!p.in)n++;return n}
  copy(){const b=Object.create(Board.prototype);Object.assign(b,this);b.S={...this.S};b.P=this.P.map(p=>({...p}));b.debt=[...this.debt];b.fouls=[...this.fouls];b.got=[...this.got];b.ev=null;return b}
  // ---------- striker
  // on the base line: right on an end circle or not touching it at all, and never on top of a piece
  clear(side,u){const v=side?BASE:-BASE;return this.P.every(p=>p.in||len(p.u-u,p.v-v)>RP+RS+.0003)}
  spot(side,u){const fix=x=>{const a=Math.abs(x);return r5(a>(FREE+CIRC)/2?Math.sign(x)*CIRC:clamp(x,-FREE,FREE))};u=fix(+u||0);if(this.clear(side,u))return u;for(let d=.002;d<.48;d+=.002)for(const s of[1,-1]){const q=fix(u+s*d);if(Math.abs(u+s*d)<=CIRC+.001&&this.clear(side,q))return q}return u}
  // makes any shot legal: place, forwards, speed
  legal({u,vu,vv}){const s=this.turn?-1:1;let f=(+vv||0)*s,a=+vu||0,l=len(a,f);if(f>=l*FWD-2e-5&&l>=VMIN-2e-5&&l<=VMAX+2e-5)return{u:this.spot(this.turn,u),vu:r5(vu),vv:r5(vv)};/* a legal shot stays exactly as it is */if(!(l>1e-6)){a=0;f=l=1}a/=l;f/=l;if(f<FWD){f=FWD;a=(a<0?-1:1)*Math.sqrt(1-f*f)}const p=clamp(l,VMIN,VMAX);return{u:this.spot(this.turn,u),vu:r5(a*p),vv:r5(f*p*s)}}
  shoot(q){q=this.legal(q);const S=this.S;S.in=false;S.u=q.u;S.v=this.turn?BASE:-BASE;S.vu=q.vu;S.vv=q.vv;this.got=[];this.foul=false;this.T=0;return q}
  // ---------- one fixed time step. true while something moves
  step(){const S=this.S,P=this.P,E=this.ev;let mv=false;this.T+=DT;
    for(let i=-1;i<19;i++){const p=i<0?S:P[i];if(p.in||!(p.vu||p.vv))continue;const v=len(p.vu,p.vv),q=v>SLOW*DT?(v-SLOW*DT)/v:0;p.vu*=q;p.vv*=q;p.u+=p.vu*DT;p.v+=p.vv*DT}
    for(let i=-1;i<18;i++){const p=i<0?S:P[i];if(p.in)continue;const pm=p.vu||p.vv,r=(i<0?RS:RP)+RP,mp=i<0?MS:MP;for(let j=i+1;j<19;j++){const q=P[j];if(q.in||!(pm||q.vu||q.vv))continue;const du=q.u-p.u,dv=q.v-p.v;if(du>r||du<-r||dv>r||dv<-r)continue;const dd=du*du+dv*dv;if(dd>=r*r||dd===0)continue;
      const d=Math.sqrt(dd),nu=du/d,nv=dv/d,o=(r-d)/(mp+MP);p.u-=nu*o*MP;p.v-=nv*o*MP;q.u+=nu*o*mp;q.v+=nv*o*mp;const rv=(p.vu-q.vu)*nu+(p.vv-q.vv)*nv;if(rv<=0)continue;const J=1.88*rv/(1/mp+1/MP);p.vu-=J/mp*nu;p.vv-=J/mp*nv;q.vu+=J/MP*nu;q.vv+=J/MP*nv;if(E&&rv>.06)E.push(['hit',rv,p.u,p.v])}}
    for(let i=-1;i<19;i++){const p=i<0?S:P[i];if(p.in)continue;const r=i<0?RS:RP,m=A-r;let out=false;for(const w of POCK){const a=p.u-w[0],b=p.v-w[1];if(a*a+b*b<RK*RK*.8464){out=true;break}}
      if(out){if(E)E.push(['drop',len(p.vu,p.vv),p.u,p.v,i]);p.in=true;p.vu=p.vv=0;if(i<0)this.foul=true;else this.got.push(i);continue}
      if(p.u>m||p.u<-m){if(E&&Math.abs(p.vu)>.1)E.push(['wall',Math.abs(p.vu),p.u,p.v]);const s=p.u>0?1:-1;p.u=s*m;if(p.vu*s>0)p.vu*=-.72}
      if(p.v>m||p.v<-m){if(E&&Math.abs(p.vv)>.1)E.push(['wall',Math.abs(p.vv),p.u,p.v]);const s=p.v>0?1:-1;p.v=s*m;if(p.vv*s>0)p.vv*=-.72}
      if(p.vu||p.vv)mv=true}
    return mv&&this.T<9}
  // a piece comes back: the middle, or the nearest free place
  back(i){const p=this.P[i],ok=(u,v)=>this.P.every(o=>o===p||o.in||len(o.u-u,o.v-v)>RP*2+.0002);p.vu=p.vv=0;for(let d=0;d<.3;d+=RP*.4)for(let k=0;k<(d?20:1);k++){const u=r5(Math.cos(k*.31416)*d),v=r5(Math.sin(k*.31416)*d);if(ok(u,v)){p.u=u;p.v=v;p.in=false;return}}p.u=p.v=0;p.in=false}
  // ---------- everything lies still: the rules
  finish(){const s=this.turn,me=this.colour(s),P=this.P,G=this.got,own=G.filter(i=>P[i].c===me).length,opp=G.filter(i=>P[i].c===1-me).length,q=G.includes(0),R={side:s,own,opp,foul:this.foul,queen:'',back:0,again:false,last:false};
    for(const p of P){p.vu=p.vv=0;p.u=r5(p.u);p.v=r5(p.v)}this.S.in=true;this.S.vu=this.S.vv=0;
    const one=c=>{for(let i=18;i>0;i--)if(P[i].c===c&&P[i].in){this.back(i);return true}return false},home=()=>{this.back(0);this.pend=-1;R.queen='back'};
    if(R.foul){this.fouls[s]++;if(q||this.pend===s)home();if(one(me))R.back++;else this.debt[s]++}
    else{if(q){if(own){this.queen=s;R.queen='covered'}else if(9-this.left(me)>0){this.pend=s;R.queen='held'}else home()}else if(this.pend===s){if(own){this.queen=s;this.pend=-1;R.queen='covered'}else home()}
      R.again=own>0||R.queen==='held';while(this.debt[s]&&one(me)){this.debt[s]--;R.back++}}
    // the last piece of a colour cannot go while the queen is open
    if(this.queen<0)for(const c of[me,1-me])if(!this.left(c)){one(c);R.last=true;R.again=false;if(this.pend===s)home()}
    this.idle=G.length&&!R.foul?0:this.idle+1;this.n++;const o=1-s,win=(w,why)=>{const l=this.left(1-this.colour(w)),pts=l+(this.queen===w?3:0);this.over={win:w,why,pts}};
    if(!this.left(me))win(s,'all');else if(!this.left(1-me))win(o,'all');else if(this.idle>=60){const a=this.left(me),b=this.left(1-me);if(a===b)this.over={win:-1,why:'draw',pts:0};else win(a<b?s:o,'long')}
    this.turn=R.again?s:o;this.got=[];this.foul=false;return this.res=R}
  play(q){const s=this.shoot(q);while(this.step());this.finish();return s}
  // ---------- numbers for the other computer
  pack(){return{f:this.first,t:this.turn,n:this.n,p:this.pend,q:this.queen,d:[...this.debt],o:[...this.fouls],i:this.idle,e:this.over,P:this.P.flatMap(p=>p.in?[9,9]:[p.u,p.v])}}
  // only believes numbers in their range; false = nothing was changed
  load(d){const int=(x,a,b)=>Number.isInteger(x)&&x>=a&&x<=b,two=(x,m)=>Array.isArray(x)&&x.length===2&&x.every(v=>int(v,0,m));if(!d||typeof d!=='object'||!int(d.f,0,1)||!int(d.t,0,1)||!int(d.n,0,1e5)||!int(d.p,-1,1)||!int(d.q,-1,1)||!two(d.d,99)||!two(d.o,1e4)||!int(d.i,0,99)||!Array.isArray(d.P)||d.P.length!==38||!d.P.every(x=>x===9||typeof x==='number'&&Math.abs(x)<=A))return false;
    const e=d.e;if(e&&!(int(e.win,-1,1)&&int(e.pts,0,12)&&['all','long','draw'].includes(e.why)))return false;this.first=d.f;this.turn=d.t;this.n=d.n;this.pend=d.p;this.queen=d.q;this.debt=[...d.d];this.fouls=[...d.o];this.idle=d.i;this.over=e?{win:e.win,why:e.why,pts:e.pts}:null;this.got=[];this.foul=false;this.S.in=true;this.S.vu=this.S.vv=0;
    this.P.forEach((p,i)=>{const u=d.P[i*2],v=d.P[i*2+1];p.vu=p.vv=0;p.in=u===9||v===9;p.u=p.in?0:u;p.v=p.in?0:v});return true}
  // ---------- where does the striker go first: for the aim line
  look(u,vu,vv){const l=len(vu,vv)||1,a=vu/l,b=vv/l,v=this.turn?BASE:-BASE,r=RS+RP;let t=9,hit=-1;for(let i=0;i<19;i++){const p=this.P[i];if(p.in)continue;const x=p.u-u,y=p.v-v,k=x*a+y*b,h=x*x+y*y-k*k;if(k<=0||h>=r*r)continue;const d=k-Math.sqrt(r*r-h);if(d<t){t=Math.max(0,d);hit=i}}
    const m=A-RS,wu=a?((a>0?m:-m)-u)/a:9,wv=b?((b>0?m:-m)-v)/b:9,w=Math.min(wu,wv);if(w<t){t=w;hit=-1}const x=u+a*t,y=v+b*t,o={t,u:x,v:y,hit};if(hit>=0){const p=this.P[hit],d=len(p.u-x,p.v-y)||1;o.nu=(p.u-x)/d;o.nv=(p.v-y)/d;o.cut=o.nu*a+o.nv*b}else{o.nu=w===wu?-a:a;o.nv=w===wu?b:-b}return o}
}
// ---------- the computer player. n = shots it tries in its head, hand = how badly the finger obeys (radians), pow = the same for power,
// again = tries the best ones more times with a shaking hand, blind = how often it does not look for a good shot at all
export const LEVELS={easy:{name:'Easy',n:5,hand:.05,pow:.16,again:0,blind:.25},medium:{name:'Medium',n:24,hand:.02,pow:.09,again:0,blind:0},hard:{name:'Hard',n:64,hand:.0065,pow:.04,again:3,blind:0}};
const bell=R=>(R()+R()+R()+R()-2)*1.732;
export class Thinker{
  constructor(b,level='medium',rnd=Math.random){this.b=b;this.L=LEVELS[level]||LEVELS.medium;this.R=rnd;this.list=this.ideas();this.i=0;this.done=[];this.best=null}
  ideas(){const b=this.b,s=b.turn,sg=s?-1:1,me=b.colour(s),R=this.R,out=[],spots=[-CIRC,-.198,-.165,-.132,-.099,-.066,-.033,0,.033,.066,.099,.132,.165,.198,CIRC].filter(u=>b.clear(s,u)),wild=(a,c)=>{const u=spots[R()*spots.length|0]??b.spot(s,0),t=(R()-.5)*2.4,p=a+R()*(c-a);return{u,vu:Math.sin(t)*p,vv:Math.cos(t)*p*sg,g:9}};
    if(b.P.filter(p=>!p.in&&len(p.u,p.v)<.085).length>13){for(let i=0;i<Math.max(3,this.L.n/3);i++){const u=b.spot(s,(R()-.5)*.3),x=(R()-.5)*.04-u,y=BASE,l=len(x,y),p=VMAX*(.75+.25*R());out.push({u,vu:x/l*p,vv:y/l*p*sg,g:i})}return out}
    if(R()<this.L.blind)return[wild(1.2,2.8)];
    const own=9-b.left(me),v0=-BASE*sg,m=A-RS;for(let i=0;i<19;i++){const p=b.P[i];if(p.in||p.c===1-me||p.c===QUEEN&&!own)continue;for(const k of POCK){const du=k[0]-p.u,dv=k[1]-p.v,d=len(du,dv)||1,gu=p.u-du/d*(RP+RS),gv=p.v-dv/d*(RP+RS);if(Math.abs(gu)>m||Math.abs(gv)>m)continue;let top=[];
        // straight, or over one of the four frames
        for(const[mu,mv,c]of[[gu,gv,0],[2*m-gu,gv,1],[-2*m-gu,gv,1],[gu,2*m*sg-gv,1]])for(const u of spots){const eu=mu-u,ev=mv-v0,e=len(eu,ev);if(e<.03||ev*sg/e<FWD)continue;let iu=eu/e,iv=ev/e;if(c)if(mu!==gu)iu=-iu;else iv=-iv;const cut=(iu*du+iv*dv)/d;if(cut<.3)continue;let bl=0;
            for(const o of b.P){if(o===p||o.in)continue;const near=(x,y,X,Y,r)=>{const lx=X-x,ly=Y-y,t=clamp(((o.u-x)*lx+(o.v-y)*ly)/(lx*lx+ly*ly||1),0,1);return len(x+lx*t-o.u,y+ly*t-o.v)<r};if(near(p.u,p.v,k[0],k[1],RP*2))bl++;if(!c&&near(u,v0,gu,gv,RP+RS))bl++}
            const need=clamp(Math.sqrt(2*SLOW*(e+d*1.5/cut/cut))*(c?1.35:1.08),.8,VMAX);top.push({u,vu:eu/e*need,vv:ev/e*need,g:(1-cut)*2+d*.8+e*.3+bl*3+c*1.1+(p.c===QUEEN?-.3:0)})}
        top.sort((x,y)=>x.g-y.g);for(const q of top.slice(0,4))out.push(q);if(top[0])out.push({...top[0],vu:top[0].vu*1.35,vv:top[0].vv*1.35,g:top[0].g+.25})}}
    out.sort((x,y)=>x.g-y.g);out.length=Math.min(out.length,this.L.n);for(let i=0,k=Math.max(1,this.L.n/8);i<k;i++)out.push(wild(1.4,3.6));return out}
  shaky(q){const a=bell(this.R)*this.L.hand,k=1+bell(this.R)*this.L.pow,c=Math.cos(a),s=Math.sin(a);return{u:q.u,vu:(q.vu*c-q.vv*s)*k,vv:(q.vu*s+q.vv*c)*k}}
  worth(q){const b=this.b.copy(),s=b.turn;b.play(q);const r=b.res,c=b.colour(s),far=c=>{let t=0;for(const p of b.P)if(p.c===c&&!p.in){let d=1;for(const k of POCK)d=Math.min(d,len(p.u-k[0],p.v-k[1]));t+=d}return t};
    return(b.over?b.over.win===s?100:b.over.win<0?0:-100:0)+r.own*10-r.opp*9-(r.foul?16:0)-r.back*8+(r.queen==='covered'?24:r.queen==='held'?9:0)+(r.again?6:0)-(r.last?8:0)-far(c)*2+far(1-c)}
  // thinks for about ms milliseconds; gives the shot when ready, else null
  next(ms=5){const t=Date.now(),L=this.L;while(this.i<this.list.length){const q=this.list[this.i++];this.done.push({q,w:this.worth(q)-q.g*.3});if(Date.now()-t>=ms)return null}
    if(!this.top){this.done.sort((a,b)=>b.w-a.w);this.top=this.done.slice(0,L.again?7:1);this.j=0}
    while(L.again&&this.j<this.top.length*L.again){const o=this.top[this.j++%this.top.length];o.w+=this.worth(this.shaky(o.q));if(Date.now()-t>=ms)return null}
    if(L.again)this.top.sort((a,b)=>b.w-a.w);return this.b.legal(this.shaky(this.top[0].q))}
}
