# python3 load_time.py            times: Play button works, all is built, longest stop after Play.  GAME=<folder of the game>
import os,json,threading,http.server
NM=os.environ.get('NODE_MODULES','node_modules');GAME=os.path.abspath(os.environ.get('GAME',os.path.join(os.path.dirname(os.path.abspath(__file__)),'../game')))
from playwright.sync_api import sync_playwright
class Q(http.server.SimpleHTTPRequestHandler):
  def log_message(s,*a):pass
  def __init__(s,*a,**k):super().__init__(*a,directory=GAME,**k)
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),Q);threading.Thread(target=srv.serve_forever,daemon=True).start()
def rt(r):
  u=r.request.url.split('three@0.180.0/')
  if 'n8ao@' in r.request.url:r.fulfill(path=NM+'/n8ao/dist/N8AO.js',content_type='text/javascript')
  elif len(u)>1:r.fulfill(path=NM+'/three/'+u[1],content_type='text/javascript')
  else:r.abort()
# clicks Play as soon as it works, and writes down every stop of the page longer than half a second
SPY="""try{localStorage.pccoeHow=1}catch{}
window.__gaps=[];let last=0;const beat=()=>{const n=performance.now();if(window.__t0&&n-last>500)__gaps.push([Math.round(last-__t0),Math.round(n-last)]);last=n;setTimeout(beat,20)};beat();
const w=setInterval(()=>{const b=document.getElementById('play');if(b&&!b.disabled){clearInterval(w);window.__on=Math.round(performance.now());window.__t0=performance.now();last=__t0;b.click()}},50);
window.__ev=[];const e=setInterval(()=>{const n=Object.keys(window.__ms||{}).length;if(window.__t0&&n>(__ev.length))__ev.push(Math.round(performance.now()-__t0))},100);
const v=setInterval(()=>{const ready=window.__ready||window.__on&&window.__g&&!window.__early;if(ready){clearInterval(v);window.__all=Math.round(performance.now())}},50);"""
with sync_playwright() as p:
  b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
  g=b.new_page(viewport={'width':1100,'height':680});g.add_init_script(SPY);g.route(lambda u:'127.0.0.1' not in u,rt)
  asked=[];g.on('request',lambda r:'127.0.0.1' in r.url and asked.append(r.url.split('/',3)[3]))
  bad=[];g.on('pageerror',lambda e:bad.append(str(e)[:300]));g.on('console',lambda m:'preload' in m.text and bad.append(m.text[:200]))
  g.goto(f'http://127.0.0.1:{srv.server_port}/');g.wait_for_function("window.__all",timeout=400000,polling=200);g.wait_for_timeout(int(os.environ.get('AFTER','25000')))
  r=g.evaluate("({play:__on,all:__all,gaps:__gaps.map(([at,ms])=>[at,ms]),ms:window.__ms||null,ev:__ev})")
  after=[x for x in r['gaps']]
  print('Play works after %.1f s, all built after %.1f s, longest stop after Play %.1f s'%(r['play']/1000,r['all']/1000,max([m for _,m in after],default=0)/1000))
  print('stops over 2 s [seconds after Play, length]:',[[round(a/1000,1),round(m/1000,1)] for a,m in after if m>2000])
  print('module ms:',r['ms']);print('seconds after Play when each module was done:',[round(x/1000) for x in r['ev']]);print('asked twice:',sorted({u for u in asked if asked.count(u)>1}));print('errors:',bad);b.close()
