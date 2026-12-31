// Behind Mechanical and Civil, between the building and the campus wall.
// SEEN in a photo sent by a contributor, looking south: wall and trees on the left, two rows of two-wheelers with a steel grating between them, royal palms, a dark green
//  shaded passage along the building. The open workshop floor of the student teams beside the passage: campus knowledge of a contributor, 31 December 2026.
// GUESS: all metres.
// Across the strip, metres in front of wall 0 of the building: 0 to 2.3 shaded passage, 2.9 palms, 3.2 to 5 two-wheelers, 5.2 to 7.2 grating, 7.4 to 9.2 two-wheelers, 10.3 campus wall
import { rise } from '../land.js';
import { INSIDE } from '../campus.js';
import { shade } from './mech_shade.js';
import { walk } from './mech_walk.js';
import { workshop } from './mech_workshop.js';

export function back(kit) {
  const { L, u, n, P } = kit.edge(0),
    // k.ground(s, o): height of the ground above (or below) the floor level of the building
    ground = (s, o) => rise(...P(s, o)) - kit.b.y,
    block = (a, b) => INSIDE.push([a, b]);
  for (let i = 1; i < kit.b.p.length; i++) {
    const { a, b } = kit.edge(i);
    block(a, b);
  }
  const k = { ...kit, L, u, n, P, ground, block };
  walk(k);
  shade(k);
  workshop(k);
}
