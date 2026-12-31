// The "Play with a friend" screen: make a room or type a code, choose a game, send short ready-made phrases.
// All the talking to the other browser is in net/room.js. Names and texts from the friend are only ever shown as plain text.
import {store as S,save,$,el,icon} from './store.js';
import {room,cleanCode} from '../net/room.js';
const GAMES=[['badminton','Badminton'],['tt','Table tennis'],['carrom','Carrom']],playing=()=>$('start').hidden;let mute=false,view='home',word='',typed='',asleep=0;
const D=el('dialog.panel.friends',{'aria-label':'Play with a friend'}),body=el('div.body'),head=el('h2',{},'Play with a friend');D.append(el('header',{},head,el('button.sq',{'aria-label':'Close',onclick:()=>D.close()},icon('close'))),body);document.body.append(D);
D.addEventListener('click',e=>{if(e.target===D)D.close()});D.addEventListener('keydown',e=>e.stopPropagation());D.addEventListener('close',()=>{if(playing())$('c').focus()});
const open=()=>{const G=window.__g;for(const k in G?.key||{})G.key[k]=0;draw();if(!D.open){for(const d of document.querySelectorAll('dialog[open]'))d.close();D.showModal()}};
const P=(t,c='lead')=>el('p.'+c,{},t),btn=(t,f,go)=>el('button'+(go?'.go':''),{type:'button',onclick:f},t),bad=()=>word?el('p.bad',{role:'alert'},word):null;
const nick=()=>{const i=el('input',{id:'fname',value:S.name,maxLength:14,autocomplete:'off',spellcheck:false,placeholder:'Nickname',oninput(){S.name=i.value.replace(/[^\p{L}\p{N} _.-]/gu,'').slice(0,14);save();$('name').value=S.name}});return el('div.fld',{},el('label',{htmlFor:'fname'},'Your nickname'),i,el('small',{},'Your friend sees this. Do not use your real name or roll number.'))};
const make=async()=>{word='';view='wait';draw();try{await room.make()}catch(e){word=e.message;view='home'}draw()};
const join=async()=>{if(cleanCode(typed).length!==5){word='The code has 5 letters.';return draw()}word='';view='joining';draw();for(let k=0;;k++)try{await room.join(typed);clean();break}catch(e){if(e.why==='offline'&&!k&&view==='joining'){await new Promise(r=>setTimeout(r,1200));if(view==='joining')continue;return}/* a page that is still loading can miss the first answer: one more try */word=e.message;view='join';break}draw()};
const clean=()=>{if(location.hash.startsWith('#room='))history.replaceState(null,'',location.pathname+location.search)};
const screens={
  home:()=>[P('You both open the game, each on your own phone or computer.'),nick(),bad(),el('div.two',{},btn('Make a room',make,1),btn('Join a room',()=>{word='';view='join';draw();$('fcode')?.focus()}))],
  wait:()=>room.code?[P(room.local?'You play from your own computer, so send your friend the code, not a link. Your friend starts the game too, presses "Play with a friend", then "Join a room", and types this code.':'Tell your friend this code, or send the link.'),el('div.code',{'aria-label':'Room code '+[...room.code].join(' ')},...[...room.code].map(c=>el('span',{'aria-hidden':'true'},c))),el('div.two',{},el('button.go',{type:'button',onclick(){copy(this)}},what()),btn('Close the room',()=>{room.leave();view='home';draw()})),el('p.spin',{role:'status'},'Waiting for your friend…')]:[el('p.spin',{role:'status'},'Making a room…')],
  join:()=>{const i=el('input.codebox',{id:'fcode',value:typed,maxLength:8,autocomplete:'off',autocapitalize:'characters',spellcheck:false,placeholder:'ABCDE',oninput(){typed=i.value=cleanCode(i.value)},onkeydown(e){if(e.key==='Enter')join()}});return[P('Type the code from your friend.'),el('div.fld',{},el('label',{htmlFor:'fcode'},'Room code'),i),S.name?null:nick(),bad(),el('div.two',{},btn('Join',join,1),btn('Back',()=>{word='';view='home';clean();draw()}))]},
  joining:()=>[el('p.spin',{role:'status'},'Looking for your friend…'),el('div.two',{},btn('Stop',()=>{room.leave();view='join';draw()}))],
  open:()=>{const now=room.playing,ready=!!window.__g;return[el('p.on',{},el('i'),el('b',{},room.peerName),room.reconnecting?' — reconnecting…':' is connected'),bad(),
    room.wanted?el('div.ask',{role:'alert'},el('b',{},wants()),el('div.two',{},btn('Accept',()=>{D.close();room.answer(true)},1),btn('Not now',()=>{room.answer(false);draw()}))):
    room.asked?el('div.ask',{role:'status'},el('b',{},`Waiting for ${room.peerName} to accept ${label(room.asked)}…`),el('div.two',{},btn('Stop asking',()=>{room.unask();draw()}))):
    now?P(`You are playing ${label(now)}.`):el('div',{},el('h3',{},'Choose a game'),el('div.two.big',{},...GAMES.map(([id,t])=>{const b=btn(t,()=>{word='';room.ask(id);draw()},1);b.disabled=!ready||!room.games.has(id);return b})),ready?null:P('The campus is still loading. You can choose in a moment.','hint')),
    el('h3',{},'Say something'),phrases(),el('div.row.end',{},btn('Leave the room',()=>{room.leave();view='home';draw()}))]}};
