// The shape of the ground: the smooth land (land_grid.js) plus the terraces, walls and stairs of the campus (terrace()).
// The land comes from open height data: a valley runs north to south past the Academic Building, the lanes north-west of the campus lie about 10 m above the street.
// The data has one point every 30 m, so it is right to a metre or two. Terraces: SEEN stone wall of about 1 m with steps from the Gate 2 side up to the green ground (Google Maps photo, Nov 2026);
// wall between the green ground and the higher Polytechnic road (photos 2022). Their exact heights are a GUESS.
// Everything in the game is built as if the ground was flat. The graphics card then lifts every point by rise(x,y), so people, trees, cars and grass always stand on the ground.
// A building must not bend with the ground: settle() puts it on one level. Other long things (walls, rails) get more points from drape(), big paved faces from bend().
import * as THREE from 'three';
import { X0, Y0, D, NX, NY, HEIGHTS } from './land_grid.js';
// Metres above the street: green ground .9, small Polytechnic block .7, middle and long block .9: the lane beside the long block is level with the floor of the Architecture college (SEEN, campus video still, 31 December 2026). A slope must not lie beside a building, so the ground climbs between them.
const sm = (a, b, x) => {
    const t = Math.max(0, Math.min(1, (x - a) / (b - a)));
    return t * t * (3 - 2 * t);
  },
  mix = (a, b, t) => a + (b - a) * t;
// places where steps lead over an edge: metres along the edge
export const STEPS = { gate2: 8, admin: 22.2, corner: 45.3 };
// The lake of Ganesh Talav is level. Its outline as five straight sides [east, north, metres], a little too big; 20 m further out the land has its own height again.
export const LAKE_Y = 4.7;
const SIDES = [
  [0.218, -0.976, 191.9],
  [-1, 0, -4],
  [-0.72, 0.69, -169],
  [0.5, 0.866, -316.6],
  [0.97, -0.24, -29.5],
];
const lake = (x, y, h) =>
  y < 170 || y > 350 || x < -40 || x > 140
    ? h
    : mix(LAKE_Y, h, sm(0.5, 20, Math.max(...SIDES.map(([a, b, c]) => a * x + b * y + c))));
// The smooth land, a quadratic B-spline through the grid. Rooms are built far in the east (x 1200), where the ground is flat.
export function land(x, y) {
  if (x > 1000) return 0;
  const a = Math.max(1, Math.min(NX - 1.001, (x - X0) / D + 0.5)),
    b = Math.max(1, Math.min(NY - 1.001, (y - Y0) / D + 0.5)),
    i = Math.floor(a),
    f = a - i,
    g = b - Math.floor(b),
    k = (Math.floor(b) - 1) * NX + i - 1,
    u = 0.5 * (1 - f) * (1 - f),
    w = 0.5 * f * f,
    v = 1 - u - w,
    p = 0.5 * (1 - g) * (1 - g),
    r = 0.5 * g * g,
    H = HEIGHTS;
  return lake(
    x,
    y,
    p * (u * H[k] + v * H[k + 1] + w * H[k + 2]) +
      (1 - p - r) * (u * H[k + NX] + v * H[k + NX + 1] + w * H[k + NX + 2]) +
      r * (u * H[k + 2 * NX] + v * H[k + 2 * NX + 1] + w * H[k + 2 * NX + 2]),
  );
}
// The sports ground is a level field below the main road (SEEN, sbpatilmba.com photos, Jan 2024: a wall holds the path, low at the Management corner, higher towards Gate 4). Its height and the slopes at the other sides are a GUESS.
// Each side: [east, north, metres], positive inside the field. 0 and 1 have the wall (floor.js), 2 lies at the sports complex, 3 at the campus wall in the east, 4 along the boys hostel.
export const FIELD_Y = 1.1,
  WALLS = [
    [0.94923, 0.31466, -88.572],
    [0.97484, 0.22282, -77.07],
  ];
// Gate 4 and the front of the boys hostel are on one level (the owner says so). Right behind the gate the road drops sharply (SEEN, Street View 2026), and the trees beside it and the girls hostel lie lower, behind walls with a rail (floor.js). The heights are a GUESS.
// s = metres down the road from the gate, o = metres to the east of its middle, n = metres inside the campus wall, D = metres north of the line just behind the front wall of the boys hostel: there, below the building, the ground drops to the sports ground
export const LOW_Y = 2.2,
  YARD_Y = 4.2;
