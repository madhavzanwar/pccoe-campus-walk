import {DurableObject} from 'cloudflare:workers';
import {Board} from './board.js';

export class CampusBoard extends DurableObject {
  board = new Board();
  fetch(request) { return this.board.handle(request) }
}

export default {
  fetch(request, env) {
    if (new URL(request.url).pathname !== '/api/campus') return new Response('Not found',{status:404});
    return env.CAMPUS.getByName('pccoe').fetch(request);
  }
};