const label=id=>room.games.get(id)?.label.toLowerCase()||'a game',wants=()=>`${room.peerName} wants to play ${label(room.wanted)}`;
const phrases=()=>el('div.says',{},...room.phrases.map((t,i)=>btn(t,function(){const n=performance.now();if(n-asleep<700)return;asleep=n;room.say(i);bubble('You: '+t);if(!D.open)pop.hidden=true})),el('label.mute',{},el('input',{type:'checkbox',checked:mute,onchange(){mute=this.checked}}),'Hide the phrases of my friend'));
const draw=()=>{if(room.open)view='open';else if(view==='open')view='home';body.replaceChildren(...screens[view]().filter(Boolean),P('The two browsers connect directly to each other, so your friend\'s browser can see your internet address, as in a video call. A free public server only helps them find each other. Play only with people you know.','small'));mark()};
const what=()=>room.local?'Copy code':'Copy link',copy=async b=>{const t=room.local?room.code:room.address;try{await navigator.clipboard.writeText(t);b.textContent='Copied';setTimeout(()=>b.textContent=what(),1800)}catch{const i=el('input',{value:t,readOnly:true,'aria-label':room.local?'Room code':'Link to this room'});b.parentNode.after(i);i.select()}};
// ---------- small things on top of the game
const box=el('div',{});box.id='fbox';const chip=el('button',{type:'button',onclick(){if($('hud').classList.contains('match')){pop.hidden=!pop.hidden;if(!pop.hidden)pop.replaceChildren(phrases())}else open()}}),pop=el('div.pop',{hidden:true}),talk=el('div.talk',{role:'status'}),card=el('div.card',{hidden:true,role:'alert'});box.append(chip,pop,talk,card);document.body.append(box);
const bubble=t=>{const b=el('p',{},t);talk.append(b);while(talk.children.length>3)talk.firstChild.remove();setTimeout(()=>b.remove(),3600)};
const mark=()=>{chip.hidden=!room.open||!playing();chip.replaceChildren(el('i'),el('span',{},room.reconnecting?'Reconnecting…':room.playing?'Say something':room.peerName));card.hidden=!room.wanted||D.open;if(!card.hidden)card.replaceChildren(el('b',{},wants()),el('div.two',{},btn('Accept',()=>{card.hidden=true;room.answer(true)},1),btn('Not now',()=>{room.answer(false);mark()})));menu?.classList.toggle('new',room.open)};
D.addEventListener('close',()=>mark());
let menu=null;if($('menu')){menu=el('button',{type:'button',onclick(){const u=window.__g?.ui;PH.matches&&u?u.character():open()}},icon('me'),el('span',{}));$('menu').prepend(menu);
  /* on the round phone menu this button is the profile: your character, and from there play with a friend */const PH=matchMedia('(max-width:820px) and (min-height:481px)'),name=()=>{const t=PH.matches?'Profile':'Play with a friend';menu.title=t;menu.setAttribute('aria-label',t);menu.querySelector('span').textContent=PH.matches?t:'Friend'};name();PH.addEventListener('change',name);addEventListener('friends',()=>open())}
$('play').after(el('button.friend',{type:'button',onclick:()=>open()},'Play with a friend'));
const tell=t=>{word=t;if(D.open)draw();else{bubble(t);mark()}word=''};
room.on('open',()=>{clean();word='';draw();if(!D.open)bubble(room.peerName+' is here')});
room.on('ask',()=>{if(D.open)draw();else mark()});room.on('unask',()=>{if(D.open)draw();mark()});
room.on('no',d=>tell(d.why==='loading'?`${d.name}'s game is still loading. Try again in a moment.`:`${d.name} does not want to play now.`));
room.on('version',()=>tell('Your friend has a different version of the game. Both of you, please load the page again.'));
room.on('start',()=>{if(D.open)D.close();window.__g?.ui?.close?.();pop.hidden=true;setTimeout(mark)});
room.on('stop',()=>{pop.hidden=true;mark()});room.on('quit',d=>tell(`${d.name} stopped the game. You are still connected.`));
room.on('say',d=>{if(!mute)bubble(`${d.name}: ${d.text}`)});
room.on('connection',d=>{if(D.open)draw();mark();bubble(d.reconnecting?'Connection paused. Trying to reconnect…':'Connected again. Your score is kept.')});
room.on('close',d=>{if(d.why!=='me')tell(d.why==='left'?`${d.name} left. You can go on alone.`:`The connection to ${d.name} is lost. You can go on alone, or make a new room.`);view='home';if(D.open)draw();mark()});
new MutationObserver(mark).observe($('start'),{attributes:true,attributeFilter:['hidden']});
{const w=setInterval(()=>{if(window.__g){clearInterval(w);if(D.open&&room.open)draw()}},400)}
const fromLink=()=>{const c=/^#room=([A-Za-z]{5})$/.exec(location.hash)?.[1];if(c&&!room.open){typed=cleanCode(c);view='join';word='';open()}};addEventListener('hashchange',fromLink);fromLink();mark();
