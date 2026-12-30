# python3 tools/quiz_browser_test.py : runs quiz_browser_test.js, reloads the page to see that the 10 minutes stay, takes pictures (computer and 360 px phone)
import os,threading,http.server
from playwright.sync_api import sync_playwright
HERE=os.path.dirname(os.path.abspath(__file__));NM=os.environ.get('NODE_MODULES',HERE+'/../node_modules');GAME=HERE+'/../game';OUT=os.environ.get('OUT','/tmp/quiz');os.makedirs(OUT,exist_ok=True)
class Q(http.server.SimpleHTTPRequestHandler):
  def log_message(s,*a):pass
  def __init__(s,*a,**k):super().__init__(*a,directory=GAME,**k)
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),Q);threading.Thread(target=srv.serve_forever,daemon=True).start()
def rt(r):
  u=r.request.url.split('three@0.180.0/')
  if 'n8ao@' in r.request.url:r.fulfill(path=NM+'/n8ao/dist/N8AO.js',content_type='text/javascript')
  elif len(u)>1:r.fulfill(path=NM+'/three/'+u[1],content_type='text/javascript')
  else:r.abort()
def load(g):
  g.wait_for_function("window.__g||/could not/.test(document.getElementById('play').textContent)",timeout=200000)
  g.evaluate("__g.stop()");g.wait_for_timeout(1500);g.evaluate("document.getElementById('play').click()");g.wait_for_timeout(1500)
# sit at the desk, answer until the wanted screen
SIT="""async want=>{const G=__g,Q=G.mods.find(m=>m.quiz),s=Q.play[0],r=G.ROOMS.find(q=>q.id==='lib'),wait=ms=>new Promise(r=>setTimeout(r,ms));
if(G.match)G.endMatch();G.enter(r);G.me.x=s.x;G.me.y=s.y;G.startMatch(s);const press=t=>[...document.querySelectorAll('#quiz button')].find(b=>b.textContent.includes(t))?.click();
if(want!=='intro'){for(let n=0;n<40;n++){press('Start the quiz');press('Practice run');await wait(400);const q=Q.quiz.run[0];
  if(want==='geometry'){const k=Q.quiz.run.findIndex(q=>q.svg);if(k<0){G.endMatch();G.startMatch(s);continue}for(let i=0;i<k;i++){await wait(300);document.querySelectorAll('#quiz .qpick')[Q.quiz.run[i].right].click();await wait(100);while(Q.quiz.i===i){G.tick();await wait(200)}}}
  if(want==='easy'&&q.level!==0){G.endMatch();G.startMatch(s);continue}
  if(want==='result'){for(let i=0;i<10;i++){await wait(300);const x=Q.quiz.run[i];document.querySelectorAll('#quiz .qpick')[i<8?x.right:(x.right+1)%4].click();while(Q.quiz.run&&Q.quiz.i===i&&!document.querySelector('#quiz .qsum')){G.tick();await wait(200)}}}
  break}}
await wait(600);G.tick();G.tick();const c=document.querySelector('#quiz .qcard');return JSON.stringify({want,fits:c.scrollHeight<=c.clientHeight+1&&c.scrollWidth<=c.clientWidth+1,small:[...c.querySelectorAll('button')].filter(b=>b.offsetHeight<44||b.offsetWidth<44).length})}"""
with sync_playwright() as p:
  b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
  def page(**k):
    g=b.new_page(**k);g.add_init_script("try{localStorage.pccoeHow=1}catch{}");g.route(lambda u:'127.0.0.1' not in u,rt)
    g.on('console',lambda m:m.type=='error' and print(m.type,m.text[:500]));g.on('pageerror',lambda e:print('ERR',str(e)[:500]))
    g.goto(f'http://127.0.0.1:{srv.server_port}/');load(g);return g
  def shot(g,name):g.screenshot(path=f'{OUT}/{name}.png',timeout=120000)
  def pics(g,pre,wants):
    for w in wants:print(g.evaluate(SIT,w));shot(g,pre+w)
  if os.environ.get('ONLY')!='pictures':
    g=page(viewport={'width':1100,'height':680});print(g.evaluate(open(HERE+'/quiz_browser_test.js').read()))
    g.reload();load(g)
    print('after reload:',g.evaluate("""(async()=>{const G=__g,{bag}=await import('/fun/talk.js'),Q=G.mods.find(m=>m.quiz),s=Q.play[0],c=bag.coins;G.enter(G.ROOMS.find(q=>q.id==='lib'));G.startMatch(s);
      const t=document.querySelector('#quiz .qcard').textContent;const ok=/Coins again in \\d+ min/.test(t)&&!t.includes('Start the quiz')&&t.includes('Your best: 100')&&c===bag.coins;G.endMatch();return JSON.stringify({waitStillThere:ok,coins:bag.coins,text:t.slice(-120)})})()"""))
    g.close()
  g=page(viewport={'width':1100,'height':680})
  g.evaluate("(()=>{const G=__g;G.enter(G.ROOMS.find(q=>q.id==='lib'));const s=G.mods.find(m=>m.quiz).play[0];G.me.x=s.x-.6;G.me.y=s.y-1.6;G.me.yaw=-.3;G.me.pitch=-.12;for(let i=0;i<12;i++)G.tick()})()");g.wait_for_timeout(2500);g.evaluate("__g.tick()");shot(g,'desk')
  pics(g,'pc_',['intro','easy','geometry','result']);g.close()
  g=page(viewport={'width':360,'height':640},has_touch=True,is_mobile=True);pics(g,'phone_',['intro','easy','geometry','result']);g.close()
  g=page(viewport={'width':740,'height':360},has_touch=True,is_mobile=True);pics(g,'side_',['geometry']);g.close()
  b.close()
