// Button & Broom — a complete curling match against the blue skip.
// You deliver red stones; sweep them home, guard the house, take blue out.
import { HACK, HOUSE, HOG_X, MIN_SPEED, MAX_SPEED, STONES_PER_END, ENDS, clamp, dist, otherTeam } from './config.js';
import { makeStone, stepWorld, anyMoving, outOfPlay, predictPath, speedOf } from './physics.js';
import { planAiShot, stonesInHouse, speedForRun, weightForSpeed, aimAt } from './ai.js';
import { drawArena, drawSheet, drawStone, drawSweepers, drawBrushTrail, drawAim, drawScoreboard, drawControls, drawBanner, drawHelp, BUTTONS } from './render.js';
import { ensureAudio, setRumble, stoneClick, brushSwish, toggleMute } from './audio.js';

const canvas = document.getElementById('sheet');
const g = canvas.getContext('2d');

const state = {
  stones: [], active: null, trail: [],
  phase: 'aim',            // aim | sliding | pause | over
  turn: 'red', hammer: 'blue',
  end: 1, score: { red: 0, blue: 0 }, endScores: [],
  thrown: { red: 0, blue: 0 },
  aimAngle: 0, weight: 0.34, curlDir: 1, sweep: 0,
  banner: '', bannerUntil: 0, showHelp: false, pauseUntil: 0, aiAt: 0,
  mouse: { x: HOUSE.x, y: HOUSE.y }, scrub: 0, holding: false, time: 0,
};

function say(text, seconds = 2.6) {
  state.banner = text;
  state.bannerUntil = state.time + seconds;
}

function resetMatch() {
  state.stones = []; state.active = null; state.trail = [];
  state.end = 1; state.score = { red: 0, blue: 0 }; state.endScores = [];
  state.hammer = 'blue';
  startEnd();
  say('End 1 — blue has the hammer. You throw first.', 3.4);
}

function startEnd() {
  state.stones = []; state.active = null; state.trail = [];
  state.thrown = { red: 0, blue: 0 };
  state.turn = otherTeam(state.hammer);   // hammer team throws last
  state.phase = state.turn === 'red' ? 'aim' : 'pause';
  state.aiAt = state.time + 1.1;
  setPreset('draw');
}

function setPreset(kind) {
  if (kind === 'guard') {
    const target = { x: HOUSE.x - 265, y: HOUSE.y - 40 };
    state.weight = weightForSpeed(speedForRun(dist(HACK, target)));
    state.aimAngle = aimAt(target, state.curlDir, dist(HACK, target));
  } else if (kind === 'takeout') {
    const target = stonesInHouse(state.stones, 'blue')[0] || HOUSE;
    const run = dist(HACK, target) + 200;
    state.weight = weightForSpeed(speedForRun(run));
    state.aimAngle = aimAt(target, state.curlDir, run);
  } else {
    state.weight = weightForSpeed(speedForRun(dist(HACK, HOUSE)));
    state.aimAngle = aimAt(HOUSE, state.curlDir, dist(HACK, HOUSE));
  }
}

function deliver(team, angle, speed, curlDir) {
  const stone = makeStone(team, HACK.x, HACK.y);
  stone.vx = Math.cos(angle) * speed;
  stone.vy = Math.sin(angle) * speed;
  stone.spin = curlDir;
  stone.live = true;
  state.stones.push(stone);
  state.active = stone;
  state.thrown[team]++;
  state.phase = 'sliding';
  state.sweep = 0; state.scrub = 0;
}

function deliverPlayer() {
  if (state.phase === 'over') { resetMatch(); return; }
  if (state.phase !== 'aim' || state.turn !== 'red') return;
  ensureAudio();
  const speed = MIN_SPEED + state.weight * (MAX_SPEED - MIN_SPEED);
  deliver('red', state.aimAngle, speed, state.curlDir);
}

function deliverAi() {
  const shot = planAiShot(state);
  say(`Blue skip: “${shot.call}”`, 2.2);
  deliver('blue', shot.angle, shot.speed, shot.curlDir);
}

// After every stone stops: clear dead stones, then next turn or score the end.
function settle() {
  state.active = null;
  setRumble(0);
  state.stones = state.stones.filter((s) => {
    if (outOfPlay(s)) return false;
    if (!s.touched && s.x < HOG_X) return false;   // hogged stone comes off
    return true;
  });
  const done = state.thrown.red >= STONES_PER_END && state.thrown.blue >= STONES_PER_END;
  if (done) { scoreEnd(); return; }
  state.turn = otherTeam(state.turn);
  if (state.turn === 'red') {
    state.phase = 'aim';
    setPreset(stonesInHouse(state.stones, 'blue').length ? 'takeout' : 'draw');
    if (state.thrown.red === STONES_PER_END - 1)
      say(state.hammer === 'red' ? 'Last stone — the hammer is yours.' : 'Your last stone of the end.', 2.6);
  } else {
    state.phase = 'pause';
    state.aiAt = state.time + 1.15;
  }
}