const drive = (x, y, h) => {
  if (x < 10 || x > 114 || y < 104 || y > 206) return h;
  const X = x - 28.6,
    Y = y - 188.1,
    s = 0.316 * X - 0.949 * Y,
    o = 0.949 * X + 0.316 * Y,
    n = 0.2141 * X - 0.9768 * Y,
    D = y - 0.2633 * x - 161.9,
    road = mix(h, LOW_Y, sm(11, 32, s)),
    west = mix(h, LOW_Y, sm(10, 19, x) * (1 - sm(170, 177.6, y))),
    east = mix(road, mix(h, YARD_Y, sm(0, 6, n)), sm(-0.15, 0.15, D));
  return mix(h, mix(mix(west, road, sm(mix(-3.95, -7, sm(23, 27, s)), -3.7, o)), east, sm(4.3, 4.55, o)), sm(104, 118, y));
};
// Around and below the sports complex the ground is level and low, so one drives straight in under the hall (the owner says so). It slopes down from the main road. The height is a GUESS.
// e, t = metres along the hall from its south-west corner to the east and to the north, w = metres inside the campus wall, k = metres along that wall from its south end
// The lane between the hall and the Academic building goes down from the main road to the open parking below the hall (SEEN, campus video stills, 31 December 2026). The study hall behind the side gate of the Academic building is on the same level, without steps (the owner says so).
// Behind the Academic building the parking starts on that level and rises evenly to the south (the owner says so). How far it rises and where it ends is a GUESS.
// Below the hall the ground is level, its walls in the west and in the north hold the higher ground.
export const COURT_Y = -0.1;
const court = (x, y, h) => {
  if (x < 50 || x > 108 || y < -46 || y > 90) return h;
  const X = x - 61.85,
    Y = y - 45.18,
    e = 0.99 * X - 0.1418 * Y,
    t = 0.1418 * X + 0.99 * Y,
    w = 102.2 - x + (y > 39.4 ? 0.0433 : 0.148) * (y - 39.4),
    west = mix(sm(-8.5, 4, e), sm(-0.35, -0.1, e), mix(sm(-3.5, 0.5, t), sm(-0.1, 0.15, t), sm(-3, 1.5, e))),
    k = 0.9892 * y + 0.1465 * x + 53.9,
    // the edge lies inside the building, behind the room at the side gate
    edge = mix(-12.8, -15.6, sm(9, 13, e)),
    lane = mix(sm(-13.5, -8.5, t), sm(edge, edge + 0.4, t), sm(5, 8, e)),
    back = sm(24, 98, k) * (1 - sm(17, 21, w)),
    south = Math.max(lane, back),
    foot = mix(0.12, 1, sm(39.5, 39.7, y)),
    north = mix(1 - sm(22.4, 22.65, t), 1 - sm(8, 22, t), sm(36, 36.4, e));
  return mix(h, COURT_Y, west * south * north * sm(foot, foot * 1.1 + 0.2, w));
};
const field = (x, y, h) => {
  if (x < 38 || x > 114 || y < 60 || y > 190) return h;
  const a = WALLS[0][0] * x + WALLS[0][1] * y + WALLS[0][2],
    b = WALLS[1][0] * x + WALLS[1][1] * y + WALLS[1][2],
    // at the Management corner there is a ramp instead of the wall. w: way in for cars through the second wall, right behind the boys hostel, 9 m long
    c = 148.55 + 0.2633 * x - y,
    r = sm(78, 83, y),
    w = 9 * (1 - sm(3.1, 3.4, Math.abs(y - 0.2286 * (x - 45) - 151)));
  const m =
    sm(mix(-5, -0.35, r), mix(4, -0.1, r), a) *
    sm(-0.35, -0.1 + w, b) *
    sm(-6.5, 0, 0.16583 * x + 0.98615 * y - 83.869) *
    sm(-4, 5, 102.6 + 0.0497 * (y - 144.8) - x) *
    sm(-13.5, -13.2, c) *
    // the west end wall of the boys hostel
    mix(sm(0.15, 0.4, 0.957 * x + 0.29 * y - 87.62), 1, sm(-0.1, 0.3, c));
  return mix(h, FIELD_Y, m);
};
// The walk and the lawns in front of the Academic building stand three low steps higher than the side road at the 3D printing lab (SEEN, campus video still, 31 December 2026; the height is a GUESS).
// d = metres east of the middle of the main road, the bed beside the road takes up the difference. South edge: the steps. North edge: a slope to the lane at the sports hall
export const WALK_UP = 0.42;
const walk = (x, y) => {
  if (x < 38 || x > 106 || y < -66 || y > 34) return 0;
  const c = (a, b) => Math.max(0, Math.min(b - a, y - a)),
    d = x - (38.7 + 0.2032 * c(-51.2, -13.8) + 0.1379 * c(-13.8, 15.2) + 0.0593 * c(15.2, 40.5));
  return WALK_UP * sm(3.7, 4.9, d) * sm(0, mix(0.9, 8, sm(80, 84, x)), y + 51.6 + 0.145 * (x - 45)) * (1 - sm(24, 34, y));
};
export const rise = (x, y) => field(x, y, court(x, y, drive(x, y, land(x, y) + terrace(x, y) + walk(x, y))));
// The Architecture college stands on the level of the green ground. x of its east side for each y: the wall with the steps at the corner (y -70 to -50), then walls 1 to 8 of the building
export const eastOf = (y) =>
  20.9 +
  0.067 * Math.max(-20, Math.min(0, y + 50)) +
  0.8667 * Math.max(0, Math.min(10.5, y - -50)) +
  0.0667 * Math.max(0, Math.min(7.5, y - -39.5)) -
  1.1522 * Math.max(0, Math.min(4.6, y - -32)) +
  0.875 * Math.max(0, Math.min(6.4, y - -27.4)) -
  1.1458 * Math.max(0, Math.min(4.8, y - -21)) +
  0.8773 * Math.max(0, Math.min(16.3, y - -16.2)) -
  0.1812 * Math.max(0, Math.min(13.8, y - 0.1)) -
  1.1833 * Math.max(0, Math.min(6, y - 13.9));
