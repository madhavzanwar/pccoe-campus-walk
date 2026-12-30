// Reads people.bin and athletes.bin, made by tools/pack_people.py (the layout is told there).
// Gives a list of people; pos, nor, uv, idx, si, sw, anim are ready number arrays.
const T={b:Int8Array,B:Uint8Array,h:Int16Array,H:Uint16Array};
export async function loadPack(url){
  const r=await fetch(url);if(!r.ok)throw Error(url+' '+r.status);let buf=await r.arrayBuffer();
  const m=new Uint8Array(buf,0,2);// some servers unzip on the way, then the gzip mark is gone
  if(m[0]===31&&m[1]===139)buf=await new Response(new Blob([buf]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
  let p=4+new DataView(buf).getUint32(0,true);
  return JSON.parse(new TextDecoder().decode(new Uint8Array(buf,4,p-4))).map(d=>{
    for(const[k,c,n,row]of d.bin){const A=T[c],size=n*A.BYTES_PER_ELEMENT;let b=new Uint8Array(buf,p,size);p+=size;
      if(A.BYTES_PER_ELEMENT===2){const t=new Uint8Array(size);for(let i=0;i<n;i++){t[i*2]=b[i];t[i*2+1]=b[n+i]}b=t}else b=b.slice();
      const a=new A(b.buffer);if(row)for(let i=row;i<n;i++)a[i]+=a[i-row];d[k]=a}
    delete d.bin;return d})}