function scoreEnd() {
  const red = stonesInHouse(state.stones, 'red');
  const blue = stonesInHouse(state.stones, 'blue');
  let scorer = null, points = 0;
  if (red.length || blue.length) {
    scorer = !blue.length || (red.length && dist(red[0], HOUSE) < dist(blue[0], HOUSE)) ? 'red' : 'blue';
    const bestLoser = stonesInHouse(state.stones, otherTeam(scorer))[0];
    const limit = bestLoser ? dist(bestLoser, HOUSE) : Infinity;
    points = stonesInHouse(state.stones, scorer).filter((s) => dist(s, HOUSE) < limit).length;
  }
  const record = { red: scorer === 'red' ? points : 0, blue: scorer === 'blue' ? points : 0 };
  state.endScores.push(record);
  state.score.red += record.red;
  state.score.blue += record.blue;
  if (scorer) state.hammer = otherTeam(scorer);   // blank end: hammer stays
  const tied = state.score.red === state.score.blue;
  if (state.end >= ENDS && !tied) {
    state.phase = 'over';
    say(state.score.red > state.score.blue ? 'Red takes the match!' : 'Blue takes the match.', 6);
    return;
  }
  say(scorer
    ? `End ${state.end}: ${scorer.toUpperCase()} scores ${points}. ${state.hammer.toUpperCase()} has the hammer.`
    : `End ${state.end} blanked — hammer stays with ${state.hammer.toUpperCase()}.`, 3.6);
  state.end++;
  state.phase = 'pause';
  state.pauseUntil = state.time + 3.4;
  state.pendingEnd = true;
}

function update(dt) {
  state.time += dt;
  if (state.banner && state.time > state.bannerUntil) state.banner = '';
  for (const t of state.trail) t.life -= dt * 0.55;
  state.trail = state.trail.filter((t) => t.life > 0);

  if (state.phase === 'pause') {
    if (state.pendingEnd && state.time >= state.pauseUntil) {
      state.pendingEnd = false;
      startEnd();
    } else if (!state.pendingEnd && state.turn === 'blue' && state.time >= state.aiAt) {
      deliverAi();
    }
  }
  if (state.phase === 'sliding') {
    // Sweeping: holding and scrubbing the mouse (or holding Space) brushes
    // the ice ahead of a red stone; blue sweeps its own with fixed effort.
    if (state.active && state.active.team === 'red') {
      const target = state.holding ? clamp(0.45 + state.scrub, 0, 1) : 0;
      state.sweep += (target - state.sweep) * Math.min(1, dt * 9);
      state.scrub = Math.max(0, state.scrub - dt * 2.2);
      if (state.sweep > 0.25 && Math.random() < dt * 7) brushSwish();
    } else {
      state.sweep = 0.55;
    }
    stepWorld(state.stones, dt, state.sweep, state.active, (rel) => stoneClick(rel));
    if (state.active && speedOf(state.active) > 30) {
      const s = state.active;
      state.trail.push({ x: s.x + (s.vx / speedOf(s)) * 34, y: s.y + (s.vy / speedOf(s)) * 34, angle: Math.atan2(s.vy, s.vx), life: 0.4 + state.sweep * 0.6 });
      if (state.trail.length > 90) state.trail.shift();
      setRumble(clamp(speedOf(s) / 480, 0, 1));
    }
    if (!anyMoving(state.stones)) settle();
  }
}

function draw() {
  drawArena(g);
  drawSheet(g);
  drawBrushTrail(g, state.trail);
  const counting = stonesInHouse(state.stones)[0];
  const speed = MIN_SPEED + state.weight * (MAX_SPEED - MIN_SPEED);
  drawAim(g, state, predictPath(state.aimAngle, speed, state.curlDir));
  for (const s of state.stones) drawStone(g, s, s === counting && state.phase !== 'sliding');
  if (state.phase === 'aim' && state.turn === 'red') {
    const ready = makeStone('red', HACK.x, HACK.y);
    ready.angle = state.curlDir * 0.6;
    drawStone(g, ready, false);
  }
  if (state.phase === 'sliding' && state.active)
    drawSweepers(g, state.active, state.sweep, state.time, state.active.team);
  drawScoreboard(g, state);
  drawControls(g, state);
  drawBanner(g, state);
  drawHelp(g, state);
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  update(dt);
  draw();
  requestAnimationFrame(frame);
}

// ---- input ---------------------------------------------------------------
function canvasPoint(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) * (canvas.width / rect.width),
    y: (event.clientY - rect.top) * (canvas.height / rect.height),
  };
}

