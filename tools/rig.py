#!/usr/bin/env python3
"""Fast picture/test rig. usage: python3 tools/rig.py . <out folder> <script.js>   (first: the folder that has game/)
Needs: pip install playwright, a Chrome or Chromium, npm i three@0.180.0 n8ao@2.1.2
env CHROME = path of the browser (default: the one Playwright installed), NODE_MODULES (default: ./node_modules)
Frames only run when asked, so everything is repeatable and quick.
script.js is an async function body run in the page. Helpers inside it:
  await step(n=1,dt=1/60)  run n game frames of dt seconds, ONLY the last one is drawn
  await shot(name)         draw and save <out>/<name>.png
  view({x,y,X,Y,h,p,m,t,q}) stand at x,y looking at X,Y (map metres). m walk|ride|fly, h height, p pitch, t time 0-3, q quality 0-2
  enter(id)                go into a room (lib, sport, gym ...)
  sim(mod,sec,fn,dt=1/60)  run module updates with no drawing; fn(now) after each. mod = a member of __g.mods
  log(...)                 print
  __g                      the game (mods, spots, startMatch(spot), endMatch, me, cam, key, ctx, scene, R, ROOMS)
env: W,H size (default 900x560), Q quality (default 1)."""
import sys,os,http.server,threading
root,out,script=sys.argv[1:4];os.makedirs(out,exist_ok=True);GAME=os.path.abspath(root)+'/game';NM=os.environ.get('NODE_MODULES',os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','node_modules'))
from playwright.sync_api import sync_playwright
class Q(http.server.SimpleHTTPRequestHandler):
  def log_message(s,*a):pass
  def __init__(s,*a,**k):super().__init__(*a,directory=GAME,**k)
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),Q);threading.Thread(target=srv.serve_forever,daemon=True).start()
def rt(r):
  u=r.request.url
  if 'n8ao@' in u:r.fulfill(path=NM+'/n8ao/dist/N8AO.js',content_type='text/javascript')
  elif 'three@0.180.0/' in u:r.fulfill(path=NM+'/three/'+u.split('three@0.180.0/')[1],content_type='text/javascript')
  else:r.abort()
INIT="""(()=>{let q=[],id=0,T=1000,hold=false;const real=window.requestAnimationFrame.bind(window);
window.requestAnimationFrame=f=>{if(!hold)return real(f);q.push([++id,f]);return id};window.cancelAnimationFrame=i=>{q=q.filter(a=>a[0]!==i)};
const pn=performance.now.bind(performance);performance.now=()=>hold?T:pn();
window.__hold=()=>{T=pn();hold=true};window.__tick=dt=>{T+=dt*1000;const r=q;q=[];for(const[,f]of r)f(T)};})()"""
PRE="""const sleep=ms=>new Promise(r=>setTimeout(r,ms));const G=window.__g;let draw=true;
if(!window.__wrapped){window.__wrapped=1;__hold();await sleep(300)}
const gl=G.R.getContext(),rr=G.R.render.bind(G.R);
if(!window.__rend){window.__rend=G.R.render;window.__skip=false;G.R.render=function(...a){if(!window.__skip)return window.__rend.apply(this,a)}}
const step=async(n=1,dt=1/60)=>{for(let i=0;i<n;i++){window.__skip=i<n-1;__tick(dt)}window.__skip=false;await sleep(5)};
const shot=async name=>{await step(1,1e-4);await window.__save(name)};
const log=(...a)=>window.__log(a.map(x=>typeof x==='string'?x:JSON.stringify(x)).join(' '));
const view=v=>{if(!document.getElementById('start').hidden)document.getElementById('play').click();if(v.t!=null)G.setTime(v.t);if(v.q!=null)G.setQ(v.q);if(v.m)G.mode(v.m);Object.assign(G.me,{x:v.x,y:v.y});if(v.h)G.me.h=v.h;if(v.X!=null)G.me.yaw=Math.atan2(-(v.X-v.x),v.Y-v.y);G.me.pitch=v.p||0};
const enter=id=>{if(!document.getElementById('start').hidden)document.getElementById('play').click();G.enter(G.ROOMS.find(r=>r.id===id))};
const sim=(mod,sec,fn,dt=1/60)=>{const n=Math.round(sec/dt);window.__simT??=5000;for(let i=0;i<n;i++){window.__simT+=dt;mod.update(dt,window.__simT);fn&&fn(window.__simT,i)}};
"""
with sync_playwright() as p:
  b=p.chromium.launch(executable_path=os.environ.get('CHROME'),args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
  g=b.new_page(viewport={'width':int(os.environ.get('W',900)),'height':int(os.environ.get('H',560))});g.set_default_timeout(280000);g.route(lambda u:'127.0.0.1' not in u,rt)
  g.on('console',lambda m:m.type in('error','warning') and 'ERR_FAILED' not in m.text and print(m.type,m.text[:600],flush=True));g.on('pageerror',lambda e:print('PAGE ERROR',str(e)[:600],flush=True))
  g.expose_function('__log',lambda s:print(s,flush=True));g.expose_function('__save',lambda n:g.screenshot(path=f'{out}/{n}.png',timeout=120000) and None)
  g.add_init_script(INIT);g.goto(f'http://127.0.0.1:{srv.server_port}/');g.wait_for_function("window.__ready||/could not/.test(document.getElementById('play').textContent)",timeout=120000)
  g.evaluate(f"__g.stop();__g.setQ({os.environ.get('Q','1')})")
  try:g.evaluate("async()=>{"+PRE+open(script).read().replace('@ROBOT',open(root+'/tools/robot.js').read().strip().rstrip(';'))+"\n}")
  except Exception as e:print('SCRIPT ERROR',str(e)[:900])
  b.close()
