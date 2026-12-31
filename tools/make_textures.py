# Makes the road, paving and wall paint pictures of the game, each with the normal map (small bumps) of the same surface.
#   uv run --no-project --with numpy --with pillow python tools/make_textures.py [asphalt paver plaster]
# Everything is computed here, no photo is used. All pictures repeat without a seam: noise is made with an FFT, and lines and stones wrap round the edge.
# Seen on photos of the campus: yellow-tan square tiles of two bars each, turned by a quarter from tile to tile, with dust in the joints (Nov 2026);
# worn grey-brown roads with thin cracks (Jan 2023); smooth wall paint (Apr 2026). The sizes in metres are guesses from things next to them.
import os,sys,numpy as np
from PIL import Image
OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../game/')
N=1024
def noise(rng,big,small,slope=1.,n=N,sx=1,sy=1):
  """Soft noise that repeats, from -3 to 3 or so. big, small = size of its spots in pixels; sx, sy stretch it; slope: higher = softer."""
  f=np.fft.fftfreq(n);r=np.hypot(f[None,:]*sx,f[:,None]*sy);r[0,0]=1
  a=np.where((r>=1/big)&(r<=1/small),r**-slope,0);a[0,0]=0
  z=np.fft.ifft2(np.fft.fft2(rng.standard_normal((n,n)))*a).real;return z/z.std()
def step(a,b,x):t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)
def blur(z,s):
  f=np.fft.fftfreq(z.shape[0]);return np.fft.ifft2(np.fft.fft2(z)*np.exp(-2*(np.pi*s)**2*(f[None,:]**2+f[:,None]**2))).real
def crack(rng,x,y,a,length,wild=.22,width=(.6,1.3),fork=.004):
  """A thin crack that wanders and forks. Returns how much of each pixel it covers."""
  m=np.zeros((N,N));todo=[(x,y,a,length)]
  while todo:
    x,y,a,left=todo.pop();home=a;total=left
    while left>0:
      a+=rng.normal(0,wild)+(home-a)*.12;x+=np.cos(a);y+=np.sin(a);left-=1
      w=(width[0]+(width[1]-width[0])*rng.random())*min(1,left/total*3+.25)
      i,j=int(np.floor(x)),int(np.floor(y))
      for q in(-1,0,1):
        for p in(-1,0,1):
          k=(j+q)%N,(i+p)%N;m[k]=max(m[k],np.clip(w+.35-np.hypot(i+p-x,j+q-y),0,1))
      if rng.random()<fork:todo.append((x,y,a+rng.choice([-1,1])*rng.uniform(.5,1.1),left*.4))
  return m