canvas.addEventListener('pointermove', (event) => {
  const p = canvasPoint(event);
  const dx = p.x - state.mouse.x, dy = p.y - state.mouse.y;
  state.scrub = clamp(state.scrub + Math.hypot(dx, dy) / 130, 0, 0.6);
  state.mouse = p;
  if (state.phase === 'aim' && p.x > HACK.x + 40)
    state.aimAngle = clamp(Math.atan2(p.y - HACK.y, p.x - HACK.x), -0.34, 0.34);
});
canvas.addEventListener('pointerdown', (event) => {
  ensureAudio();
  const p = canvasPoint(event);
  const button = BUTTONS.find((b) => p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h);
  if (button) {
    if (button.id === 'deliver') deliverPlayer();
    else if (button.id === 'curl') { state.curlDir *= -1; setPreset('draw'); }
    else setPreset(button.id);
    return;
  }
  state.holding = true;
  if (state.phase === 'aim') deliverPlayer();
});
window.addEventListener('pointerup', () => { state.holding = false; });
canvas.addEventListener('wheel', (event) => {
  event.preventDefault();
  state.weight = clamp(state.weight - Math.sign(event.deltaY) * 0.025, 0, 1);
}, { passive: false });

window.addEventListener('keydown', (event) => {
  ensureAudio();
  const key = event.key.toLowerCase();
  if (key === ' ') { event.preventDefault(); state.holding = true; deliverPlayer(); }
  else if (key === 'arrowup') state.weight = clamp(state.weight + 0.02, 0, 1);
  else if (key === 'arrowdown') state.weight = clamp(state.weight - 0.02, 0, 1);
  else if (key === 'arrowleft') state.aimAngle = clamp(state.aimAngle - 0.004, -0.34, 0.34);
  else if (key === 'arrowright') state.aimAngle = clamp(state.aimAngle + 0.004, -0.34, 0.34);
  else if (key === 'q') state.curlDir = -1;
  else if (key === 'e') state.curlDir = 1;
  else if (key === 'h') state.showHelp = !state.showHelp;
  else if (key === 'm') say(toggleMute() ? 'Sound off.' : 'Sound on.', 1.4);
  else if (key === 'r') resetMatch();
});
window.addEventListener('keyup', (event) => {
  if (event.key === ' ') state.holding = false;
});

// ---- deterministic scenes for screenshots (?shot=cover|play|end) ---------
function place(team, x, y, angle = 0.6) {
  const s = makeStone(team, x, y);
  s.angle = angle; s.touched = true;
  state.stones.push(s);
  return s;
}
function shotScene(name) {
  resetMatch();
  state.end = 3; state.score = { red: 3, blue: 2 };
  state.endScores = [{ red: 2, blue: 0 }, { red: 1, blue: 2 }];
  state.hammer = 'red';
  place('blue', HOUSE.x - 118, HOUSE.y - 128, 2.1);          // guard
  place('red', HOUSE.x - 44, HOUSE.y + 58, 0.4);
  place('blue', HOUSE.x + 52, HOUSE.y - 40, 1.2);
  place('red', HOUSE.x + 8, HOUSE.y - 12, 2.8);              // shot rock
  place('blue', HOUSE.x + 96, HOUSE.y + 74, 0.9);
  place('red', HOUSE.x - 210, HOUSE.y + 96, 1.7);
  state.thrown = { red: 5, blue: 6 };
  if (name === 'cover') {
    // A red draw running in with both sweepers working and a brush trail.
    const s = place('red', 664, 466, 0.5);
    s.vx = 302; s.vy = -54; s.spin = 1; s.live = true;
    state.active = s; state.phase = 'sliding'; state.turn = 'red'; state.sweep = 0.92; state.holding = true; state.scrub = 0.6;
    for (let i = 0; i < 26; i++)
      state.trail.push({ x: 664 - i * 17, y: 466 + i * 3.4, angle: -0.18, life: 1 - i / 30 });
    say('Sweep! Sweep! Hard!', 30);
  } else if (name === 'play') {
    state.phase = 'aim'; state.turn = 'red'; state.thrown = { red: 6, blue: 6 };
    setPreset('takeout');
    say('Blue is counting two — the take-out is on.', 30);
  } else if (name === 'end') {
    state.end = 4; state.score = { red: 5, blue: 4 };
    state.endScores = [{ red: 2, blue: 0 }, { red: 1, blue: 2 }, { red: 2, blue: 0 }, { red: 0, blue: 2 }];
    state.banner = '';
    state.phase = 'over'; state.turn = 'red';
    state.thrown = { red: 8, blue: 8 };
    place('red', HOUSE.x - 22, HOUSE.y + 30, 1.4);
    place('blue', HOUSE.x + 128, HOUSE.y - 96, 2.4);
  } else if (name === 'help') {
    state.showHelp = true; state.phase = 'aim'; state.turn = 'red';
  }
}

const shot = new URLSearchParams(location.search).get('shot');
if (shot) shotScene(shot); else resetMatch();
requestAnimationFrame(frame);
