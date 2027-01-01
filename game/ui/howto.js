// "How to play": four short lines for a new player, shown once when Play is pressed the first time. Can be skipped.
import {$,el} from './store.js';
import {room} from '../net/room.js';
const KEY='pccoeHow',seen=()=>{try{return localStorage[KEY]==='1'}catch{return true}},done=()=>{try{localStorage[KEY]='1'}catch{}};
const touch=matchMedia('(pointer:coarse)').matches;
const LINES=[
 ['Move',touch?'Put your thumb on the left part of the screen to walk. Drag on the right part to look around.':'W A S D: walk. Shift: faster. Drag with the mouse: look around. L: lock the mouse, Esc: free it. A gamepad works too. 1, 2, 3: walk, scooter, drone. Tab / Shift+Tab: move between buttons. Enter or Space: press. W, A, S, D or Esc: return to the game when no menu is open.'],
 ['Do things',touch?'Tap the blue button at doors, people, food and games.':'Press E, or the blue button, at doors, people, food and games.'],
 ['Get in','All gates are open. Only Gate 3 asks for an ID card. On a scooter every gate wants a helmet. The general store near the roundabout sells both.'],
 ['Earn coins','You start with 150 coins. Open Jobs to earn more. Open the map to find any place. The Central library has a maths quiz.']];
const D=el('dialog.panel.howto',{'aria-label':'How to play'},el('header',{},el('h2',{},'How to play')),el('div.body',{},el('ol',{},LINES.map(([a,b])=>el('li',{},el('b',{},a),el('span',{},b)))),el('button.go',{type:'button',onclick:()=>D.close()},'Start walking')));
D.addEventListener('close',()=>{done();$('c').focus()});D.addEventListener('keydown',e=>{e.stopPropagation()});document.body.append(D);
export const howto=()=>{if(!D.open)D.showModal()};
// not over a game with a friend, and not over another screen
$('play').addEventListener('click',()=>{if(!seen()&&!room.open&&!location.hash.startsWith('#room=')&&!document.querySelector('dialog[open]'))howto()});
room.on('start',()=>{if(D.open)D.close()});
