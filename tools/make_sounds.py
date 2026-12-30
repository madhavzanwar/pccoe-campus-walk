# Puts the CC0 recordings into one file: game/sounds/sounds.mp3, and the cut list game/sounds/list.js
# python3 tools/make_sounds.py <public/sounds folder of npm game-sound-effects@0.2.6> <folder with the five badminton hits>
import sys,os,json,subprocess,numpy as np
A,B=sys.argv[1:3];SR=44100;OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../game/sounds')
def load(f):return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout,np.float32).astype(float)
O,F,I,R='opengameart/','freesound/','impact-sounds/','rpg-audio/'
n=lambda p,L:[(p%i,) for i in L]
# name: list of (file, from second, to second). Names with * are long ones that go round and round
W={'*crowd':[(O+'crowd-1',.5,14)],'*rain':[(O+'rain-1',3.4,14)],'*crickets':[(O+'crickets-2',.6,10)],'*traffic':[(F+'traffic-3',.6,13)],
 'clapping':[(O+'applause-1',2,8)],'bird':n(O+'bird-%d',[1,2,3,4,5])+[(O+'forest-1',3,5.6),(O+'forest-1',7.6,10),(O+'forest-1',12.2,14)],'crow':[(O+'crow-1',)],'dog':n(O+'dog-%d',[1,2,4]),
 'road':n(I+'footstep_concrete_%03d',range(5)),'grass':[(I+'footstep_grass_%03d'%i,0,.24) for i in range(5)],'soil':[(I+'footstep_snow_%03d'%i,0,.22) for i in range(5)],'soft':n(I+'footstep_carpet_%03d',range(5)),'tiles':n(R+'footstep0%d',[0,1,3,5,7]),
 'open':n(R+'doorOpen_%d',[1,2]),'close':n(R+'doorClose_%d',[1,4]),'plates':n(O+'dishes-%d',[2,3,4])+n(F+'porcelain-%d',[1,2,3,4,5]),'steam':n(O+'hiss-%d',[1,3]),
 'punch':[(I+'impactPunch_medium_%03d'%i,0,.24) for i in range(4)],'wood':n(I+'impactWood_medium_%03d',[0,1,2]),'metal':n(I+'impactMetal_light_%03d',[0,1,3])+n(I+'impactMetal_medium_%03d',[0,2]),'weight':n(I+'impactPlate_heavy_%03d',[0,1,2]),
 'hand':n(O+'clap-%d',[1,2]),'racket':[(q,) for q in('player_hit_1','player_hit_2','player_hit_3','opponent_hit_1','opponent_hit_2')]}
gap=np.zeros(int(SR*.12));t=.3;out=[np.zeros(int(SR*.3))];L={}
for k,v in W.items():
  L[k.strip('*')]=l=[]
  for f,*c in v:
    x=load((B+'/'+f+'.wav') if '_hit_' in f else A+'/'+f+'.mp3')
    if c:x=x[int(c[0]*SR):int(c[1]*SR)]
    x=x-x.mean()
    if k[0]=='*':x*=10**(-20/20)/np.sqrt((x*x).mean())
    else:
      on=np.where(abs(x)>abs(x).max()*.03)[0];x=x[max(0,on[0]-60):on[-1]+400].copy();m=min(1324,len(x));r=np.sqrt(np.convolve(x*x,np.ones(m)/m,'same').max());x*=min(.25/r,.85/abs(x).max())
      a,b=min(50,len(x)//8),min(int(SR*(.25 if len(x)>SR else .03)),len(x)//3);x[:a]*=np.linspace(0,1,a);x[-b:]*=np.linspace(1,0,b)
    x=np.clip(x,-.95,.95);l.append([round(t,4),round(len(x)/SR,4)]);out+=[x,gap];t+=(len(x)+len(gap))/SR
a=np.concatenate(out).astype(np.float32);os.makedirs(OUT,exist_ok=True)
subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-map_metadata','-1','-c:a','libmp3lame','-b:a','72k','-ar','44100',OUT+'/sounds.mp3'],input=a.tobytes(),check=True)
open(OUT+'/list.js','w').write('// Made by tools/make_sounds.py: where each recording sits in sounds.mp3 [start second, length]. Sources in CREDITS.md\nexport const LIST='+json.dumps(L,separators=(',',':')).replace('"','')+';\n')
print(round(t,1),'s',os.path.getsize(OUT+'/sounds.mp3')//1024,'KB')
