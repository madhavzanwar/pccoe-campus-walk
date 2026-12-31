// Rows of painted strips up a wall: [place 0-1 along the wall, width, colour, depth, metres above the roof]
export const ends = (c, w = 1.5) => [
  [0, w, c],
  [1, w, c],
];
export const many = (n, c, w = 0.5, d = 0.3) => Array.from({ length: n - 1 }, (_, i) => [(i + 1) / n, w, c, d, 0]);