// The driveway below that wall: SEEN in a photo of May 2024. It goes down from the main road, and the car park under the college lies at its level
const DIP = 1.55;
export const dip = (y) => DIP * sm(-54, -36, y);
// the driveway ends at a low wall across it. North of that wall the ground stays on the level of the college
export const DRIVE_END = 13.3;
export const kerbOf = (y) => 33.8 + 0.18 * (y + 51.2); // x of the low wall between driveway and main road
// the grey concrete of the driveway and its mouth at the main road (SEEN, same photo), x from west to east for each y
export const DRIVE = [
  [26.6, -57.6],
  [28.4, -61.5],
  [34, -50.6],
  [34.2, -47.4],
  ...[-40, -30, -20, -10, 0, DRIVE_END - 0.1].map((y) => [kerbOf(y) - 0.32, y]),
  ...[DRIVE_END - 0.1, 6, 0.1, -8, -16.2, -21, -27.4, -32, -39.5, -45, -50, -51.4].map((y) => [eastOf(y) + 0.4, y]),
  // along the yellow yard
  [24.6, -53.1],
];
// The raised concrete court in front of the Architecture college (SEEN, Google Maps photo sent by the owner, January 2027; sizes measured in it).
// along = metres from the south corner of the college towards the Polytechnic, out = metres in front of its wall.
export const PLAZA = {
  at: (along, out) => [20.9 - 0.763 * along - 0.646 * out, -50 + 0.646 * along - 0.763 * out],
  // its end above the yellow yard, the edge above the green ground, the end at the seats
  from: 0.3,
  out: 8.7,
  to: 27.2,
  // nine steps down to the yard, four steps down to the green ground: middle and half of the width
  yard: [6.9, 1.1],
  grass: [19.75, 1.35],
};
const line = (a, b, v) => Math.max(0, Math.min(1, (v - a) / (b - a)));
// x east, y north. The same sums as in GLSL below: change both
export function terrace(x, y) {
  if (x < -112 || x > 64 || y < -140 || y > 62) return 0;
  const X = x + 26.8,
    Y = y + 124.6,
    s = X * 0.6407 + Y * 0.7677,
    se = -X * 0.7677 + Y * 0.6407,
    sw = X * 0.6231 + Y * 0.7822,
    u = -X * 0.7822 + Y * 0.6231,
    q = -((x + 62.2) * 0.7573 - (y + 96.4) * 0.653),
    wall = (x + 109.4) * 0.755 - (y + 100.7) * 0.655;
  const road = 0.9 * sm(5, 62, s) * (1 - sm(-95, -68, y)) * sm(-48, -16, se) * (1 - sm(44, 60, x));
  const al = 0.646 * (y + 50) - 0.763 * (x - 20.9),
    out = -0.646 * (x - 20.9) - 0.763 * (y + 50);
  // metres into the low side: the yard in front of the court, or the driveway beside the college
  const east = y < -50 ? 0.3 - al : x - eastOf(y),
    steps = y < -50 ? 1 - sm(1.2, 1.5, Math.abs(out - 6.9)) : 0,
    edge = line(0.2, 0.35 + 2.35 * steps, east),
    fall = Math.min(mix(edge * edge * (3 - 2 * edge), edge, steps), y < -50 ? line(0.05, 0.3, 8.7 - out) : 1);
  // the green ground beside the court is lower than the court and rises away from it
  const cut = 1 - sm(1.4, 1.6, Math.abs(al - 19.75)),
    grass =
      0.62 *
      Math.max(line(8.65 - 1.35 * cut, 8.85 - 0.15 * cut, out), y < -50 ? edge * line(8.1, 8.35, out) : 0) *
      (1 - sm(12, 36, out)) *
      (1 - sm(-0.1, 0.2, q)) *
      sm(-0.35, -0.2, se);
  // the lane between the college and the Polytechnic climbs up to the corner of the college
  const lane = 0.45 * sm(0, 17, out) * (1 - sm(17, 50, out)) * sm(27.5, 36, al) * (1 - sm(60, 72, al));
  const end = sm(DRIVE_END, DRIVE_END + 0.15 + 6 * sm(0, 1, x - kerbOf(y)), y);
  const green = mix(0.9 * (1 - fall) - grass, 0.9 - 0.9 * sm(0.3, 5.5, x - 35 - 0.23 * (y + 20)), end) * (1 - sm(22, 45, y));
  const a = 2.4 * (1 - sm(1.6, 2.1, Math.abs(s - 8))),
    b = 2.4 * Math.max(1 - sm(1.6, 2.1, Math.abs(u - 22.2)), sm(41, 42.5, u));
  const drive = dip(y) * sm(0.2, 0.35, east) * (1 - sm(-0.35, 0, x - kerbOf(y))) * (1 - end);
  const low = Math.max(road, green * sm(-0.35 - a, -0.2, se) * sm(-0.35 - b, -0.2, sw)) - drive;
  const k = sm(72, 84, s),
    w = mix(0.2, 1.2, k) + 4 * sm(69, 73, s) * (1 - sm(82, 86, s)) + 2.5 * sm(41, 42.5, u) * (1 - sm(3, 6, s)),
    e = mix(0.35, 6.5, k);
  return (
    mix(
      low,
      (0.7 * sm(-33.5, -23.6, s) + 0.2 * sm(8.4, 16.8, s)) * (1 - sm(130, 175, s)) * sm(-0.6, -0.2, wall),
      sm(e, e + w, q),
    ) - lane
  );
}
export const GLSL = `
const float LH[${NX * NY}]=float[${NX * NY}](${HEIGHTS.map((h) => h.toFixed(2)).join(',')});
float landField(float x,float y){if(x>1000.)return 0.;
 float a=clamp((x-(${X0}.))/${D}.+.5,1.,${NX}.-1.001),b=clamp((y-(${Y0}.))/${D}.+.5,1.,${NY}.-1.001),f=fract(a),g=fract(b);int k=(int(b)-1)*${NX}+int(a)-1;
 float u=.5*(1.-f)*(1.-f),w=.5*f*f,v=1.-u-w,p=.5*(1.-g)*(1.-g),r=.5*g*g;
 float h=p*(u*LH[k]+v*LH[k+1]+w*LH[k+2])+(1.-p-r)*(u*LH[k+${NX}]+v*LH[k+${NX + 1}]+w*LH[k+${NX + 2}])+r*(u*LH[k+${2 * NX}]+v*LH[k+${2 * NX + 1}]+w*LH[k+${2 * NX + 2}]);
 if(y<170.||y>350.||x<-40.||x>140.)return h;
 float d=${SIDES.reduce((o, [a, b, c]) => `max(${o},${a.toFixed(3)}*x+${b.toFixed(3)}*y+${c.toFixed(1)})`, '-999.')};
 return mix(${LAKE_Y.toFixed(2)},h,smoothstep(.5,20.,d));}
float landLine(float a,float b,float v){return clamp((v-a)/(b-a),0.,1.);}
float landTerrace(float x,float y){if(x<-112.||x>64.||y<-140.||y>62.)return 0.;
 float X=x+26.8,Y=y+124.6,s=X*.6407+Y*.7677,se=-X*.7677+Y*.6407,sw=X*.6231+Y*.7822,u=-X*.7822+Y*.6231,q=-((x+62.2)*.7573-(y+96.4)*.653),wl=(x+109.4)*.755-(y+100.7)*.655;
 float road=.9*smoothstep(5.,62.,s)*(1.-smoothstep(-95.,-68.,y))*smoothstep(-48.,-16.,se)*(1.-smoothstep(44.,60.,x));
 float ea=x-(20.9+.067*max(-20.,min(0.,y+50.))+0.8667*max(0.,min(10.5,y-(-50.)))+0.0667*max(0.,min(7.5,y-(-39.5)))-1.1522*max(0.,min(4.6,y-(-32.)))+0.875*max(0.,min(6.4,y-(-27.4)))-1.1458*max(0.,min(4.8,y-(-21.)))+0.8773*max(0.,min(16.3,y-(-16.2)))-0.1812*max(0.,min(13.8,y-(0.1)))-1.1833*max(0.,min(6.,y-(13.9)))),kx=x-(33.8+.18*(y+51.2)),en=smoothstep(${DRIVE_END},${DRIVE_END}+.15+6.*smoothstep(0.,1.,kx),y);
 float al=.646*(y+50.)-.763*(x-20.9),ou=-.646*(x-20.9)-.763*(y+50.),st=0.;if(y<-50.){ea=.3-al;st=1.-smoothstep(1.2,1.5,abs(ou-6.9));}
 float fe=landLine(.2,.35+2.35*st,ea),fa=min(mix(fe*fe*(3.-2.*fe),fe,st),y<-50.?landLine(.05,.3,8.7-ou):1.),cu=1.-smoothstep(1.4,1.6,abs(al-19.75)),gr=.62*max(landLine(8.65-1.35*cu,8.85-.15*cu,ou),y<-50.?fe*landLine(8.1,8.35,ou):0.)*(1.-smoothstep(12.,36.,ou))*(1.-smoothstep(-.1,.2,q))*smoothstep(-.35,-.2,se);
 float la=.45*smoothstep(0.,17.,ou)*(1.-smoothstep(17.,50.,ou))*smoothstep(27.5,36.,al)*(1.-smoothstep(60.,72.,al));
 float green=mix(.9*(1.-fa)-gr,.9-.9*smoothstep(.3,5.5,x-35.-.23*(y+20.)),en)*(1.-smoothstep(22.,45.,y));
 float a=2.4*(1.-smoothstep(1.6,2.1,abs(s-8.))),b=2.4*max(1.-smoothstep(1.6,2.1,abs(u-22.2)),smoothstep(41.,42.5,u));
 float dv=${DIP}*smoothstep(-54.,-36.,y)*(1.-en)*smoothstep(.2,.35,ea)*(1.-smoothstep(-.35,0.,kx));
 float low=max(road,green*smoothstep(-.35-a,-.2,se)*smoothstep(-.35-b,-.2,sw))-dv;
 float k=smoothstep(72.,84.,s),w=mix(.2,1.2,k)+4.*smoothstep(69.,73.,s)*(1.-smoothstep(82.,86.,s))+2.5*smoothstep(41.,42.5,u)*(1.-smoothstep(3.,6.,s)),e=mix(.35,6.5,k);
 return mix(low,(.7*smoothstep(-33.5,-23.6,s)+.2*smoothstep(8.4,16.8,s))*(1.-smoothstep(130.,175.,s))*smoothstep(-.6,-.2,wl),smoothstep(e,e+w,q))-la;}
float landDrive(float x,float y,float h){if(x<10.||x>114.||y<104.||y>206.)return h;
 float X=x-28.6,Y=y-188.1,s=.316*X-.949*Y,o=.949*X+.316*Y,n=.2141*X-.9768*Y,D=y-.2633*x-161.9,road=mix(h,${LOW_Y.toFixed(2)},smoothstep(11.,32.,s)),
 west=mix(h,${LOW_Y.toFixed(2)},smoothstep(10.,19.,x)*(1.-smoothstep(170.,177.6,y))),
 east=mix(road,mix(h,${YARD_Y.toFixed(2)},smoothstep(0.,6.,n)),smoothstep(-.15,.15,D));
 return mix(h,mix(mix(west,road,smoothstep(mix(-3.95,-7.,smoothstep(23.,27.,s)),-3.7,o)),east,smoothstep(4.3,4.55,o)),smoothstep(104.,118.,y));}
float landCourt(float x,float y,float h){if(x<50.||x>108.||y<-46.||y>90.)return h;
 float X=x-61.85,Y=y-45.18,e=.99*X-.1418*Y,t=.1418*X+.99*Y,w=102.2-x+(y>39.4?.0433:.148)*(y-39.4),
 west=mix(smoothstep(-8.5,4.,e),smoothstep(-.35,-.1,e),mix(smoothstep(-3.5,.5,t),smoothstep(-.1,.15,t),smoothstep(-3.,1.5,e))),
 k=.9892*y+.1465*x+53.9,edge=mix(-12.8,-15.6,smoothstep(9.,13.,e)),
 lane=mix(smoothstep(-13.5,-8.5,t),smoothstep(edge,edge+.4,t),smoothstep(5.,8.,e)),
 back=smoothstep(24.,98.,k)*(1.-smoothstep(17.,21.,w)),south=max(lane,back),foot=mix(.12,1.,smoothstep(39.5,39.7,y)),
 north=mix(1.-smoothstep(22.4,22.65,t),1.-smoothstep(8.,22.,t),smoothstep(36.,36.4,e));
 return mix(h,${COURT_Y.toFixed(2)},west*south*north*smoothstep(foot,foot*1.1+.2,w));}
float landLow(float x,float y,float h){if(x<38.||x>114.||y<60.||y>190.)return h;
 float a=.94923*x+.31466*y-88.572,b=.97484*x+.22282*y-77.07,r=smoothstep(78.,83.,y),w=9.*(1.-smoothstep(3.1,3.4,abs(y-.2286*(x-45.)-151.)));
 float m=smoothstep(mix(-5.,-.35,r),mix(4.,-.1,r),a)*smoothstep(-.35,-.1+w,b)*smoothstep(-6.5,0.,.16583*x+.98615*y-83.869)*smoothstep(-4.,5.,102.6+.0497*(y-144.8)-x)*smoothstep(-13.5,-13.2,148.55+.2633*x-y)*mix(smoothstep(.15,.4,.957*x+.29*y-87.62),1.,smoothstep(-.1,.3,148.55+.2633*x-y));
 return mix(h,${FIELD_Y.toFixed(2)},m);}
float landWalk(float x,float y){if(x<38.||x>106.||y<-66.||y>34.)return 0.;
 float d=x-(38.7+.2032*clamp(y+51.2,0.,37.4)+.1379*clamp(y+13.8,0.,29.)+.0593*clamp(y-15.2,0.,25.3));
 return ${WALK_UP.toFixed(2)}*smoothstep(3.7,4.9,d)*smoothstep(0.,mix(.9,8.,smoothstep(80.,84.,x)),y+51.6+.145*(x-45.))*(1.-smoothstep(24.,34.,y));}
float landRise(vec3 wp){return landLow(wp.x,-wp.z,landCourt(wp.x,-wp.z,landDrive(wp.x,-wp.z,landField(wp.x,-wp.z)+landTerrace(wp.x,-wp.z)+landWalk(wp.x,-wp.z))));}
`;
// every material and every shadow goes through these pieces of three.js
{
  const C = THREE.ShaderChunk,
    put = (o, k, a, b) => {
      if (!o[k].includes(a)) {
        console.warn('land.js: three.js has changed, the ground stays flat in ' + k);
        return;
      }
      o[k] = o[k].replace(a, b);
    };
  put(
    C,
    'project_vertex',
    'mvPosition = modelViewMatrix * mvPosition;',
    'float landUp=landRise((modelMatrix*mvPosition).xyz);\nmvPosition = modelViewMatrix * mvPosition;\nmvPosition.xyz+=viewMatrix[1].xyz*landUp;',
  );
  put(
    C,
    'worldpos_vertex',
    'worldPosition = modelMatrix * worldPosition;',
    'worldPosition = modelMatrix * worldPosition;\n worldPosition.y+=landUp;',
  );
  const sp = THREE.ShaderLib.sprite;
  put(
    sp,
    'vertexShader',
    'vec4 mvPosition = modelViewMatrix[ 3 ];',
    'vec4 mvPosition = modelViewMatrix[ 3 ];mvPosition.xyz+=viewMatrix[1].xyz*landRise(modelMatrix[3].xyz);',
  );
  C.common += '\n#ifndef LAND_RISE\n#define LAND_RISE' + GLSL + '#endif\n';
}
// Bodies and carried gear are rigid relative to their root. Sampling the
// ground under each vertex would stretch arms, clothes and bags over a step.
export function fixedGround(shader, expression) {
  const project = THREE.ShaderChunk.project_vertex.replace(
    'float landUp=landRise((modelMatrix*mvPosition).xyz);',
    `float landUp=${expression};`,
  );
  shader.vertexShader = shader.vertexShader.replace('#include <project_vertex>', project);
}
// Height of the ground under the middle of a thing. It is worked out again only when the thing has moved: most never do, and they are asked several times for each picture
export const lift = (o, x, y) => {
  let k = lifted.get(o);
  if (!k) lifted.set(o, (k = [NaN, 0, 0]));
  if (k[0] !== x || k[1] !== y) {
    k[0] = x;
    k[1] = y;
    k[2] = rise(x, y);
  }
  return k[2];
};
const lifted = new WeakMap();
// three.js skips what is outside the picture. It must look where the things really are, not where they were built.
{
  const ball = new THREE.Sphere();
  THREE.Frustum.prototype.intersectsObject = function (o) {
    let s = o.boundingSphere;
    if (s !== undefined) {
      if (s === null) o.computeBoundingSphere();
      s = o.boundingSphere;
    } else {
      if (o.geometry.boundingSphere === null) o.geometry.computeBoundingSphere();
      s = o.geometry.boundingSphere;
    }
    ball.copy(s).applyMatrix4(o.matrixWorld);
    // inside a big ball the land goes up and down by up to a tenth of its size
    const up = lift(o, ball.center.x, -ball.center.z);
    ball.radius += Math.min(16, 1.5 + ball.radius * 0.1);
    ball.center.y += up;
    return this.intersectsSphere(ball);
  };
  // name tags and glows have a rule of their own
  THREE.Frustum.prototype.intersectsSprite = function (o) {
    ball.center.setFromMatrixPosition(o.matrixWorld);
    ball.radius = 1.5 + 0.8 * o.matrixWorld.getMaxScaleOnAxis();
    ball.center.y += rise(ball.center.x, -ball.center.z);
    return this.intersectsSphere(ball);
  };
}
// Puts a mesh on one level, whatever the ground does below it. Works on the points of a big mesh, or on the place of a small one like a sign.
const v = new THREE.Vector3();
export function settle(m, level = 0, small = false) {
  m.updateMatrixWorld(true);
  m.userData.level = true;
  /* a mesh left at 0,0 has its place in its points */ if (
    small &&
    (m.isInstancedMesh || !m.geometry || m.position.x || m.position.z)
  ) {
    v.setFromMatrixPosition(m.matrixWorld);
    m.position.y += level - rise(v.x, -v.z);
    return m;
  }
  const p = m.geometry.attributes.position;
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i).applyMatrix4(m.matrixWorld);
    p.setY(i, p.getY(i) + level - rise(v.x, -v.z));
  }
  p.needsUpdate = true;
  m.geometry.computeBoundingSphere();
  return m;
}
// The open land lies under the paving. It follows the smooth land, but not the terraces, so it never comes through them. Where the ground was lowered (sports ground) it goes down with it.
export function underTerraces(m) {
  const p = m.geometry.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i),
      y = -p.getZ(i),
      up = (a, b) => rise(x + a, y + b) - land(x + a, y + b);
    p.setY(
      i,
      p.getY(i) -
        up(0, 0) +
        (x > -6 && x < eastOf(y) + 0.6 && y > -50 && y < DRIVE_END
          ? -3 // car park of the Architecture college, lower than the land. The court and the lane around it are paved
          : x < 12 || x > 114 || y < -56 || y > 192 || (x < 38 && y > 28 && y < 100)
            ? 0
            : Math.min(0, up(0, 0), up(1, 0), up(-1, 0), up(0, 1), up(0, -1))),
    );
  }
  m.userData.level = true;
  return m;
}
// Big flat faces (paving, roads) get more points where the ground bends. The map is cut into tiles of 4 m, and a tile again into four, down to a quarter of a metre, while the ground in it is not flat to 12 mm. Outside the campus only the smooth land counts, so tiles of 8 m do.
// Only the tile decides, not the face, so all faces and layers are cut along the same lines and no gap opens.
const need = new Map(),
  bent = (x, y, s) => {
    const k = x * 8 + ',' + y * 8 + ',' + s;
    let r = need.get(k);
    if (r === undefined) {
      const a = rise(x, y),
        b = rise(x + s, y),
        c = rise(x, y + s),
        d = rise(x + s, y + s);
      r = false;
      for (let i = 0; i <= 4 && !r; i++)
        for (let j = 0; j <= 4 && !r; j++) {
          const u = i / 4,
            w = j / 4;
          r = Math.abs(rise(x + s * u, y + s * w) - (a * (1 - u) + b * u) * (1 - w) - (c * (1 - u) + d * u) * w) > 0.012;
        }
      need.set(k, r);
    }
    return r;
  };
