// Keeps the game smooth: picks a level for the graphics card, draws shadows less often, and steps down fast when frames are slow.
// Level: [quality in game.js, sharpness, draw shadows again every n frames]
const L=[[0,1.75,2],[1,1.25,2],[1,1,3],[2,.85,4],[2,.65,8],[2,.5,10]];
export function perf(G){const R=G.R,gl=R.getContext(),x=gl.getExtension('WEBGL_debug_renderer_info'),name=String(gl.getParameter(x?x.UNMASKED_RENDERER_WEBGL:gl.RENDERER)),soft=/swiftshader|llvmpipe|software|basic render/i.test(name),weak=/intel|mali|adreno|powervr|videocore|radeon\(tm\) graphics|vega \d+ graphics/i.test(name)&&!/arc/i.test(name),touch=matchMedia('(pointer:coarse)').matches;
  let at=0,every=1,n=0,stamp=-9,auto=true,t0=0,fr=0,slow=0,last=0;R.shadowMap.autoUpdate=false;
  const was=G.scene.onBeforeRender;G.scene.onBeforeRender=function(...q){was?.apply(this,q);const f=performance.now();if(f-stamp>4&&n++%every===0&&!G.ctx.deep)R.shadowMap.needsUpdate=true;stamp=f};
  const level=k=>{at=k;every=L[k][2];G.setQ(L[k][0]);G.sharp=L[k][1];R.shadowMap.needsUpdate=true};
  const tick=t=>{requestAnimationFrame(tick);const gap=t-last;last=t;if(!auto||G.busy||document.hidden||gap>1500||!document.getElementById('start').hidden){t0=0;return}if(!t0){t0=t;fr=0;return}fr++;if(t-t0<1500)return;const fps=fr/(t-t0)*1000;t0=0;slow=fps<42?slow+1:0;
    if(at<L.length-1&&(fps<20||slow>=2)){slow=0;level(Math.min(L.length-1,at+(fps<20?2:1)));G.ctx.say('Graphics lowered to keep it smooth',2)}};
  const autoPick=()=>soft?4:touch?3:weak?3:0;
  const set=q=>{auto=q==='auto';slow=0;t0=0;level(auto?autoPick():[0,1,3][Number(q)]??3)};
  requestAnimationFrame(tick);level(autoPick());
  return{set,stop:()=>{auto=false},soft,name,get level(){return at},get auto(){return auto}}}