def save(name,rgb,h,mean,limit,bump,nlimit,small=512):
  """rgb = colours near 1, h = height in pixels, mean = wanted average colour (linear light), limits = biggest file in kB"""
  lin=rgb*(np.array(mean)/rgb.mean((0,1)))
  srgb=np.where(lin<.0031308,lin*12.92,1.055*np.clip(lin,1e-6,1)**(1/2.4)-.055)
  pic=Image.fromarray((np.clip(srgb,0,1)*255+.5).astype(np.uint8))
  # the red and green of a normal map are the slopes; green points up in the picture
  dx=(np.roll(h,-1,1)-np.roll(h,1,1))/2*bump;dy=(np.roll(h,-1,0)-np.roll(h,1,0))/2*bump
  v=np.dstack([-dx,dy,np.ones_like(h)]);k=N//small;v=v.reshape(small,k,small,k,3).mean((1,3));v/=np.linalg.norm(v,axis=2,keepdims=True)
  nor=Image.fromarray(((v*.5+.5)*255+.5).astype(np.uint8))
  for im,f,kb in((pic,name,limit),(nor,name.split('.')[0]+'_n.jpg',nlimit)):
    for q in range(94,30,-2):
      im.save(OUT+f,quality=q,**({'method':6}if f.endswith('webp')else{'optimize':True,'subsampling':0 if'_n'in f else 2}))
      if os.path.getsize(OUT+f)<=kb*1000:break
    print(f,im.size,'quality',q,os.path.getsize(OUT+f)//1000,'kB, mean',np.asarray(im).mean((0,1)).round())
def tint(v,warm):return v[...,None]*np.stack([1+warm,np.ones_like(warm),1-warm*1.4],-1)

def asphalt():# 9 m wide
  g=np.random.default_rng(11)
  grit=noise(g,5,2,.2);stones=step(1.1,2.3,noise(g,7,2.6,.2));soft=noise(g,420,24,1.5);worn=noise(g,60,8,1.)
  cr=np.zeros((N,N))
  for x,y,a,l in((90,300,.35,330),(610,90,1.9,260),(720,760,-.5,300),(300,820,1.2,170),(930,500,2.6,150),(480,470,.9,280)):cr=np.maximum(cr,crack(g,x,y,a,l))
  pits=step(1.7,2.6,noise(g,9,3,.3))
  dust=step(.2,1.8,noise(g,300,12,1.25))# pale dust that lies in flat spots
  v=1+.13*grit+.38*stones+.05*soft+.045*worn-.4*pits-.75*blur(cr,.6)+.08*dust
  warm=.035+.012*soft+.035*dust
  save('asphalt.webp',tint(np.clip(v,.2,2),warm),grit*.3+stones*.9-pits*1.2-cr*1.6+worn*.25,(.200,.180,.150),295,.6,49)# a little warm, because the sky makes the road look blue
def paver():# 2.4 m wide: 8 x 8 tiles of 30 cm, each with two bars
  g=np.random.default_rng(5);T=8;c=N//T
  y,x=np.mgrid[0:N,0:N].astype(float);wob=noise(g,60,10,1.2)*.5;wob2=noise(g,60,10,1.2)*.5
  X=(x+wob+.5)%N;Y=(y+wob2+.5)%N;i=(X//c).astype(int)%T;j=(Y//c).astype(int)%T;u=X%c;v=Y%c
  turn=(i+j)%2==1;a=np.where(turn,v,u);b=np.where(turn,u,v);bar=(a>=c/2).astype(int);a2=a%(c/2)
  edge=np.minimum(np.minimum(u,c-u),np.minimum(v,c-v));groove=np.where(bar==1,a2,c/2-a2)
  joint=1-step(1.2,3.4,edge);line=1-step(.4,2.6,groove)
  key=(j*T+i)*2+bar;shade=np.clip(g.normal(0,1,T*T*2),-1.4,1.4)[key]*.045+np.clip(g.normal(0,1,T*T),-1.4,1.4)[j*T+i]*.045;hue=g.normal(0,.022,T*T)[j*T+i]
  grain=noise(g,5,2,.3);soft=noise(g,300,30,1.4);dirt=step(.3,2.,noise(g,140,8,1.3))
  near=np.minimum(edge,groove*1.4);dusty=np.exp(-near/7.)*(.5+.5*step(-1,1,noise(g,90,10,1.2)))
  chips=step(1.9,2.7,noise(g,16,4,.8))*np.exp(-near/9.)
  val=(1+shade+.045*grain+.045*soft-.13*dirt+.1*dusty)*(1-.6*joint)*(1-.36*line)*(1-.25*chips)
  w=hue+.02*soft-.10*dusty-.06*dirt-.07*joint# dust is greyer than the tile
  rgb=np.stack([val*(1+w),val*(1+.15*w),val*(1-1.5*w)],-1)
  h=-4.*(1-step(.5,6,edge))-2.*(1-step(0,5,groove))+.25*grain+.5*soft-1.2*chips+g.normal(0,.5,T*T)[j*T+i]*step(3,7,edge)
  save('paver.webp',np.clip(rgb,.05,3),h,(.335,.240,.150),172,.55,38)
def plaster():# 4 m wide
  g=np.random.default_rng(23);x=np.arange(N)[None,:]
  # the paint roller leaves faint upright bands of 25 cm; their edges wander a little
  k=16;wx=(x+noise(g,500,90,1.4)*5)%N;band=g.normal(0,1,k)[(wx//(N/k)).astype(int)%k];lap=np.exp(-((wx%(N/k))/3.)**2)
  roll=noise(g,40,3,.7,sx=1,sy=5);skin=noise(g,7,2.5,.4);soft=noise(g,520,60,1.5)
  cr=np.zeros((N,N))
  for a,b,t,l in((200,120,1.4,300),(700,560,.25,240),(520,880,2.2,150)):cr=np.maximum(cr,crack(g,a,b,t,l,.3,(.2,.6),.006))
  v=1+.006*blur(band,1.5)+.010*lap+.006*roll+.006*skin+.012*soft-.12*blur(cr,.6)
  save('plaster.jpg',np.clip(tint(v,.003*soft),.3,1.18),skin*.10+roll*.12+lap*.4-cr*.8+noise(g,260,50,1.3)*1.2,(.843,.845,.838),33,.5,22)
for f in sys.argv[1:]or['asphalt','paver','plaster']:{'asphalt':asphalt,'paver':paver,'plaster':plaster}[f]()
