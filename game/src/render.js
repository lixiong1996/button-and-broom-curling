// Rendering: the sheet from above, granite stones, sweepers with a brush
// trail, and a scoreboard in the sport's own spirit.
import { VIEW, SHEET, HACK, HOUSE, HOG_X, BACK_X, STONE_R, TEAMS, ENDS, STONES_PER_END } from './config.js';

export const BUTTONS = [
  { id: 'draw',    label: 'DRAW',    x: 452, y: 664, w: 104, h: 40 },
  { id: 'guard',   label: 'GUARD',   x: 566, y: 664, w: 104, h: 40 },
  { id: 'takeout', label: 'TAKE-OUT', x: 680, y: 664, w: 124, h: 40 },
  { id: 'curl',    label: 'CURL ⟳',  x: 814, y: 664, w: 104, h: 40 },
  { id: 'deliver', label: 'DELIVER', x: 928, y: 664, w: 124, h: 40 },
];

const pebbles = [];
for (let i = 0; i < 900; i++) {
  const seed = Math.sin(i * 127.1) * 43758.5453;
  const seed2 = Math.sin(i * 311.7) * 12543.123;
  pebbles.push({ x: SHEET.x + (seed - Math.floor(seed)) * SHEET.w, y: SHEET.y + (seed2 - Math.floor(seed2)) * SHEET.h, r: 1 + (i % 3) * 0.5 });
}

function roundRect(g, x, y, w, h, r) {
  g.beginPath();
  g.moveTo(x + r, y);
  g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r);
  g.closePath();
}

export function drawArena(g) {
  const grad = g.createLinearGradient(0, 0, 0, VIEW.h);
  grad.addColorStop(0, '#12283f'); grad.addColorStop(1, '#0a1828');
  g.fillStyle = grad; g.fillRect(0, 0, VIEW.w, VIEW.h);
  // Boards and crowd dots around the sheet.
  g.fillStyle = '#1d3d5c'; roundRect(g, 28, 122, 1224, 552, 26); g.fill();
  for (let i = 0; i < 260; i++) {
    const s = Math.sin(i * 91.7) * 24634.6, s2 = Math.sin(i * 47.3) * 17834.2;
    g.fillStyle = `hsl(${(i * 37) % 360} 45% ${38 + (i % 5) * 7}%)`;
    g.beginPath();
    g.arc(40 + (s - Math.floor(s)) * 1200, 128 + (s2 - Math.floor(s2)) * 14, 3.2, 0, 6.29);
    g.fill();
  }
}

