const paths={
 back:'M15 5l-7 7 7 7', next:'M9 6l6 6-6 6', close:'M6 6l12 12M6 18 18 6',
 search:'M17.7 10.5a7.2 7.2 0 1 1-14.4 0 7.2 7.2 0 0 1 14.4 0Zm-2.1 5.1 5.1 5.1',
 layers:'M12 3 2 8l10 5 10-5Z M2 12l10 5 10-5M2 16l10 5 10-5',
 add:'M14 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM2 20v-1a5 5 0 0 1 5-5h6a5 5 0 0 1 5 5v1m1-14v6m-3-3h6',
 navigate:'M3 11.1 21 3l-8.1 18-1.8-8.1L3 11.1Z',
 focus:'M8 4H5a1 1 0 0 0-1 1v3m12-4h3a1 1 0 0 1 1 1v3M4 16v3a1 1 0 0 0 1 1h3m12-4v3a1 1 0 0 1-1 1h-3M15.5 12a3.5 3.5 0 1 1-7 0 3.5 3.5 0 0 1 7 0Z',
 off:'M3 3l18 18M8 4a7 7 0 0 1 11 6c0 1.2-.4 2.6-1.1 3.8M5.5 6.7A7 7 0 0 0 5 10c0 5 7 12 7 12s2.1-2.1 4-4.8M9.4 9.4a2.7 2.7 0 0 0 3.3 3.3',
 pin:'M19 10c0 5-7 12-7 12S5 15 5 10a7 7 0 0 1 14 0Zm-4.4 0a2.6 2.6 0 1 1-5.2 0 2.6 2.6 0 0 1 5.2 0Z',
 link:'M10 14l4-4M8.8 8.8l-4 4a4.5 4.5 0 0 0 6.4 6.4l4-4M15.2 15.2l4-4a4.5 4.5 0 0 0-6.4-6.4l-4 4',
 check:'M4 13l5 5L20 6'
};
export const icon=k=>`<svg width="22" height="22" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="${k==='navigate'?'currentColor':'none'}" aria-hidden="true"><path d="${paths[k]}"/></svg>`;
// Local illustrations, derived only from a nickname. No photos or profile lookups.
export function face(k){
 const [bg,skin,line,hair,shirt]=[
  ['#ffc578','#bd7349','#8c493c','#251f29','#2462b1'],
  ['#d1bbff','#f1a877','#b76145','#332233','#7641cb'],
  ['#8fded6','#d88d5d','#9f4934','#201e2a','#f46d41'],
  ['#ffadb6','#edb282','#ae6145','#42282a','#d93f68']
 ][k];
 const long=k%2,glasses=k===0;
 const front=[
 'M13 31Q9 27 12 21Q6 17 14 14Q13 9 20 10Q24 2 32 7Q37 2 42 9Q52 7 51 16Q58 20 51 28L49 34H47L45 23Q40 26 37 21Q34 26 27 23Q23 27 19 24L17 33Z',
 'M10 38Q6 18 18 12Q25 3 35 8Q45 6 51 21L53 43L48 42L45 30Q34 26 29 17Q27 26 18 29L16 41Z',
 'M11 29Q8 20 14 16L9 15Q16 6 28 7Q34 2 43 8L49 6L47 11Q57 17 51 31L48 34L44 21Q35 24 27 20Q24 24 18 24L16 33Z',
 'M11 30Q8 16 20 11Q34 4 44 12Q56 17 52 33L47 33L43 23Q39 20 36 16Q31 23 18 24L17 32Z'
 ][k];
 return `<svg viewBox="0 0 64 64" aria-hidden="true"><path fill="${bg}" d="M0 0H64V64H0z"/>
 ${long?`<path fill="${hair}" d="M8 50Q11 43 10 30C9 1 52 0 53 29Q55 45 57 51Q49 60 32 59T8 50"/>`:''}
 ${k===3?`<circle fill="${hair}" cx="33" cy="11" r="11"/><path d="M22 13Q30 7 44 12" stroke="${shirt}" stroke-width="3"/>`:''}
 <path fill="${shirt}" d="M3 70Q6 54 27 50H37Q58 53 61 70Z"/>
 <path fill="${skin}" d="M26 43V53Q32 61 38 53V43"/>
 <path fill="${line}" d="M26 46V50Q34 54 38 48V43Z"/>
 <g fill="${skin}"><ellipse cx="15" cy="34" rx="4" ry="5"/><ellipse cx="49" cy="34" rx="4" ry="5"/><path d="M15 31Q13 10 32 11Q51 11 49 31L48 37C46 54 18 54 16 37Z"/></g>
 <path d="${front}" fill="${hair}"/>
 <g fill="none" stroke-linecap="round"><path d="M21 29q3-2 6-1M37 28q3-1 6 1" stroke="${hair}" stroke-width="1.6"/>
 <path d="M24 33v1.6M40 33v1.6" stroke="#241925" stroke-width="3.1"/>
 <path d="M32 34l-1 3 2 .4" stroke="${line}" stroke-width="1"/>
 <path d="M27 41q5 5 10 0" stroke="#752e2c" stroke-width="1.6"/>
 ${glasses?'<g stroke="#252234" stroke-width="1.8"><rect x="17" y="29" width="13" height="10" rx="4"/><rect x="34" y="29" width="13" height="10" rx="4"/><path d="M30 33h4M14 30l3 2m30 0 3-2"/></g>':''}
 ${long?'<path stroke="#ffda75" stroke-width="3" d="M15 39v2m34-2v2"/><path d="M16 19q4-8 12-8" stroke="#624052" stroke-width="2"/>':'<path d="M19 16q3-5 9-4m5-1 3-1" stroke="#49404a" stroke-width="2"/>'}
 <path d="M22 54Q32 66 42 54" stroke="#fff" opacity=".8" stroke-width="2"/></g></svg>`;
}