export function bend(B) {
  const P = B.p,
    N = B.n,
    U = B.u,
    C = B.c,
    I = B.i,
    out = [],
    at = new Map();
  // axis 0 = x, 2 = -y in the points
  const point = (a, b, ax, v) => {
      if (a > b) [a, b] = [b, a];
      const k = a + '_' + b + '_' + ax + '_' + v;
      let m = at.get(k);
      if (m === undefined) {
        m = P.length / 3;
        const t = (v - P[a * 3 + ax]) / (P[b * 3 + ax] - P[a * 3 + ax]);
        for (const [q, n] of [
          [P, 3],
          [N, 3],
          [U, 2],
          [C, 3],
        ])
          for (let i = 0; i < n; i++) q.push(q[a * n + i] + (q[b * n + i] - q[a * n + i]) * t);
        P[m * 3 + ax] = v;
        at.set(k, m);
      }
      return m;
    },
    halves = (f, ax, v) => {
      const lo = [],
        hi = [];
      f.forEach((a, i) => {
        const b = f[(i + 1) % f.length],
          p = P[a * 3 + ax] - v,
          q = P[b * 3 + ax] - v;
        if (p <= 1e-6) lo.push(a);
        if (p >= -1e-6) hi.push(a);
        if ((p > 1e-6 && q < -1e-6) || (p < -1e-6 && q > 1e-6)) {
          const m = point(a, b, ax, v);
          lo.push(m);
          hi.push(m);
        }
      });
      return [lo.length > 2 ? lo : null, hi.length > 2 ? hi : null];
    },
    put = (f) => {
      for (let k = 1; k < f.length - 1; k++) out.push(f[0], f[k], f[k + 1]);
    },
    slice = (f, ax, each, S = 4) => {
      let a = 1e9,
        b = -1e9;
      for (const k of f) {
        const v = P[k * 3 + ax];
        if (v < a) a = v;
        if (v > b) b = v;
      }
      let v = Math.floor(a / S + 1e-6) * S;
      for (; f && v + S < b - 1e-6; v += S) {
        const h = halves(f, ax, v + S);
        if (h[0]) each(h[0], v);
        f = h[1];
      }
      if (f) each(f, v);
    },
    tile = (f, x, z, s) => {
      if (s <= 0.25 || !bent(x, -z - s, s)) return put(f);
      const h = s / 2;
      halves(f, 0, x + h).forEach((g, i) => g && halves(g, 2, z + h).forEach((e, j) => e && tile(e, x + i * h, z + j * h, h)));
    };
  // beyond the grid the land is flat, so the far faces stay whole
  const far = (f) => {
    for (const [ax, v, side] of [
      [0, -520, 0],
      [0, 520, 1],
      [2, -616, 0],
      [2, 520, 1],
    ]) {
      if (!f) return;
      const h = halves(f, ax, v);
      if (h[side]) put(h[side]);
      f = h[1 - side];
    }
    if (f) slice(f, 0, (g) => slice(g, 2, put, 8), 8);
  };
  for (let i = 0; i < I.length; i += 3) {
    let f = [I[i], I[i + 1], I[i + 2]];
    for (const [ax, v, side] of [
      [0, -112, 0],
      [0, 112, 1],
      [2, -192, 0],
      [2, 140, 1],
    ]) {
      if (!f) break;
      const h = halves(f, ax, v);
      if (h[side]) far(h[side]);
      f = h[1 - side];
    }
    if (f) slice(f, 0, (g, x) => slice(g, 2, (e, z) => tile(e, x, z, 4)));
  }
  B.i = out;
  return B;
}