export function drawSheet(g) {
  const ice = g.createLinearGradient(SHEET.x, 0, SHEET.x + SHEET.w, 0);
  ice.addColorStop(0, '#e8f4fb'); ice.addColorStop(0.55, '#d9edf8'); ice.addColorStop(1, '#cfe7f5');
  g.fillStyle = ice; roundRect(g, SHEET.x, SHEET.y, SHEET.w, SHEET.h, 14); g.fill();
  g.fillStyle = 'rgba(120,170,205,0.20)';
  for (const p of pebbles) { g.beginPath(); g.arc(p.x, p.y, p.r, 0, 6.29); g.fill(); }
  // Centre line and tee line.
  g.strokeStyle = 'rgba(23,105,201,0.55)'; g.lineWidth = 3;
  g.beginPath(); g.moveTo(SHEET.x + 8, HOUSE.y); g.lineTo(SHEET.x + SHEET.w - 8, HOUSE.y); g.stroke();
  g.beginPath(); g.moveTo(HOUSE.x, SHEET.y + 8); g.lineTo(HOUSE.x, SHEET.y + SHEET.h - 8); g.stroke();
  // Hog line (red) and back line.
  g.strokeStyle = 'rgba(215,38,61,0.8)'; g.lineWidth = 7;
  g.beginPath(); g.moveTo(HOG_X, SHEET.y + 6); g.lineTo(HOG_X, SHEET.y + SHEET.h - 6); g.stroke();
  g.strokeStyle = 'rgba(30,60,90,0.65)'; g.lineWidth = 4;
  g.beginPath(); g.moveTo(BACK_X, SHEET.y + 6); g.lineTo(BACK_X, SHEET.y + SHEET.h - 6); g.stroke();
  // House rings: 12ft blue, 8ft white, 4ft red, button.
  const ringCols = ['#2f7fd0', '#f4fafd', '#d7263d', '#f4fafd'];
  HOUSE.rings.forEach((r, i) => {
    g.fillStyle = ringCols[i];
    g.beginPath(); g.arc(HOUSE.x, HOUSE.y, r, 0, 6.29); g.fill();
    g.strokeStyle = 'rgba(20,50,80,0.35)'; g.lineWidth = 2; g.stroke();
  });
  g.fillStyle = '#123a5e';
  g.beginPath(); g.arc(HOUSE.x, HOUSE.y, 4, 0, 6.29); g.fill();
  // Hack: two footholds at the delivery end.
  g.fillStyle = '#33506e';
  roundRect(g, HACK.x - 34, HACK.y - 26, 30, 12, 5); g.fill();
  roundRect(g, HACK.x - 34, HACK.y + 14, 30, 12, 5); g.fill();
  g.fillStyle = 'rgba(18,58,94,0.75)';
  g.font = '700 15px system-ui'; g.textAlign = 'center';
  g.fillText('HOG LINE', HOG_X, SHEET.y + 26);
  g.fillText('THE HOUSE', HOUSE.x, SHEET.y + SHEET.h - 14);
}

export function drawStone(g, s, highlighted) {
  g.save();
  g.translate(s.x, s.y);
  g.fillStyle = 'rgba(20,50,80,0.28)';
  g.beginPath(); g.ellipse(3, 5, STONE_R, STONE_R * 0.92, 0, 0, 6.29); g.fill();
  const granite = g.createRadialGradient(-5, -6, 3, 0, 0, STONE_R);
  granite.addColorStop(0, '#9fb2c1'); granite.addColorStop(0.7, '#61788c'); granite.addColorStop(1, '#40566b');
  g.fillStyle = granite;
  g.beginPath(); g.arc(0, 0, STONE_R, 0, 6.29); g.fill();
  g.strokeStyle = 'rgba(15,35,55,0.6)'; g.lineWidth = 1.6; g.stroke();
  // Running band speckle.
  g.fillStyle = 'rgba(230,242,250,0.5)';
  for (let i = 0; i < 7; i++) {
    const a = s.angle + i * 0.9;
    g.beginPath(); g.arc(Math.cos(a) * 11, Math.sin(a) * 11, 1.4, 0, 6.29); g.fill();
  }
  // Coloured handle, turned by the stone's rotation.
  const team = TEAMS[s.team];
  g.rotate(s.angle);
  g.fillStyle = team.main;
  roundRect(g, -11, -4.5, 22, 9, 4.5); g.fill();
  g.fillStyle = team.light;
  roundRect(g, -11, -4.5, 22, 3.4, 1.7); g.fill();
  g.fillStyle = team.dark;
  g.beginPath(); g.arc(0, 0, 3.4, 0, 6.29); g.fill();
  g.restore();
  if (highlighted) {
    g.strokeStyle = 'rgba(255,196,0,0.95)'; g.lineWidth = 3;
    g.setLineDash([6, 5]);
    g.beginPath(); g.arc(s.x, s.y, STONE_R + 7, 0, 6.29); g.stroke();
    g.setLineDash([]);
  }
}

