// Ganesh Talav (Veer Savarkar Udyan): where everything is. Lake and park border: OpenStreetMap (ODbL).
// The places inside the park are read from videos where docs/handover/talav.md says SEEN, the rest is a guess.
// Map metres: x east, y north.
export const inside=(x,y,p)=>{let s=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const a=p[i],b=p[j];if((a[1]>y)!=(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])s=!s}return s};
export const near=(x,y,q,shut)=>{let m=1e9;for(let i=0;i<q.length-(shut?0:1);i++){const a=q[i],b=q[(i+1)%q.length],dx=b[0]-a[0],dy=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*dx+(y-a[1])*dy)/(dx*dx+dy*dy||1))),d=Math.hypot(x-a[0]-dx*t,y-a[1]-dy*t);if(d<m)m=d}return m};
// soft line through points, a point about every d metres
export const soft=(q,d=2,shut=false)=>{const n=q.length,P=i=>shut?q[(i+n)%n]:q[Math.max(0,Math.min(n-1,i))],o=[];for(let i=0;i<(shut?n:n-1);i++){const[a,b,c,e]=[P(i-1),P(i),P(i+1),P(i+2)],l=Math.hypot(c[0]-b[0],c[1]-b[1]),k=Math.max(1,Math.round(l/d));for(let j=0;j<k;j++){const t=j/k,f=z=>.5*(2*b[z]+(c[z]-a[z])*t+(2*a[z]-5*b[z]+4*c[z]-e[z])*t*t+(3*b[z]-a[z]-3*c[z]+e[z])*t*t*t);o.push([f(0),f(1)])}}if(!shut)o.push(q[n-1]);return o};
// The open map draws the south edge of the lake on the middle of the road. Here it stands behind the footpath.
export const SOUTH=[[-2.6,196.1],[83.4,215.3]];
const N=[[86.3,241.2],[83.8,249.2],[82.2,256.4],[84.8,260.6],[84.6,263.8],[88.5,266.8],[94.1,267],[96.1,271.9],[104.3,299.6],[103.7,304.4],[98.3,308.7],[91.2,312.1],[80.4,317.8],[76.7,317.5],[71.3,313.3],[63.4,301.5],[57.3,293.8],[46.9,286.7],[38.9,282.4],[32.4,278],[22.9,266.2],[14.4,256.5],[8.4,247.6],[2.1,237.5],[0,226.6],[-2.8,220.7],[-4.2,208.2]];
export const LAKE=[...soft([SOUTH[1],...N,SOUTH[0]],2.4),...soft(SOUTH,2.4).slice(1,-1)];
export const PARK=[[-21.6,190.1],[-5.5,194],[115.4,221.9],[127.9,263.1],[131.5,273.9],[140,324.4],[141.1,337.6],[145,365.1],[154,431.9],[160,479.1],[178.4,591.8],[203.6,746.4],[205,768.2],[197.2,759],[178.8,723.1],[60.3,608.1],[85,566.4],[68.4,545.4],[47.4,518.7],[16.3,479.2],[-10.3,439.1],[-14.7,417.6],[-10.4,401.7],[-53.6,360.4],[-107.1,340.3],[-75.1,261.9],[-69.6,251.4],[-49.4,256.5]];
export const GATE=[105.8,219.7],SIDE=[-13.5,192.1],STONE=[106.9,238],MEM=[114,303],FALL=[137,386],TER=[93.5,243];
export const DRIVE=soft([[106.6,214.5],[106.4,222],[107,240],[107.6,262],[109,280],[113,289]],3);
export const PLACE=[[109.6,241],[119.5,241],[125,262],[109.8,262]]; // parking
export const BRIDGES=[[[126.5,309],[125.5,325]],[[106.5,303.5],[96,315.5]]];
export const STREAM=soft([[132.5,383],[128.5,374],[131.5,356],[134,338],[130.5,323],[121,316],[110,311.5],[100.5,308.8],[96.8,306.2]],2);
// [points, width, look] looks: earth, paver, red
export const WAYS=[
 [soft([[-13.5,190],[-13,197],[-11.5,208],[-9.5,221],[-6,230],[-3.6,240],[3,251],[9.5,260],[18.5,271],[29,282],[37,287.5],[45,291.5],[54.5,298.5],[60.5,306.5],[67,317],[74,322.8],[82,323],[91,318.5],[96,315.5],[106.5,303.5]]),3.6,'earth'],
 [soft([[106.5,303.5],[107,297],[104.5,287],[100.5,274],[97.5,269],[95.5,262]]),3.2,'paver'],
 [soft([[126.5,307],[126.5,309],[125.5,325],[120,336],[116.5,352],[118,368],[123.5,379]]),3,'paver'],
 [soft([[123.5,379],[114,392],[97,404],[76,410],[55,406],[36,396],[22,380],[12,360],[10,342],[13,322],[21,305],[29,292],[33,285]]),3.4,'red'],
 [soft([[12,360],[-8,358],[-34,350],[-55,335],[-60,312],[-50,290],[-32,272],[-16,252],[-6.5,231]]),3,'earth'],
 [soft([[76,410],[62,428],[46,448],[52,480],[78,512],[104,552],[118,600],[142,650],[172,700],[184,712],[186,690],[176,640],[164,585],[150,520],[142,470],[136,430],[127,405],[123.5,379]]),3,'earth'],
 [soft([[91,318.5],[92,335],[104,349],[116.8,353]]),2.6,'paver']];
export const PLAY=[-22,310,17],GYM=[121,272,6.5];
export const inPark=(x,y,r=0)=>inside(x,y,PARK)||r>0&&near(x,y,PARK,true)<r;
export const inLake=(x,y)=>inside(x,y,LAKE);
export const onDrive=(x,y)=>near(x,y,DRIVE)<3.4||inside(x,y,PLACE)||Math.hypot(x-MEM[0],y-291)<7;
// grass with a hole for the lake. g is the grass batch, tiles of 100 m
export const skip=(x,y)=>x>=-100&&x<200&&y>=100&&y<400;
export const hole=g=>{const R=[[-100,100],[200,100],[200,400],[-100,400]];g.flat(R,-.04,'#ffffff',[[...LAKE].reverse()])};
export const far=(x,y)=>inPark(x,y)?0:near(x,y,PARK,true);
export const name=(x,y)=>!inPark(x,y)?'':inLake(x,y)?'Ganesh Talav, the lake':'Ganesh Talav (Veer Savarkar Udyan)';
