// No device, account, network or real coordinates required.
import assert from 'node:assert/strict';
import {Board} from '../worker/board.js';
import {areas, areaAt} from '../game/social/atlas.js';
import {publicAreas,maxTime} from '../game/social/rules.js';

const board=new Board(), origin='https://campus.example';
let now=0;
function send(method='GET',data,site=origin) {
  const body=JSON.stringify(data);
  const headers={Origin:site,'Content-Type':'application/json','Content-Length':String(Buffer.byteLength(body||''))};
  return board.handle(new Request(origin+'/api/campus',{method,body,headers}),now);
}
const key='1'.repeat(36),other='2'.repeat(36);
const pin={key,area:1,name:'Asha',activity:3};
for (const [id,[,x,y]] of areas.entries()){
  if(id>=15)continue;
  const point={latitude:18.6528+y/110700,longitude:73.7621+x/105510,accuracy:10};
  assert.equal(areaAt(point),id);
  assert.equal(areaAt({...point,accuracy:200}),-1);
}
assert.equal(areaAt({latitude:19,longitude:74,accuracy:8}),-1);
assert.deepEqual(publicAreas.map(i=>areas[i][0]).filter(s=>s.includes('Hostel')),[]);
assert.equal((await send('POST',pin,'https://other.example')).status,403);
for(const bad of [{area:12},{area:13},{area:14},{area:18},{area:-1},{area:'0'},{latitude:12},{activity:6},{name:''},{name:'<tag>'},{name:'x'.repeat(19)},{key:'short'}]){
  assert.equal((await send('POST',{...pin,...bad})).status,400);
}
assert.equal((await send('POST',pin)).status,200);
assert.equal((await send('POST',pin)).status,409);
assert.equal((await send('POST',{key:other,area:1,activity:0,name:''})).status,200);
const publicList=await send();
assert.equal(publicList.headers.get('Cache-Control'),'no-store');
assert.deepEqual(await publicList.json(),[{area:1,count:2,people:[{name:'Asha',activity:3}]}]);
await send('DELETE',{key:other});
assert.equal((await (await send()).json())[0].count,1);
now=76000;
assert.equal((await send('PATCH',{key})).status,410);
assert.deepEqual(await (await send()).json(),[]);
now=100000;
await send('POST',pin);
for(let i=0;i<maxTime-25000;i+=25000){
  now+=25000;
  assert.equal((await send('PATCH',{key})).status,200);
}
now=100000+maxTime;
assert.equal((await send('PATCH',{key})).status,410);
assert.deepEqual(await (await send()).json(),[]);
console.log('Campus areas, validation, anonymity, withdrawal and expiry passed');