// Two sweepers flanking the running stone, brooms scrubbing the ice ahead.
export function drawSweepers(g, stone, sweep, time, teamKey) {
  if (!stone) return;
  const speed = Math.hypot(stone.vx, stone.vy);
  if (speed < 8) return;
  const ux = stone.vx / speed, uy = stone.vy / speed;
  const px = -uy, py = ux;
  for (const side of [-1, 1]) {
    const bx = stone.x + ux * 30 + px * side * 40;
    const by = stone.y + uy * 30 + py * side * 40;
    const scrub = Math.sin(time * (sweep > 0.05 ? 26 : 5) + side) * (4 + sweep * 9);
    // Broom: shaft from the sweeper's hands to the brush head on the ice.
    const hx = stone.x + ux * 32 + px * side * (15 + scrub * 0.5);
    const hy = stone.y + uy * 32 + py * side * (15 + scrub * 0.5);
    g.strokeStyle = '#7a4a21'; g.lineWidth = 4; g.lineCap = 'round';
    g.beginPath(); g.moveTo(bx, by); g.lineTo(hx, hy); g.stroke();
    g.save(); g.translate(hx, hy); g.rotate(Math.atan2(uy, ux));
    g.fillStyle = sweep > 0.05 ? '#ffc400' : '#c9a227';
    roundRect(g, -4, -13, 9, 26, 3); g.fill();
    g.restore();
    // Sweeper from above: jacket, shoulders, head with a team cap.
    g.fillStyle = 'rgba(20,50,80,0.25)';
    g.beginPath(); g.ellipse(bx + 3, by + 5, 17, 13, Math.atan2(uy, ux), 0, 6.29); g.fill();
    g.fillStyle = TEAMS[teamKey].main;
    g.beginPath(); g.ellipse(bx, by, 17, 13, Math.atan2(uy, ux), 0, 6.29); g.fill();
    g.strokeStyle = TEAMS[teamKey].dark; g.lineWidth = 2; g.stroke();
    g.fillStyle = '#f2c49b';
    g.beginPath(); g.arc(bx - ux * 4, by - uy * 4, 7.6, 0, 6.29); g.fill();
    g.fillStyle = TEAMS[teamKey].dark;
    g.beginPath(); g.arc(bx - ux * 7, by - uy * 7, 7.2, 0, 6.29); g.fill();
    g.fillStyle = '#f2c49b';
    g.beginPath(); g.arc(bx - ux * 2, by - uy * 2, 5.4, 0, 6.29); g.fill();
  }
}

// Fading polished streaks the brushes leave on the ice.
export function drawBrushTrail(g, trail) {
  for (const t of trail) {
    g.fillStyle = `rgba(255,255,255,${0.55 * t.life})`;
    g.beginPath(); g.ellipse(t.x, t.y, 21, 11, t.angle, 0, 6.29); g.fill();
    g.fillStyle = `rgba(140,200,240,${0.35 * t.life})`;
    g.beginPath(); g.ellipse(t.x, t.y, 13, 6, t.angle, 0, 6.29); g.fill();
  }
}

export function drawAim(g, state, prediction) {
  if (state.phase !== 'aim') return;
  g.fillStyle = 'rgba(18,58,94,0.85)';
  for (const p of prediction.points) {
    g.beginPath(); g.arc(p.x, p.y, 4, 0, 6.29); g.fill();
  }
  const rest = prediction.rest;
  g.strokeStyle = 'rgba(215,38,61,0.9)'; g.lineWidth = 3;
  g.beginPath(); g.arc(rest.x, rest.y, STONE_R + 3, 0, 6.29); g.stroke();
  g.beginPath();
  g.moveTo(rest.x - 8, rest.y); g.lineTo(rest.x + 8, rest.y);
  g.moveTo(rest.x, rest.y - 8); g.lineTo(rest.x, rest.y + 8);
  g.stroke();
}

function stonePips(g, x, y, remaining, teamKey, alignRight) {
  for (let i = 0; i < STONES_PER_END; i++) {
    const px = alignRight ? x - i * 22 : x + i * 22;
    g.globalAlpha = i < remaining ? 1 : 0.22;
    g.fillStyle = '#61788c';
    g.beginPath(); g.arc(px, y, 8, 0, 6.29); g.fill();
    g.fillStyle = TEAMS[teamKey].main;
    roundRect(g, px - 6, y - 2.4, 12, 4.8, 2.4); g.fill();
  }
  g.globalAlpha = 1;
}