// Long pieces of everything else (walls, rails, wires, kerbs) are cut in half until they follow the ground to `tol` metres.
// Only the edge decides, so two faces at the same edge are cut at the same point. skip(first corner) leaves out faces that stand level.
export function drape(geo, matrix = null, tol = 0.03, skip = null) {
  if (!geo.index || geo.isInstancedBufferGeometry) return geo;
  const names = Object.keys(geo.attributes);
  if (names.some((n) => geo.attributes[n].isInterleavedBufferAttribute)) return geo;
  const data = {},
    index = Array.from(geo.index.array),
    out = [],
    mids = new Map(),
    p = geo.attributes.position,
    up = [],
    here = [],
    place = (k, P) => {
      v.set(P[k * 3], P[k * 3 + 1], P[k * 3 + 2]);
      if (matrix) v.applyMatrix4(matrix);
      here[k] = [v.x, -v.z];
      up[k] = rise(v.x, -v.z);
    };
  for (let k = 0; k < p.count; k++) place(k, p.array);
  let grown = false;
  const mid = (a, b) => {
      if (a > b) [a, b] = [b, a];
      const key = a * 1e7 + b;
      let m = mids.get(key);
      if (m !== undefined) return m;
      const [x0, y0] = here[a],
        [x1, y1] = here[b],
        l = Math.hypot(x1 - x0, y1 - y0);
      m = -1;
      if (l > 3) {
        const off = (t) => Math.abs(rise(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t) - up[a] - (up[b] - up[a]) * t);
        if (Math.max(off(0.5), off(0.25), off(0.75)) > tol) {
          if (!grown) {
            grown = true;
            for (const n of names) data[n] = Array.from(geo.attributes[n].array);
          }
          m = here.length;
          for (const n of names) {
            const z = geo.attributes[n].itemSize,
              q = data[n];
            for (let i = 0; i < z; i++) q.push((q[a * z + i] + q[b * z + i]) / 2);
          }
          place(m, data.position);
        }
      }
      mids.set(key, m);
      return m;
    },
    cut = (a, b, c, deep) => {
      const x = deep ? mid(a, b) : -1,
        y = deep ? mid(b, c) : -1,
        z = deep ? mid(c, a) : -1,
        n = (x >= 0) + (y >= 0) + (z >= 0);
      if (!n) return out.push(a, b, c);
      deep--;
      if (n === 3) {
        cut(a, x, z, deep);
        cut(x, b, y, deep);
        cut(z, y, c, deep);
        cut(x, y, z, deep);
      } else if (n === 2) {
        // turn the face until the whole edge is the first one
        const [A, B, C, Y, Z] = x < 0 ? [a, b, c, y, z] : y < 0 ? [b, c, a, z, x] : [c, a, b, x, y];
        cut(A, B, Y, deep);
        cut(A, Y, Z, deep);
        cut(Z, Y, C, deep);
      } else {
        const [A, B, C, X] = x >= 0 ? [a, b, c, x] : y >= 0 ? [b, c, a, y] : [c, a, b, z];
        cut(A, X, C, deep);
        cut(X, B, C, deep);
      }
    };
  for (let i = 0; i < index.length; i += 3) {
    if (skip && skip(index[i])) out.push(index[i], index[i + 1], index[i + 2]);
    else cut(index[i], index[i + 1], index[i + 2], 9);
  }
  if (!grown) return geo;
  for (const n of names) {
    const a = geo.attributes[n];
    const b = new THREE.BufferAttribute(new a.array.constructor(data[n]), a.itemSize, a.normalized);
    geo.setAttribute(n, b);
  }
  geo.setIndex(out);
  geo.boundingSphere = null;
  return geo;
}
// Everything that was built and does not stand level
export function drapeAll(scene) {
  scene.updateMatrixWorld(true);
  const done = new Set();
  scene.traverse((m) => {
    if (!(m.isMesh || m.isLineSegments) || m.isInstancedMesh || m.isSkinnedMesh || m.userData.level || done.has(m.geometry))
      return;
    if (m.isLineSegments || !m.geometry.index) return;
    if (m.matrixWorld.elements[12] > 1000 || Object.keys(m.geometry.morphAttributes).length || m.geometry.groups.length) return;
    done.add(m.geometry);
    drape(m.geometry, m.matrixWorld);
  });
}
