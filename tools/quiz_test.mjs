// node tools/quiz_test.mjs : over 20000 quiz questions, each right answer worked out a second way, from the words of the question only.
import {makeRun} from '../game/fun/quiz_questions.js';
let seed=12345;const rnd=()=>(seed=(seed*48271)%2147483647)/2147483647;
const bad=[],fail=(m,q)=>{if(bad.length<15)bad.push(m+' :: '+q.type+' :: '+q.text+' :: '+q.choices.join(' | ')+' ['+q.right+']')};
const val=s=>{const m=String(s).match(/^(-?[\d.]+)(?:\/(\d+))?/);return m?+m[1]/(m[2]?+m[2]:1):NaN};
const close=(a,b)=>Math.abs(a-b)<1e-7;
// read the question like a student would
function solve(text){
  let m;const nums=(text.match(/\d+(?:\.\d+)?/g)||[]).map(Number);
  if(/^What comes next/.test(text)){const x=nums,d=[x[1]-x[0],x[2]-x[1],x[3]-x[2]];
    if(d[0]===d[1]&&d[1]===d[2])return x[3]+d[0];
    if(d[2]-d[1]===d[1]-d[0])return x[3]+d[2]+(d[2]-d[1]);
    for(const r of[2,3]){const k=x[1]-r*x[0];if(x[2]===r*x[1]+k&&x[3]===r*x[2]+k)return r*x[3]+k}return NaN}
  if(m=text.match(/^(\d+)% of (\d+) = \?/))return +m[2]/100*+m[1];
  if(m=text.match(/^(\d+)% of a number is (\d+)/))return +m[2]/+m[1]*100;
  if(m=text.match(/^A price of (\d+) coins goes up by (\d+)%/))return +m[1]*(1+ +m[2]/100);
  if(m=text.match(/^(\d+)\/(\d+) of (\d+)/))return +m[3]/+m[2]*+m[1];
  if(m=text.match(/^A rectangle is (\d+) cm long and (\d+) cm wide. What is its (area|perimeter)/)){const a=+m[1],b=+m[2];if(m[3]==='area'){let s=0;for(let i=0;i<b;i++)s+=a;return s}return a+b+a+b}
  if(m=text.match(/angles of a triangle are (\d+)° and (\d+)°/))for(let c=1;c<180;c++){if(+m[1]+ +m[2]+c===180)return c}
  if(m=text.match(/short sides of (\d+) cm and (\d+) cm/))return Math.hypot(+m[1],+m[2]);
  if(m=text.match(/longest side of (\d+) cm and another side of (\d+) cm/))for(let b=1;b<+m[1];b++){if(Math.hypot(b,+m[2])===+m[1])return b}
  if(m=text.match(/radius of (\d+) cm.*its (area|circumference).*22\/7/)){const r=+m[1];return m[2]==='area'?r*r*22/7:(r+r)*22/7}
  if(m=text.match(/diameter of (\d+) cm.*its (area|circumference).*3\.14/)){const d=+m[1];return m[2]==='area'?d*d*314/400:d*314/100}
  if(m=text.match(/^A (\d+) cm by (\d+) cm rectangle has a (\d+) cm by (\d+) cm corner/)){const[W,H,w,h]=m.slice(1).map(Number);let s=0;for(let i=0;i<W;i++)for(let j=0;j<H;j++)if(i<W-w||j<H-h)s++;return s}
  if(m=text.match(/^(.*) = \?$/)){const e=m[1].replace(/×/g,'*').replace(/÷/g,'/').replace(/−/g,'-').replace(/(\d+)²/g,'($1*$1)').replace(/√(\d+)/g,'Math.sqrt($1)');return Function('return '+e)()}
  return NaN}
const RUNS=3000,place=[0,0,0,0],types={},levels=[0,0,0,0];let n=0,orders=new Set();
for(let r=0;r<RUNS;r++){
  const run=makeRun(rnd),lv=run.map(q=>q.level);orders.add(lv.join(''));
  if(run.length!==10||[0,1,2,3].map(l=>lv.filter(x=>x===l).length).join()!=='3,3,2,2')fail('mix '+lv,run[0]);
  if(new Set(run.map(q=>q.text)).size!==10)fail('repeat in a run',run[0]);
  for(const q of run){n++;types[q.level+' '+q.type]=(types[q.level+' '+q.type]||0)+1;place[q.right]++;levels[q.level]++;
    const want=solve(q.text);if(!Number.isFinite(want))fail('not readable',q);else if(!close(val(q.choices[q.right]),want))fail('wrong answer, want '+want,q);
    if(q.choices.length!==4)fail('not 4',q);const v=q.choices.map(val);
    if(v.some(x=>!Number.isFinite(x)||x<=0))fail('odd choice',q);
    if(v.some((x,i)=>v.some((y,j)=>i<j&&close(x,y))))fail('two equal',q);
    if(v.filter(x=>close(x,want)).length!==1)fail('not exactly one right',q);
    for(const c of q.choices){const m=c.match(/^(\d+(\.\d{1,2})?|\d+\/\d+)( cm²| cm|°| coins)?$/);if(!m)fail('not neat '+c,q);const f=c.match(/^(\d+)\/(\d+)/);if(f){const g=(a,b)=>b?g(b,a%b):a;if(g(+f[1],+f[2])!==1)fail('fraction not reduced '+c,q)}}
    if(/NaN|undefined|Infinity|null/.test(q.text+q.svg+q.choices))fail('broken text',q);
    if(![15,20,25,35,45].includes(q.time))fail('time',q);
    if(/rectangle|angle|pythag|circle|lShape|pythLeg/i.test(q.type)&&!q.svg.startsWith('<svg'))fail('no drawing',q)}}
console.log('questions',n,'runs',RUNS,'kinds',Object.keys(types).length,'different orders of levels',orders.size);
console.log('right answer at button 1-4:',place.join(' '),'(expected',n/4,'each)');
if(place.some(c=>Math.abs(c-n/4)>n*.015))bad.push('answer place not even');
console.log(bad.length?'WRONG:\n'+bad.join('\n'):'wrong: 0');process.exit(bad.length?1:0);
