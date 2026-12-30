#!/usr/bin/env python3
"""Small binary form of the people: game/people.bin and game/athletes.bin (no loss, read by game/pack.js).
  python3 tools/pack_people.py unpack   writes game/*.json from the .bin files (to edit them)
  python3 tools/pack_people.py pack     writes game/*.bin from the .json files and removes the .json
The file is gzip of: 4 bytes header length, JSON header (everything but the number arrays), then the arrays.
Two-byte arrays are stored as all low bytes then all high bytes; DELTA arrays as the difference from the row before."""
import sys,os,json,gzip,base64,struct,array
G=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','game')
# name: (array type code, numbers in one row (0 = bones*12), delta)
A={'pos':('h',4,1),'nor':('b',4,1),'uv':('H',2,1),'idx':('H',1,1),'si':('B',4,0),'sw':('B',4,0),'anim':('H',0,1)}
def wrap(v,c):
  bits=8 if c in 'bB' else 16;v&=(1<<bits)-1
  return v-(1<<bits) if c in 'bh' and v>>(bits-1) else v
def pack(name):
  d=json.load(open(f'{G}/{name}.json'));head=[];blobs=b''
  for x in d:
    bins=[]
    for k,(c,row,delta) in A.items():
      a=array.array(c,base64.b64decode(x.pop(k)));row=row or x['nb']*12;n=len(a)
      if delta:
        for i in range(n-1,row-1,-1):a[i]=wrap(a[i]-a[i-row],c)
      b=a.tobytes()
      if a.itemsize==2:b=b[0::2]+b[1::2]
      blobs+=b;bins.append([k,c,n,row if delta else 0])
    head.append({**x,'bin':bins})
  h=json.dumps(head,separators=(',',':')).encode()
  open(f'{G}/{name}.bin','wb').write(gzip.compress(struct.pack('<I',len(h))+h+blobs,9,mtime=0));os.remove(f'{G}/{name}.json')
def unpack(name):
  s=gzip.decompress(open(f'{G}/{name}.bin','rb').read());p=4+struct.unpack('<I',s[:4])[0];d=json.loads(s[4:p])
  for x in d:
    for k,c,n,row in x.pop('bin'):
      a=array.array(c);size=n*a.itemsize;b=s[p:p+size];p+=size
      if a.itemsize==2:t=bytearray(size);t[0::2]=b[:n];t[1::2]=b[n:];b=bytes(t)
      a.frombytes(b)
      if row:
        for i in range(row,n):a[i]=wrap(a[i]+a[i-row],c)
      x[k]=base64.b64encode(a.tobytes()).decode()
  json.dump(d,open(f'{G}/{name}.json','w'),separators=(',',':'))
if __name__=='__main__':
  for n in ('people','athletes'):{'pack':pack,'unpack':unpack}[sys.argv[1]](n)
