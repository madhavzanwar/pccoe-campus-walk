import asyncio,sys,json,os
from playwright.sync_api import sync_playwright
import http.server,threading,functools
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
class Q(http.server.SimpleHTTPRequestHandler):
  def log_message(s,*a):pass
  def __init__(s,*a,**k):super().__init__(*a,directory=ROOT+'/game',**k)
srv=http.server.ThreadingHTTPServer(('127.0.0.1',8123),Q);threading.Thread(target=srv.serve_forever,daemon=True).start()
views=json.loads(sys.argv[1])
def rt(r):
  u=r.request.url.split('three@0.180.0/')
  if len(u)>1:r.fulfill(path=ROOT+'/node_modules/three/'+u[1],content_type='text/javascript')
  else:r.abort()
with sync_playwright() as p:
  b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
  g=b.new_page(viewport={'width':1100,'height':680});g.route(lambda u:'127.0.0.1' not in u,rt)
  g.on('console',lambda m:m.type in('error','warning') and print(m.type,m.text[:300]));g.on('pageerror',lambda e:print('ERR',str(e)[:500]))
  g.goto('http://127.0.0.1:8123/');g.wait_for_function("window.__g||/could not/.test(document.getElementById('play').textContent)",timeout=200000)
  g.evaluate("__g.stop();__g.R.setAnimationLoop&&0")
  for i,v in enumerate(views):
    if v=="start":pass
    elif "js" in v:print("->",g.evaluate(v["js"] if not v["js"].startswith("@") else open(ROOT+"/tools/"+v["js"][1:]).read()))
    else:
      g.evaluate("""v=>{if(!document.getElementById('start').hidden)document.getElementById('play').click();if(v.t!=null)__g.setTime(v.t);if(v.q!=null)__g.setQ(v.q);if(v.m)__g.mode(v.m);Object.assign(__g.me,{x:v.x,y:v.y});if(v.h)__g.me.h=v.h;__g.me.yaw=Math.atan2(-(v.X-v.x),v.Y-v.y);__g.me.pitch=v.p||0}""",v)
    g.wait_for_timeout(v.get('w',4000) if v!='start' else 4000)
    g.screenshot(path=ROOT+f'/tools/s{i}.png',timeout=120000)
  print(g.evaluate("JSON.stringify(__g.R.info.render)"));b.close()
