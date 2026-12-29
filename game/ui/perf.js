// Keeps the game smooth. Looks at the graphics card, starts at a fitting level, and steps down when frames are slow.
// Level: [quality in game.js, sharpness, draw shadows again every n frames]
const L=[[0,1.75,1],[1,1.25,2],[1,1,3],[2,.85,4],[2,.65,8]];
export function perf(G){const R=G.R,gl=R.getContext(),x=gl.getExtension('WEBGL_debug_renderer_info'),name=String(x?gl.getParameter(x.UNMASKED_RENDERER_WEBGL):gl.getParameter(gl.RENDERER)),soft=/swiftshader|llvmpipe|software|basic render/i.test(name),weak=/intel|mali|adreno|powervr|videocore|radeon\(tm\) graphics|vega \d+ graphics/i.test(name)&&!/arc|iris xe max/i.test(name),touch=matchMedia('(pointer:coarse)').matches;
  let at=0,every=1,n=0,auto=false,t0=0,fr=0,slow=0,last=0;G.stop();R.shadowMap.autoUpdate=false;
  // shadows are the same as before, only drawn again less often
  const was=G.scene.onBeforeRender;let stamp=-1;G.scene.onBeforeRender=function(...q){was?.apply(this,q);const f=performance.now();if(f-stamp>4){if(n++%every===0)R.shadowMap.needsUpdate=true}stamp=f};
  const level=k=>{at=k;const[q,p,e]=L[k];every=e;G.setQ(q);const pr=Math.min(devicePixelRatio,p);if(Math.abs(R.getPixelRatio()-pr)>.01){R.setPixelRatio(pr);dispatchEvent(new Event('resize'))}};
  const set=v=>{auto=v==='auto';slow=0;t0=0;level(auto?(soft?4:touch?3:weak?2:0):[0,1,3][v])};
  const tick=t=>{requestAnimationFrame(tick);const gap=t-last;last=t;if(!auto||document.hidden||gap>1500||document.getElementById('start').offsetParent){t0=0;return}if(!t0){t0=t;fr=0;return}fr++;if(t-t0<2000)return;const fps=fr/(t-t0)*1000;t0=0;slow=fps<42?slow+1:0;if(slow>=2&&at<L.length-1){slow=0;level(at+1);G.ctx.say('Graphics lowered to keep it smooth',2)}};requestAnimationFrame(tick);
  return{set,soft,name,get level(){return at}}}
