"""Checks retained graphics resources while cycling the actual game effects setup.
Requires local three@0.180.0, n8ao@2.1.2 and Python Playwright.
"""
import argparse,json,threading,http.server,functools,subprocess
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
parser=argparse.ArgumentParser(description=__doc__)
parser.add_argument('--chrome')
parser.add_argument('--software',action='store_true',help='Allow SwiftShader for resource counts, never FPS')
parser.add_argument('--baseline',help='Optional Git ref to compare with the current setup')
args=parser.parse_args()
class Q(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
 def __init__(self,*a,**k):super().__init__(*a,directory=str(root/'game'),**k)
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),Q);threading.Thread(target=srv.serve_forever,daemon=True).start()
with sync_playwright() as p:
 launch={'headless':True}
 if args.chrome:launch['executable_path']=args.chrome
 else:launch['channel']='chrome'
 if args.software:launch['args']=['--use-angle=swiftshader','--enable-unsafe-swiftshader']
 b=p.chromium.launch(**launch)
 sources=[('current',(root/'game/game.js').read_text())]
 if args.baseline:sources.insert(0,('baseline',subprocess.check_output(['git','show',args.baseline+':game/game.js'],cwd=root,text=True)))
 for name,source in sources:
  g=b.new_page(viewport={'width':128,'height':72});errors=[];g.on('pageerror',lambda e:errors.append(str(e)))
  def route(r):
   u=r.request.url
   if u.endswith('/isolate'):r.fulfill(body='<script type="importmap">{"imports":{"three":"/local-three/build/three.module.js","three/addons/":"/local-three/examples/jsm/","three/examples/jsm/":"/local-three/examples/jsm/","n8ao":"/local-n8ao","postprocessing":"/pp-stub.js"}}</script>',content_type='text/html')
   elif '/local-three/' in u:r.fulfill(path=str(root/'node_modules/three'/u.split('/local-three/')[1]),content_type='text/javascript')
   elif '/local-n8ao' in u:r.fulfill(path=str(root/'node_modules/n8ao/dist/N8AO.js'),content_type='text/javascript')
   else:r.continue_()
  g.route('**/*',route);g.goto(f'http://127.0.0.1:{srv.server_port}/isolate')
  code=source.split('// picture quality\n')[1].split("addEventListener('resize',size);")[0]
  result=g.evaluate('''async code=>{const THREE=await import('three'),{EffectComposer}=await import('three/addons/postprocessing/EffectComposer.js'),{RenderPass}=await import('three/addons/postprocessing/RenderPass.js'),{ShaderPass}=await import('three/addons/postprocessing/ShaderPass.js'),{OutputPass}=await import('three/addons/postprocessing/OutputPass.js'),{SMAAPass}=await import('three/addons/postprocessing/SMAAPass.js'),{UnrealBloomPass}=await import('three/addons/postprocessing/UnrealBloomPass.js'),{N8AOPass}=await import('n8ao'),{GRADE}=await import('/look.js'),{safeGlow}=await import('/safe.js');
const R=new THREE.WebGLRenderer(),scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(68,1,.1,100),sun=new THREE.DirectionalLight(),blades={userData:{level(){}}},$=()=>({});scene.add(sun,new THREE.HemisphereLight());cam.position.z=5;scene.add(new THREE.Mesh(new THREE.BoxGeometry(),new THREE.MeshStandardMaterial()));
return await eval('(async()=>{'+code+`;const wait=()=>new Promise(r=>requestAnimationFrame(()=>setTimeout(r,0)));const out=[];for(let i=0;i<6;i++){for(const q of[0,1,2]){setQ(q);await wait();comp.render();await wait()}out.push({...R.info.memory,programs:R.info.programs.length})}return out})()`)}''',code)
  print(name,json.dumps(result),errors,flush=True)
  assert not errors,errors
  if name=='current':
   assert len({r['textures'] for r in result[1:]})==1,result
   assert len({r['programs'] for r in result[1:]})==1,result
  g.close()
 b.close()
print('PASS: retained effects textures and programs stay flat across six quality cycles.')
srv.shutdown()
