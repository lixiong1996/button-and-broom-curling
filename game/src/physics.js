// Stone physics: ice friction, curl that grows as the stone slows,
// sweeping that straightens and extends the run, and elastic collisions.
import { FRICTION, SWEPT_FRICTION, STONE_R, SHEET, BACK_X, clamp } from './config.js';

export function makeStone(team, x, y) {
  return { team, x, y, vx: 0, vy: 0, spin: 0, angle: Math.random() * 6.28, touched: false, live: false };
}
export const speedOf = (s) => Math.hypot(s.vx, s.vy);

// One integration step for a single stone. `sweep` is 0..1 brush intensity.
export function slideStone(s, dt, sweep) {
  const speed = speedOf(s);
  if (speed <= 0) return;
  const ux = s.vx / speed, uy = s.vy / speed;
  // Curl: lateral pull from the rotation, stronger as the stone slows,
  // and largely brushed away while sweeping (the line straightens).
  const curl = s.spin * 26 * clamp(1.25 - speed / 330, 0.12, 1) * (1 - 0.82 * sweep);
  s.vx += -uy * curl * dt;
  s.vy += ux * curl * dt;
  const drag = (FRICTION - (FRICTION - SWEPT_FRICTION) * sweep) * dt;
  const next = Math.max(0, speedOf(s) - drag);
  const ns = speedOf(s) || 1;
  s.vx = (s.vx / ns) * next;
  s.vy = (s.vy / ns) * next;
  s.x += s.vx * dt;
  s.y += s.vy * dt;
  s.angle += s.spin * dt * 2.4;
  if (next < 4) { s.vx = 0; s.vy = 0; }
}

// Equal-mass elastic collision with a little energy loss, so take-outs
// knock the target away and the shooter rolls to a believable stop.
export function collideStones(a, b, onHit) {
  const dx = b.x - a.x, dy = b.y - a.y;
  const d = Math.hypot(dx, dy);
  const min = STONE_R * 2;
  if (d === 0 || d >= min) return false;
  const nx = dx / d, ny = dy / d;
  const overlap = (min - d) / 2;
  a.x -= nx * overlap; a.y -= ny * overlap;
  b.x += nx * overlap; b.y += ny * overlap;
  const rel = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny;
  if (rel <= 0) return false;
  const impulse = rel * 0.94;
  a.vx -= impulse * nx; a.vy -= impulse * ny;
  b.vx += impulse * nx; b.vy += impulse * ny;
  b.spin = clamp(b.spin + (Math.random() - 0.5) * 0.4, -1, 1);
  a.touched = true; b.touched = true;
  if (onHit) onHit(rel);
  return true;
}

export function stepWorld(stones, dt, sweep, activeStone, onHit) {
  const sub = 4, h = dt / sub;
  for (let i = 0; i < sub; i++) {
    for (const s of stones) slideStone(s, h, s === activeStone ? sweep : 0);
    for (let i2 = 0; i2 < stones.length; i2++)
      for (let j = i2 + 1; j < stones.length; j++)
        collideStones(stones[i2], stones[j], onHit);
  }
}

export const anyMoving = (stones) => stones.some((s) => speedOf(s) > 0);
export const outOfPlay = (s) =>
  s.x - STONE_R > BACK_X || s.y < SHEET.y - 6 || s.y > SHEET.y + SHEET.h + 6 || s.x < SHEET.x - 30;

// Simulate the aimed shot on a ghost stone for the dotted preview line.
export function predictPath(angle, speed, curlDir) {
  const ghost = makeStone('red', 150, 398);
  ghost.vx = Math.cos(angle) * speed;
  ghost.vy = Math.sin(angle) * speed;
  ghost.spin = curlDir;
  const points = [];
  for (let t = 0; t < 9 && speedOf(ghost) > 0; t += 1 / 30) {
    slideStone(ghost, 1 / 30, 0);
    if (points.length === 0 || Math.hypot(ghost.x - points[points.length - 1].x, ghost.y - points[points.length - 1].y) > 26)
      points.push({ x: ghost.x, y: ghost.y });
    if (outOfPlay(ghost)) break;
  }
  return { points, rest: { x: ghost.x, y: ghost.y } };
}
