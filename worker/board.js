import {publicAreas, activities, nickname, maxTime} from '../game/social/rules.js';

const reply = (body, status=200) => Response.json(body, {status, headers:{'Cache-Control':'no-store'}});
const lease = 75_000;

// Only current presence is kept in memory. Losing this instance clears the board.
export class Board {
  rows = new Map();
  limits = new Map();
  async handle(request, now=Date.now()) {
    const method = request.method;
    if (method !== 'GET') {
      if (!['POST','PATCH','DELETE'].includes(method)) return reply(null,405);
      if (request.headers.get('Origin') !== new URL(request.url).origin) return reply(null,403);
      if (request.headers.get('Content-Type') !== 'application/json') return reply(null,415);
      const length = Number(request.headers.get('Content-Length'));
      if (length <= 0 || length > 512 || !Number.isInteger(length)) return reply(null,413);
    }
    const body = method==='GET' ? null : await request.json().catch(()=>null);
    for (const [id,row] of this.rows) if (row.until <= now) this.rows.delete(id);
    for (const [key,limit] of this.limits) if (limit.until <= now) this.limits.delete(key);
    if (method !== 'GET') {
      const id = body?.key;
      if (typeof id !== 'string' || !/^[a-f0-9]{36}$/.test(id)) return reply(null,400);
      if (method==='DELETE') {
        this.rows.delete(id);
        return reply({removed:true});
      }
      if (method==='PATCH') {
        const row = this.rows.get(id);
        if (!row) return reply(null,410);
        row.until = Math.min(row.end, now + lease);
      } else {
        const {area,name,activity} = body;
        if (Object.keys(body).length!==4 || !publicAreas.includes(area) ||
            typeof name!=='string' || nickname(name)!==name ||
            !Number.isInteger(activity) || !activities[activity] || (!name && activity!==0)) return reply(null,400);
        // A short burst limit for creation only. Campus networks can share an address.
        const source = request.headers.get('CF-Connecting-IP') || 'local';
        const limit = this.limits.get(source) || {count:0,until:now+60000};
        if (limit.count>=40 || this.limits.size>=1024 || this.rows.size>=200) return reply(null,429);
        if (this.rows.has(id)) return reply(null,409);
        limit.count++;
        this.limits.set(source,limit);
        this.rows.set(id,{area,name,activity,end:now+maxTime,until:now+lease});
      }
    }
    const groups = new Map();
    for (const {area,name,activity} of this.rows.values()) {
      const group = groups.get(area) || {area,count:0,people:[]};
      group.count++;
      if (name) group.people.push({name,activity});
      groups.set(area,group);
    }
    return reply([...groups.values()].sort((a,b)=>b.count-a.count || a.area-b.area));
  }
}
