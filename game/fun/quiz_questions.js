// Questions for the maths quiz, all made with random numbers. No screen code here, so tools/quiz_test.mjs can check thousands of them.
// makeRun(rnd) gives 10 questions: {type,level,time,text,choices:[words on the buttons],right:index,svg}
export const LEVELS=['Easy','Medium','Hard','Very hard'],MIX=[0,0,0,1,1,1,2,2,3,3];

export function makeRun(rnd=Math.random){
  const int=(a,b)=>a+Math.floor(rnd()*(b-a+1)),pick=a=>a[Math.floor(rnd()*a.length)];
  const mix=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
  const gcd=(a,b)=>b?gcd(b,a%b):a,tidy=n=>Math.round(n*100)/100;
  const frac=(n,d)=>{const g=gcd(n,d)||1;n/=g;d/=g;return d===1?String(n):`${n}/${d}`};
  // four different choices: the right one, then typical mistakes, then near misses if the mistakes ran out
  const four=(right,wrong,unit='',near=[1,-1,2,-2,10,-10,3,5])=>{const word=v=>typeof v==='string'?v:String(tidy(v)),R=word(right),set=[R];
    const add=v=>{if(set.length<4&&v!=null&&(typeof v==='string'||(Number.isFinite(v)&&v>0))&&!set.includes(word(v)))set.push(word(v))};
    mix(wrong).forEach(add);for(const e of near)if(typeof right==='number')add(right+e);for(let k=1;set.length<4;k++){if(k>50)throw Error('quiz: no four choices for '+right);add(right+k*4)}
    const order=mix([...set]);return{choices:order.map(w=>w+unit),right:order.indexOf(R)}};
  const q=(text,right,wrong,o={})=>({text,...four(right,wrong,o.unit,o.near),svg:o.svg||''});

  // ---------- drawings ----------
  const svg=(alt,body)=>`<svg viewBox="0 0 240 150" role="img" aria-label="${alt}"><g fill="none" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round">${body}</g></svg>`;
  const t=(x,y,s,a='middle')=>`<text x="${x}" y="${y}" text-anchor="${a}" fill="currentColor" stroke="none">${s}</text>`;
  const poly=p=>`<polygon points="${p.map(v=>v.map(Math.round).join(',')).join(' ')}" class="shape"/>`;
  const rectFig=(a,b,la,lb,alt)=>{const k=Math.max(.45,Math.min(1,b/a)),w=150,h=Math.min(100,w*k),x=40,y=(130-h)/2;return svg(alt,poly([[x,y],[x+w,y],[x+w,y+h],[x,y+h]])+t(x+w/2,y+h+18,la)+t(x+w+6,y+h/2+5,lb,'start'))};
  const rightFig=(a,b,la,lb,lc,alt)=>{const s=Math.min(150/a,110/b),w=Math.max(70,a*s),h=Math.max(55,b*s),x=(240-w)/2,y=125;return svg(alt,poly([[x,y],[x+w,y],[x,y-h]])+`<path d="M${x} ${y-12}h12v12"/>`+t(x+w/2,y+18,la)+t(x-7,y-h/2+5,lb,'end')+t(x+w/2+8,y-h/2-6,lc,'start'))};
  const triFig=(A,B,alt)=>{const r=Math.PI/180,x=Math.tan(B*r)/(Math.tan(A*r)+Math.tan(B*r)),h=x*Math.tan(A*r),s=Math.min(170,105/h),x0=(240-s)/2,y=128,top=[x0+x*s,y-h*s];
    return svg(alt,poly([[x0,y],[x0+s,y],top])+t(x0+22,y-7,A+'°','start')+t(x0+s-22,y-7,B+'°','end')+t(top[0],top[1]+30,'?'))};
  const circleFig=(label,alt)=>svg(alt,`<circle cx="120" cy="75" r="62" class="shape"/><path d="M120 75H182"/><circle cx="120" cy="75" r="3" fill="currentColor"/>`+t(151,68,label));
  const lFig=(W,H,w,h,alt)=>{const x=50,y=14,X=190,Y=122,cx=X-140*Math.max(.42,Math.min(.65,w/W)),cy=y+108*Math.max(.42,Math.min(.65,h/H));
    return svg(alt,poly([[x,y],[cx,y],[cx,cy],[X,cy],[X,Y],[x,Y]])+t(120,Y+18,W+' cm')+t(x-6,(y+Y)/2+5,H+' cm','end')+t((cx+X)/2+10,cy-7,w+' cm')+t(cx+7,(y+cy)/2-4,h+' cm','start'))};

  // ---------- kinds, by level ----------
  const plus=(lo,hi)=>{const a=int(lo,hi),b=int(lo,hi);return q(`${a} + ${b} = ?`,a+b,[a+b+10,a+b-10,a+b+1,a+b-1,Math.abs(a-b)])};
  const minus=(lo,hi)=>{const b=int(lo,hi),a=b+int(lo,hi);return q(`${a} − ${b} = ?`,a-b,[a-b+10,a-b-10,a+b,a-b+1,a-b+2])};
  const times=(a,b)=>q(`${a} × ${b} = ?`,a*b,[a*(b+1),a*(b-1),(a+1)*b,(a-1)*b,a+b,a*b+10]);
  const divide=(d,r)=>q(`${d*r} ÷ ${d} = ?`,r,[r+1,r-1,r+2,r-2,d,r+10]);
  const percent=(ps,m)=>{const p=pick(ps),g=100/gcd(p,100),n=g*int(2,m),v=n*p/100;return q(`${p}% of ${n} = ?`,v,[p,n-v,v*10,v+g,v*2,n/p])};
  const rect=(area)=>{const a=int(7,20),b=int(3,a-1),A=a*b,P=2*(a+b),alt=`Rectangle, ${a} cm long and ${b} cm wide`;
    return q(`A rectangle is ${a} cm long and ${b} cm wide. What is its ${area?'area':'perimeter'}?`,area?A:P,area?[P,a+b,A+a,A-b]:[A,a+b,2*a+b,P+2],{unit:area?' cm²':' cm',svg:rectFig(a,b,a+' cm',b+' cm',alt)})};
  const order=()=>{const a=int(3,20),b=int(2,9),c=int(2,9);return pick([
    ()=>q(`${a} + ${b} × ${c} = ?`,a+b*c,[(a+b)*c,a+b+c,a*b+c,a+b*c+1]),
    ()=>{const x=b*c+int(1,20);return q(`${x} − ${b} × ${c} = ?`,x-b*c,[(x-b)*c,x-b-c,x+b*c,x-b*c+1])}])()};
  const kinds=[
    {plus:()=>plus(6,60),minus:()=>minus(5,40),times:()=>times(int(3,9),int(3,9)),divide:()=>divide(int(2,9),int(3,10)),
      percent:()=>percent([10,50],30),square:()=>{const n=int(4,12);return q(`${n}² = ?`,n*n,[n*2,(n+1)**2,(n-1)**2,n*n+n])},
      root:()=>{const n=int(3,12);return q(`√${n*n} = ?`,n,[n+1,n-1,n*n/2,n+2])}},
    {plus:()=>plus(120,480),minus:()=>minus(115,450),times:()=>times(int(13,29),int(4,9)),divide:()=>divide(int(4,12),int(13,29)),
      percent:()=>percent([5,15,20,25,75],16),
      fraction:()=>{const[a,b]=pick([[2,3],[3,4],[2,5],[3,5],[4,5],[5,6],[3,8],[5,8],[3,10],[7,10]]),k=int(3,12),n=b*k,v=a*k;return q(`${a}/${b} of ${n} = ?`,v,[k,n-v,v+k,v-k,n*b/a])},
      order,row:()=>{const a=int(2,30),d=int(3,12),down=rnd()<.3,x=i=>down?a+d*5-d*i:a+d*i,v=x(4);return q(`What comes next?  ${x(0)}, ${x(1)}, ${x(2)}, ${x(3)}, …`,v,[v+1,v-1,x(5),down?v-2:v+2,down?v+d:v-2*d])},
      rectangle:()=>rect(rnd()<.5),
      angle:()=>{const A=5*int(7,16),B=5*int(7,Math.min(16,29-A/5)),v=180-A-B,alt=`Triangle with angles of ${A} degrees, ${B} degrees and one unknown`;
        return q(`Two angles of a triangle are ${A}° and ${B}°. What is the third angle?`,v,[A+B,180-A,180-B,v+10,v-10,360-A-B],{unit:'°',svg:triFig(A,B,alt)})}},
    {brackets:()=>{const a=int(6,30),b=int(4,20),c=int(3,9),d=int(5,40),v=(a+b)*c-d;return q(`(${a} + ${b}) × ${c} − ${d} = ?`,v,[a+b*c-d,(a+b)*(c-1),v+2*d,v+10,v-10,(a+b)*c])},
      fracSum:()=>{const b=pick([2,3,4,5]),m=pick([2,3]),d=b*m,a=int(1,b-1),c=int(1,d-1),n=a*m+c;return q(`${a}/${b} + ${c}/${d} = ?`,frac(n,d),[frac(a+c,b+d),frac(a+c,d),frac(n+1,d),n>1?frac(n-1,d):null,frac(a+c,b*d),frac(n+2,d),frac(n+3,d)])},
      rowGrow:()=>{const a=int(2,20),d=int(2,6),g=int(1,4),x=[a];for(let i=0;i<5;i++)x.push(x[i]+d+g*i);const v=x[4];return q(`What comes next?  ${x[0]}, ${x[1]}, ${x[2]}, ${x[3]}, …`,v,[x[3]+d+g*2,v+g,v-1,v+1,x[5]])},
      pythagoras:()=>{const[a0,b0,c0]=pick([[3,4,5],[5,12,13],[8,15,17],[7,24,25]]),k=c0<14?int(2,c0===5?6:3):1,a=a0*k,b=b0*k,c=c0*k,[w,h]=rnd()<.5?[a,b]:[b,a];
        return q(`A right triangle has short sides of ${w} cm and ${h} cm. How long is the longest side?`,c,[a+b,c+1,c-1,c+2,b+k],{unit:' cm',svg:rightFig(w,h,w+' cm',h+' cm','?',`Right triangle with short sides ${w} cm and ${h} cm`)})},
      circle:()=>{const r=7*int(1,5),area=rnd()<.5,A=22*r*r/7,C=44*r/7;return q(`A circle has a radius of ${r} cm. What is its ${area?'area':'circumference'}? (π = 22/7)`,area?A:C,area?[C,A/2,A*2,A*4,22*r/7]:[A,C/2,C*2,C+7,C+r],{unit:area?' cm²':' cm',svg:circleFig('r = '+r+' cm',`Circle with radius ${r} cm`)})},
      lShape:()=>{const W=int(10,18),H=int(8,15),w=int(3,W-4),h=int(3,H-4),v=W*H-w*h;return q(`A ${W} cm by ${H} cm rectangle has a ${w} cm by ${h} cm corner cut out. What area is left?`,v,[W*H,W*H+w*h,v-w,v+h,W*H-w-h,2*(W+H)],{unit:' cm²',svg:lFig(W,H,w,h,`Rectangle ${W} by ${H} cm with a ${w} by ${h} cm corner cut out`)})},
      percentUp:()=>{const p=pick([10,20,25,30,40,50,60,75]),g=100/gcd(p,100),n=g*int(3,Math.max(6,Math.floor(400/g))),up=n*p/100,v=n+up;return q(`A price of ${n} coins goes up by ${p}%. What is the new price?`,v,[up,n+p,n-up,v+10,v-10,v+g],{unit:' coins'})}},
    {bigTimes:()=>{const a=int(23,89),b=int(13,49),v=a*b;return q(`${a} × ${b} = ?`,v,[v+10,v-10,v+100,v-100,a*(b+1),a*(b-1)],{near:[20,-20,200]})},
      percentBack:()=>{const p=pick([5,15,20,25,30,35,40,60,75,80]),g=100/gcd(p,100),n=g*int(3,Math.max(5,Math.floor(600/g))),v=n*p/100;return q(`${p}% of a number is ${v}. What is the number?`,n,[v*p/100,v+p,n+g,n-g,v*10,n*2])},
      mixed:()=>{const a=int(12,25),b=int(4,12),c=pick([4,6,8,9]),d=pick([2,3,4,6,8,9,12].filter(d=>c*c%d===0)),v=a*b-c*c/d;return q(`${a} × ${b} − ${c}² ÷ ${d} = ?`,v,[(a*b-c*c)/d,a*b-c*2/d,a*b+c*c/d,v+10,v-10,a*b-c*c],{near:[1,-1,2,-2]})},
      fracHard:()=>{const[b,d]=pick([[3,4],[2,5],[4,5],[3,5],[4,6],[5,6],[6,8],[3,7],[4,7],[8,12]]),a=int(1,b-1),c=int(1,d-1),L=b*d/gcd(b,d),n=a*L/b+c*L/d;return q(`${a}/${b} + ${c}/${d} = ?`,frac(n,L),[frac(a+c,b+d),frac(a+c,L),frac(a*c,b*d),frac(n+1,L),n>1?frac(n-1,L):null,frac(a+c,Math.max(b,d)),frac(n+2,L),frac(n+3,L)])},
      rowDouble:()=>{const a=int(2,9),m=pick([2,3]),k=int(1,5)*(rnd()<.3&&a>5?-1:1),x=[a];for(let i=0;i<4;i++)x.push(x[i]*m+k);const v=x[4];return q(`What comes next?  ${x[0]}, ${x[1]}, ${x[2]}, ${x[3]}, …`,v,[x[3]*m,2*x[3]-x[2],v+m,v-m,v-k,v+k])},
      pythLeg:()=>{const[a0,b0,c0]=pick([[3,4,5],[5,12,13],[8,15,17],[7,24,25],[20,21,29],[9,40,41]]),k=c0<14?int(3,c0===5?9:4):c0<20?int(2,3):1,c=c0*k,[a,b]=(rnd()<.5?[a0,b0]:[b0,a0]).map(v=>v*k);
        return q(`A right triangle has a longest side of ${c} cm and another side of ${a} cm. How long is the third side?`,b,[c-a,c+a,b+1,b-1,b+2,b+k],{unit:' cm',svg:rightFig(a,b,a+' cm','?',c+' cm',`Right triangle with longest side ${c} cm, one short side ${a} cm and one unknown side`)})},
      circleDecimal:()=>{const r=pick([5,10,15,20,30]),area=rnd()<.6,A=tidy(3.14*r*r),C=tidy(6.28*r);return q(`A circle has a diameter of ${2*r} cm. What is its ${area?'area':'circumference'}? (π = 3.14)`,area?A:C,area?[C,tidy(A*4),tidy(A/2),tidy(A*2),tidy(3.14*r)]:[A,tidy(C/2),tidy(C*2),tidy(C+3.14),tidy(3.14*r*r/2)],{unit:area?' cm²':' cm',near:[10,-10,3.14],svg:circleFig('d = '+2*r+' cm',`Circle with diameter ${2*r} cm`).replace('M120 75H182','M58 75H182').replace('x="151"','x="120"')})},
      rootSquare:()=>{const a=int(11,25),b=int(6,15),v=a+b*b;return q(`√${a*a} + ${b}² = ?`,v,[a+2*b,a*a+b*b,a*a/2+b*b,v+10,v-10,(a+b)**2])}}];
  const geo=['rectangle','angle','pythagoras','circle','lShape','pythLeg','circleDecimal'],bags=kinds.map(k=>mix(Object.keys(k))),seen=new Set();
  return mix([...MIX]).map(level=>{const type=bags[level].pop();let o;do o=kinds[level][type]();while(seen.has(o.text));seen.add(o.text);
    const time=level===0?15:level===1?(geo.includes(type)||type==='row'?25:20):level===2?35:45;return{type,level,time,...o}})}
