# Makes game/sounds/hato.mp3, the funny horn of the shop: "pom pom", then a shouting voice through a small megaphone, with a short echo.
# The voice is Piper (pip install piper-tts) with the hi_IN-rohan-medium model from huggingface.co/rhasspy/piper-voices (not kept here):
#   echo "जल्दी वहाँ से हटो!" | piper -m hi_IN-rohan-medium.onnx -f voice.wav --length-scale 0.8
#   python3 tools/make_hato.py voice.wav
import sys,os,subprocess,numpy as np
from scipy import signal
SR=44100;OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../game/sounds/hato.mp3')
def load(f,rate=1):return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-af',f'aresample={SR},asetrate={int(SR*rate)},aresample={SR}','-ac','1','-f','f32le','-'],capture_output=True,check=True).stdout,np.float32).astype(float)
def fade(x,a=.005,b=.02):
  a,b=int(a*SR),int(b*SR);x[:a]*=np.linspace(0,1,a);x[-b:]*=np.linspace(1,0,b);return x
v=load(sys.argv[1],1.12)# a little higher and quicker
on=np.where(abs(v)>abs(v).max()*.03)[0];v=v[max(0,on[0]-200):on[-1]+800]
v=signal.sosfilt(signal.butter(3,[420,4200],'band',fs=SR,output='sos'),v)
v=fade(np.tanh(3.2*v/abs(v).max())*.9)
def pom(f,s):
  t=np.arange(int(s*SR))/SR;x=sum(np.sin(2*np.pi*f*k*t)/k**.9 for k in range(1,9))+sum(np.sin(2*np.pi*f*1.26*k*t)/k**.9 for k in range(1,9))
  return fade(np.tanh(1.5*x/abs(x).max())*.6,.008,.025)
gap=lambda s:np.zeros(int(s*SR))
a=np.concatenate([pom(392,.13),gap(.05),pom(330,.17),gap(.07),v,gap(.28)])
e=a.copy();d=int(.11*SR)
for n,g in((1,.28),(2,.1)):e[n*d:]+=g*a[:-n*d]
e=fade(e,.002,.08);e*=10**(-2/20)/abs(e).max()
subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-map_metadata','-1','-c:a','libmp3lame','-b:a','64k',OUT],input=e.astype(np.float32).tobytes(),check=True)
x=load(OUT);print(round(len(x)/SR,2),'s',os.path.getsize(OUT),'bytes, peak',round(20*np.log10(abs(x).max()),1),'dB, rms',round(20*np.log10(np.sqrt((x*x).mean())),1),'dB, clipped samples',int((abs(x)>=.999).sum()))
