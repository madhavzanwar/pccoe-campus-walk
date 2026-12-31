// Pictures painted by the game itself (cars, boards, courts, nets, houses) live on canvases. When the graphics card is reset
// (sleep, driver, too little memory) Chrome wipes every canvas, and all of them came back black or invisible.
// So each picture is saved once as a small PNG in memory, and is painted again after a reset.
import * as THREE from 'three';
const all=new Set(),saved=new Map();// textures, and canvas -> {v: version that was saved, at: when, blob}
const P=THREE.Texture.prototype,old=Object.getOwnPropertyDescriptor(P,'needsUpdate');
const mine=t=>typeof HTMLCanvasElement!=='undefined'&&t.image instanceof HTMLCanvasElement&&t.image.width>0&&t.image.height>0;
Object.defineProperty(P,'needsUpdate',{configurable:true,set(v){old.set.call(this,v);if(v&&!busy&&mine(this)&&!all.has(this)){all.add(this);this.addEventListener('dispose',gone)}}});
const gone=e=>{const t=e.target;all.delete(t);t.removeEventListener('dispose',gone);if(![...all].some(q=>q.image===t.image))saved.delete(t.image)};
let busy=false,down=false;const wait=ms=>new Promise(r=>setTimeout(r,ms));
// one picture after the other, so nobody feels it. A picture that changes (a score board) is saved again now and then
async function save(){for(;;){let did=false;for(const t of[...all]){if(down)break;const c=t.image,s=saved.get(c),n=performance.now();if(!all.has(t)||!mine(t)||s&&(s.v===t.version||n-s.at<15000))continue;
      const v=t.version,blob=await new Promise(r=>c.toBlob(r));if(down)break;if(blob)saved.set(c,{v,at:n,blob});did=true;await wait(saved.size<all.size?4:60)}
    await wait(did?50:3000)}}
async function paint(c,s){const x=c.getContext('2d'),b=await createImageBitmap(s.blob);for(let i=0;i<40&&x.isContextLost?.();i++)await wait(100);
  x.save();x.setTransform(1,0,0,1,0,0);x.globalAlpha=1;x.globalCompositeOperation='copy';x.shadowColor='transparent';x.drawImage(b,0,0);x.restore();b.close()}
// cv: the canvas of the game. again(): makes everything new that was drawn only once by the graphics card
export function keep(cv,again){
  cv.addEventListener('webglcontextlost',()=>{down=true});
  cv.addEventListener('webglcontextrestored',async()=>{await wait(50);again();const L=new Map();for(const t of all)if(mine(t))(L.get(t.image)||L.set(t.image,[]).get(t.image)).push(t);let miss=0;
    for(const[c,l]of L){const s=saved.get(c);if(!s){miss++;continue}try{await paint(c,s);busy=true;for(const t of l){t.needsUpdate=true;s.v=t.version}busy=false}catch(e){busy=false;miss++;console.warn('picture not repaired',e)}}
    again();down=false;if(miss>2)offer('The graphics were reset. Load the game again')});
  // slim.js goes first: pictures that it takes over need no PNG
  return{all,saved,start:p=>Promise.resolve(p).then(save,save)}}

// The graphics card stopped and does not come back, or it was reset while the game was still being built (then keep() is not there yet): the picture would stand still without a word
{const cv=document.getElementById('c');let late=0;cv?.addEventListener('webglcontextlost',()=>{clearTimeout(late);late=setTimeout(()=>offer('The graphics stopped. Load the game again'),5000)});
  cv?.addEventListener('webglcontextrestored',()=>{clearTimeout(late);if(!window.__ready)offer('The graphics were reset. Load the game again');else if(document.getElementById('newgame')?.textContent.startsWith('The graphics stopped'))document.getElementById('newgame').remove()})}

// A tab that stays open for days would play an old game. Now and then ask the server if a file has changed, and offer the new game.
export function fresh(){if(!/^https:/.test(location.protocol))return;
  const url=[...new Set(performance.getEntriesByType('resource').map(e=>e.name).concat(location.origin+'/').filter(u=>u.startsWith(location.origin+'/')&&(/\.(js|css)(\?|$)/.test(u)||u.endsWith('/'))))],mark=async u=>{const r=await fetch(u,{method:'HEAD',cache:'no-store'});return r.ok?(r.headers.get('etag')||r.headers.get('last-modified')||'').replace(/^W\//,''):''};
  const all=async()=>{const o={};await Promise.all(url.map(async u=>{try{o[u]=await mark(u)}catch{o[u]=''}}));return o};
  let first=null,last=0,shown=false;const look=async()=>{if(shown||document.hidden||performance.now()-last<60000&&first)return;last=performance.now();const o=await all();if(!first){first=o;return}if(url.some(u=>first[u]&&o[u]&&first[u]!==o[u]))show()};
  const show=()=>{if(shown)return;shown=true;offer('New version is ready. Load it')};
  look();setInterval(look,300000);addEventListener('visibilitychange',look);return{look,show}}
export function offer(t){document.getElementById('newgame')?.remove();const b=document.createElement('button');b.id='newgame';b.type='button';b.textContent=t;b.style.cssText='position:fixed;left:16px;top:50%;z-index:30;min-height:46px;max-width:210px;padding:8px 14px;border:0;border-radius:10px;background:#2563eb;color:#fff;font:700 15px/1.25 Inter,system-ui,sans-serif;text-align:left;cursor:pointer;box-shadow:0 4px 14px #0005';b.onclick=()=>location.reload();document.body.append(b)}