export function drawScoreboard(g, state) {
  g.fillStyle = 'rgba(8,22,38,0.92)';
  roundRect(g, 56, 18, 1168, 92, 16); g.fill();
  g.strokeStyle = 'rgba(140,195,235,0.4)'; g.lineWidth = 1.5; g.stroke();
  g.textAlign = 'left';
  g.fillStyle = '#eaf6ff'; g.font = '800 30px system-ui';
  g.fillText('BUTTON & BROOM', 84, 56);
  g.font = '600 16px system-ui'; g.fillStyle = '#9fc3dd';
  g.fillText('a curling match · you are RED', 86, 84);
  // End, hammer and score in the middle.
  g.textAlign = 'center';
  g.fillStyle = '#ffc400'; g.font = '800 21px system-ui';
  g.fillText(`END ${Math.min(state.end, ENDS)} / ${ENDS}`, 640, 48);
  g.fillStyle = '#eaf6ff'; g.font = '800 40px system-ui';
  g.fillText(`${state.score.red}  —  ${state.score.blue}`, 640, 92);
  g.font = '700 17px system-ui';
  g.fillStyle = TEAMS.red.light; g.fillText('RED' + (state.hammer === 'red' ? '  🔨 HAMMER' : ''), 470, 48);
  g.fillStyle = TEAMS.blue.light; g.fillText('BLUE' + (state.hammer === 'blue' ? '  🔨 HAMMER' : ''), 812, 48);
  stonePips(g, 398, 82, STONES_PER_END - state.thrown.red, 'red', false);
  stonePips(g, 884, 82, STONES_PER_END - state.thrown.blue, 'blue', true);
  // Per-end scores, curling-club style.
  g.textAlign = 'right'; g.font = '700 16px system-ui'; g.fillStyle = '#9fc3dd';
  const endsLine = state.endScores.map((e, i) => `E${i + 1} ${e.red}-${e.blue}`).join('   ') || 'first end';
  g.fillText(endsLine, 1196, 52);
  g.fillStyle = state.turn === 'red' ? TEAMS.red.light : TEAMS.blue.light;
  g.font = '800 18px system-ui';
  g.fillText(state.phase === 'over' ? 'MATCH OVER' : state.turn === 'red' ? 'YOUR STONE' : 'BLUE TO PLAY', 1196, 84);
}

export function drawControls(g, state) {
  // Weight meter.
  g.textAlign = 'left'; g.font = '700 15px system-ui'; g.fillStyle = '#cfe7f5';
  g.fillText('WEIGHT', 56, 678);
  g.fillStyle = 'rgba(255,255,255,0.16)'; roundRect(g, 56, 686, 300, 16, 8); g.fill();
  const grad = g.createLinearGradient(56, 0, 356, 0);
  grad.addColorStop(0, '#39c2a5'); grad.addColorStop(0.55, '#ffc400'); grad.addColorStop(1, '#d7263d');
  g.fillStyle = grad; roundRect(g, 56, 686, 300 * state.weight, 16, 8); g.fill();
  g.fillStyle = '#eaf6ff'; g.font = '700 14px system-ui';
  const label = state.weight < 0.2 ? 'guard weight' : state.weight < 0.38 ? 'draw weight' : state.weight < 0.58 ? 'hit weight' : 'take-out weight';
  g.fillText(label, 56, 660);
  // Curl direction readout.
  g.fillStyle = '#cfe7f5'; g.font = '700 15px system-ui';
  g.fillText(state.curlDir > 0 ? 'curl ↷ right' : 'curl ↶ left', 368, 678);
  for (const b of BUTTONS) {
    const active = (b.id === 'deliver' && state.phase === 'aim') || (b.id === 'curl');
    g.fillStyle = active ? '#1769c9' : 'rgba(255,255,255,0.13)';
    roundRect(g, b.x, b.y, b.w, b.h, 10); g.fill();
    g.strokeStyle = 'rgba(160,205,240,0.5)'; g.lineWidth = 1.2; g.stroke();
    g.fillStyle = '#eaf6ff'; g.font = '800 16px system-ui'; g.textAlign = 'center';
    g.fillText(b.id === 'curl' ? (state.curlDir > 0 ? 'CURL ↷' : 'CURL ↶') : b.label, b.x + b.w / 2, b.y + 26);
  }
  // Sweep meter while a stone runs.
  if (state.phase === 'sliding') {
    g.textAlign = 'right'; g.font = '800 16px system-ui';
    g.fillStyle = state.sweep > 0.05 ? '#ffc400' : '#9fc3dd';
    g.fillText(state.sweep > 0.05 ? 'SWEEPING! 🧹' : 'hold to sweep', 1224, 678);
    g.fillStyle = 'rgba(255,255,255,0.16)'; roundRect(g, 1064, 686, 160, 14, 7); g.fill();
    g.fillStyle = '#ffc400'; roundRect(g, 1064, 686, 160 * state.sweep, 14, 7); g.fill();
  }
}

