// Sheet geometry and match constants for Button & Broom.
// The sheet runs left (hack) to right (house) so the whole end fits one screen.
export const VIEW = { w: 1280, h: 720 };
export const SHEET = { x: 56, y: 148, w: 1168, h: 500 };
export const HACK = { x: 150, y: 398 };
export const HOUSE = { x: 1032, y: 398, rings: [152, 104, 58, 19] };
export const HOG_X = 372;          // a stone that stops short of here (untouched) is removed
export const BACK_X = 1196;        // fully past here is out of play
export const STONE_R = 16;
export const STONES_PER_END = 8;
export const ENDS = 4;
export const FRICTION = 92;        // px/s^2 of ice drag on a sliding stone
export const SWEPT_FRICTION = 52;  // sweeping warms the ice: the stone runs farther
export const MIN_SPEED = 298;      // softest delivery (a guard)
export const MAX_SPEED = 628;      // heaviest delivery (a take-out)
export const TEAMS = {
  red:  { key: 'red',  name: 'RED',  main: '#d7263d', dark: '#8f1224', light: '#ff7a8a' },
  blue: { key: 'blue', name: 'BLUE', main: '#1769c9', dark: '#0d3f7d', light: '#6db3f2' },
};
export const otherTeam = (team) => (team === 'red' ? 'blue' : 'red');
export const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
export const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
