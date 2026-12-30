// The blue skip: reads the house, then calls a draw, a guard or a take-out.
import { HOUSE, HACK, FRICTION, MIN_SPEED, MAX_SPEED, STONE_R, clamp, dist } from './config.js';

// Speed whose run-out (v^2 / 2a) covers `run` pixels of ice.
export const speedForRun = (run) => clamp(Math.sqrt(2 * FRICTION * Math.max(60, run)), MIN_SPEED, MAX_SPEED);
export const weightForSpeed = (speed) => clamp((speed - MIN_SPEED) / (MAX_SPEED - MIN_SPEED), 0, 1);

// Aim at a target point, allowing for the curl the stone will take on the way.
export function aimAt(target, curlDir, run) {
  const drift = curlDir * 34 * clamp(run / 880, 0.3, 1); // expected lateral curl, px
  const tx = target.x, ty = target.y - drift;
  return Math.atan2(ty - HACK.y, tx - HACK.x);
}

export function stonesInHouse(stones, team) {
  return stones
    .filter((s) => (!team || s.team === team) && dist(s, HOUSE) <= HOUSE.rings[0] + STONE_R)
    .sort((a, b) => dist(a, HOUSE) - dist(b, HOUSE));
}

// Decide blue's shot. Returns {kind, angle, speed, curlDir, call} where
// `call` is the skip's shout shown on screen.
export function planAiShot(state) {
  const { stones, thrown } = state;
  const redIn = stonesInHouse(stones, 'red');
  const blueIn = stonesInHouse(stones, 'blue');
  const lastStone = thrown.blue === 7;
  const curlDir = Math.random() < 0.5 ? -1 : 1;
  const wobble = () => (Math.random() - 0.5) * 0.011;      // human-ish aim error
  const weightErr = () => 1 + (Math.random() - 0.5) * 0.045;

  // Red is counting and the stone is hittable: take it out.
  if (redIn.length && (!blueIn.length || dist(redIn[0], HOUSE) < dist(blueIn[0], HOUSE))) {
    const target = redIn[0];
    const run = dist(HACK, target) + 190;                  // through the target
    return {
      kind: 'takeout', curlDir, call: 'Take it out!',
      angle: aimAt(target, curlDir, run) + wobble(),
      speed: speedForRun(run) * weightErr(),
    };
  }
  // Early in the end with nothing counting: lay a guard.
  if (!redIn.length && !blueIn.length && thrown.blue < 2 && !lastStone && Math.random() < 0.55) {
    const guard = { x: HOUSE.x - 265, y: HOUSE.y + (Math.random() - 0.5) * 90 };
    const run = dist(HACK, guard);
    return {
      kind: 'guard', curlDir, call: 'Guard the house.',
      angle: aimAt(guard, curlDir, run) + wobble(),
      speed: speedForRun(run) * weightErr(),
    };
  }
  // Otherwise draw toward the button, tucked behind any guard.
  const spot = { x: HOUSE.x + (Math.random() - 0.5) * 36, y: HOUSE.y + (Math.random() - 0.5) * 64 };
  const run = dist(HACK, spot);
  return {
    kind: 'draw', curlDir, call: lastStone ? 'Draw for the point!' : 'Draw to the button.',
    angle: aimAt(spot, curlDir, run) + wobble(),
    speed: speedForRun(run) * weightErr(),
  };
}