export function drawBanner(g, state) {
  if (!state.banner) return;
  g.textAlign = 'center';
  g.font = '800 30px system-ui';
  const w = g.measureText(state.banner).width + 56;
  g.fillStyle = 'rgba(8,22,38,0.88)';
  roundRect(g, 640 - w / 2, 556, w, 52, 14); g.fill();
  g.strokeStyle = 'rgba(255,196,0,0.7)'; g.lineWidth = 1.6; g.stroke();
  g.fillStyle = '#fff7dd';
  g.fillText(state.banner, 640, 592);
}

export function drawHelp(g, state) {
  if (!state.showHelp && state.phase !== 'over') return;
  g.fillStyle = 'rgba(6,16,28,0.72)'; g.fillRect(0, 0, VIEW.w, VIEW.h);
  g.fillStyle = '#0e2438'; roundRect(g, 340, 150, 600, 420, 20); g.fill();
  g.strokeStyle = 'rgba(140,195,235,0.55)'; g.lineWidth = 2; g.stroke();
  g.textAlign = 'center'; g.fillStyle = '#eaf6ff';
  if (state.phase === 'over') {
    const won = state.score.red > state.score.blue;
    g.font = '900 46px system-ui';
    g.fillText(won ? '🏆 RED WINS!' : 'BLUE WINS', 640, 250);
    g.font = '800 34px system-ui';
    g.fillText(`${state.score.red} — ${state.score.blue}`, 640, 306);
    g.font = '600 19px system-ui'; g.fillStyle = '#bcdcf2';
    g.fillText(state.endScores.map((e, i) => `End ${i + 1}: ${e.red}-${e.blue}`).join('   ·   '), 640, 356);
    g.fillText('Press R or click DELIVER for a rematch.', 640, 430);
    return;
  }
  g.font = '900 36px system-ui'; g.fillText('HOW TO CURL', 640, 216);
  g.font = '600 19px system-ui'; g.fillStyle = '#cfe7f5'; g.textAlign = 'left';
  const lines = [
    '• Move the mouse to aim; the dotted line is the predicted run.',
    '• Wheel / ↑ ↓ sets the weight. Q / E flips the curl.',
    '• Click or Space delivers. DRAW / GUARD / TAKE-OUT presets help.',
    '• While your stone runs, hold mouse or Space and scrub to sweep:',
    '   sweeping straightens the line and carries the stone farther.',
    '• Closest stone to the button scores; only one team scores per end.',
    '• The hammer (last stone) passes to the team that did not score.',
    '• 8 stones each, 4 ends. H help · M mute · R restart.',
  ];
  lines.forEach((line, i) => g.fillText(line, 386, 268 + i * 34));
}
