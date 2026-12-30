# python3 shot.py '<views json>'   GAME=<folder of the game>  OUT=<folder for pictures>
import sys,json,os
HERE=os.path.dirname(os.path.abspath(__file__));NM=os.environ.get('NODE_MODULES',os.path.join(HERE,'../node_modules'))
GAME=os.path.abspath(os.environ.get('GAME',os.path.join(os.path.dirname(os.path.abspath(__file__)),'../game')));OUT=os.path.abspath(os.environ.get('OUT','.'))
from playwright.sync_api import sync_playwright
import http.server,threading,functools
H=functools.partial(http.server.SimpleHTTPRequestHandler,directory=GAME)
class Q(http.server.SimpleHTTPRequestHandler):
  def log_message(s,*a):pass
  def __init__(s,*a,**k):super().__init__(*a,directory=GAME,**k)
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),Q);threading.Thread(target=srv.serve_forever,daemon=True).start()
views=json.loads(sys.argv[1])
def rt(r):
  u=r.request.url.split('three@0.180.0/')
  if 'n8ao@' in r.request.url:r.fulfill(path=NM+'/n8ao/dist/N8AO.js',content_type='text/javascript')
  elif len(u)>1:r.fulfill(path=NM+'/three/'+u[1],content_type='text/javascript')
  else:r.abort()
with sync_playwright() as p:
  b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
  g=b.new_page(viewport={'width':1100,'height':680});g.add_init_script("try{localStorage.pccoeHow=1}catch{}");g.route(lambda u:'127.0.0.1' not in u,rt)
  g.on('console',lambda m:m.type in('error','warning') and print(m.type,m.text[:700]));g.on('pageerror',lambda e:print('ERR',str(e)[:500]))
  g.goto(f'http://127.0.0.1:{srv.server_port}/');# waits until the whole game is built (EARLY=1: only until the Play button works, use __early then)
  early=os.environ.get('EARLY');g.wait_for_function(("!document.getElementById('play').disabled" if early else "window.__ready")+"||/could not/.test(document.getElementById('play').textContent)",timeout=300000,polling=100)
  early or g.evaluate("__g.stop()")
  for i,v in enumerate(views):
    if v=="start":pass
    elif "js" in v:print("->",g.evaluate(v["js"] if not v["js"].startswith("@") else open(os.path.join(HERE,v["js"][1:])).read()))
    else:
      g.evaluate("""v=>{if(!document.getElementById('start').hidden)document.getElementById('play').click();if(v.t!=null)__g.setTime(v.t);if(v.q!=null)__g.setQ(v.q);if(v.m)__g.mode(v.m);Object.assign(__g.me,{x:v.x,y:v.y});if(v.h)__g.me.h=v.h;__g.me.yaw=Math.atan2(-(v.X-v.x),v.Y-v.y);__g.me.pitch=v.p||0}""",v)
    g.wait_for_timeout(v.get('w',4000) if v!='start' else 4000)
    g.screenshot(path=f'{OUT}/s{i}.png',timeout=120000)
  print(g.evaluate("window.__g?JSON.stringify(__g.R.info.render):'not ready'"));b.close()
