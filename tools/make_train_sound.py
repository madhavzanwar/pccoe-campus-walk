# Puts three real CC0 train recordings into one small file: game/sounds/train.mp3, and the cut list game/sounds/train.js
# python3 tools/make_train_sound.py <folder with 474977.mp3 455774.mp3 799291.mp3 from freesound.org>
import sys,os,json,subprocess,numpy as np
A=sys.argv[1];SR=44100;OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../game/sounds')
def load(f,eq='anull'):return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f'{A}/{f}.mp3','-af',eq,'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout,np.float32).astype(float)
def loop(x,a,l,fade):
    # the end of the piece melts into what stood just before its start, so that it goes round without a jump
    s,n,m=int(a*SR),int(l*SR),int(fade*SR);y=x[s:s+n].copy();k=np.linspace(0,np.pi/2,m);y[-m:]=y[-m:]*np.cos(k)+x[s-m:s]*np.sin(k);return y
def level(y,rms,top=.9):y=y-y.mean();y*=rms/np.sqrt((y*y).mean());return np.tanh(y/top)*top
P={ # wheels over the rail joints, recorded on the track: ta-dak ... ta-dak
 'joints':(level(loop(load('474977','highpass=f=55,equalizer=f=1800:t=q:w=.8:g=4'),.5,2*4.3846,.03),.13),True),
 # a heavy train going past, close by
 'roll':(level(loop(load('455774','highpass=f=45,equalizer=f=70:t=q:w=1:g=-6,equalizer=f=1500:t=q:w=.7:g=6'),16,15,1.2),.13),True),
 'horn':(level(load('799291','highpass=f=90')[int(.1*SR):],.16),False)}
t=.3;out=[np.zeros(int(SR*.3))];L={}
for k,(y,go) in P.items():
    if go:n=int(.06*SR);L[k]=[round(t+.06,4),round(len(y)/SR,4)];y=np.concatenate([y[-n:],y,y[:n]])  # a little of the next round on both sides
    else:
        n=int(.25*SR);y[:400]*=np.linspace(0,1,400);y[-n:]*=np.linspace(1,0,n);L[k]=[round(t,4),round(len(y)/SR,4)]
    out+=[y,np.zeros(int(SR*.12))];t+=len(y)/SR+int(SR*.12)/SR
a=np.concatenate(out).astype(np.float32)
subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-map_metadata','-1','-c:a','libmp3lame','-b:a','80k',OUT+'/train.mp3'],input=a.tobytes(),check=True)
open(OUT+'/train.js','w').write('// Made by tools/make_train_sound.py: where each train recording sits in train.mp3 [start second, length]. Sources in CREDITS.md\nexport const TRAIN='+json.dumps(L,separators=(',',':'))+';\n')
print(L,os.path.getsize(OUT+'/train.mp3')//1024,'KB')
