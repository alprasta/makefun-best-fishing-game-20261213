// Embermere Reel — HUD and panels: the counting, the log, the shop,
// and what the day was worth. All drawn over the lake from render.js.
import { VIEW, TACKLE, quotaForDay, speciesById } from './config.js';
import { clockLabel, dayProgress } from './world.js';
import { drawFish } from './fish.js';

const W = VIEW.w;

function panel(ctx, x, y, w, h, alpha) {
  ctx.fillStyle = 'rgba(10,26,42,' + (alpha == null ? 0.86 : alpha) + ')';
  ctx.strokeStyle = 'rgba(255,205,130,0.55)';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 16); ctx.fill(); ctx.stroke();
}
function text(ctx, s, x, y, size, color, align, weight) {
  ctx.fillStyle = color || '#f4ead2';
  ctx.font = (weight || 700) + ' ' + size + 'px system-ui, sans-serif';
  ctx.textAlign = align || 'left';
  ctx.fillText(s, x, y);
}
function coinIcon(ctx, x, y, r) {
  ctx.fillStyle = '#ffd76b';
  ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
  ctx.strokeStyle = '#b8860b'; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = '#8a5f00';
  ctx.font = '900 ' + Math.round(r * 1.25) + 'px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('c', x, y + r * 0.45);
}

export function drawHud(ctx, g) {
  panel(ctx, 14, 12, 940, 56, 0.78);
  text(ctx, 'DAY ' + g.day, 32, 48, 25, '#ffd98a');
  // Clock with a sun travelling the day bar.
  text(ctx, clockLabel(g), 132, 48, 25, '#ffffff');
  ctx.fillStyle = 'rgba(255,255,255,0.18)';
  ctx.beginPath(); ctx.roundRect(218, 32, 128, 12, 6); ctx.fill();
  const p = dayProgress(g);
  ctx.fillStyle = p > 0.85 ? '#ff9d5c' : '#ffd76b';
  ctx.beginPath(); ctx.roundRect(218, 32, Math.max(12, 128 * p), 12, 6); ctx.fill();
  coinIcon(ctx, 378, 40, 12);
  text(ctx, String(g.coins), 398, 49, 25, '#ffd76b');
  // The counted catch, impossible to miss.
  drawFish(ctx, speciesById('perch'), 500, 40, 0.42, 1, { phase: g.t });
  text(ctx, 'CAUGHT  ' + g.catchCount, 544, 49, 25, '#aee6c8');
  const quota = quotaForDay(g.day);
  text(ctx, 'today ' + g.dayEarned + ' / ' + quota + 'c', 938, 49, 20, g.dayEarned >= quota ? '#aee6c8' : '#f4ead2', 'right');

  // Mini log, top right: the day so far, newest first.
  panel(ctx, 968, 12, 298, 168, 0.78);
  text(ctx, "TODAY'S LOG", 986, 40, 17, '#ffd98a');
  text(ctx, g.dayCatch.length + ' fish · ' + g.dayEarned + 'c', 1248, 40, 16, '#aee6c8', 'right');
  if (!g.dayCatch.length) text(ctx, 'Nothing yet. The lake is patient.', 986, 72, 15, 'rgba(244,234,210,0.75)', 'left', 500);
  g.dayCatch.slice(-5).reverse().forEach((e, i) => {
    const y = 70 + i * 22;
    drawFish(ctx, speciesById(e.id), 1004, y - 5, 0.3, 1, { phase: i });
    text(ctx, e.name, 1032, y, 15, '#ffffff', 'left', 600);
    text(ctx, e.kg.toFixed(1) + 'kg · ' + e.coins + 'c', 1248, y, 15, '#ffd76b', 'right', 600);
  });

  // Message ribbon.
  if (g.messageT > 0 && g.message) {
    ctx.font = '700 21px system-ui, sans-serif';
    const w = Math.min(980, ctx.measureText(g.message).width + 52);
    panel(ctx, (W - w) / 2, 648, w, 48, 0.85);
    text(ctx, g.message, W / 2, 680, 21, '#fff6e0', 'center');
  }
  // Controls hint, bottom left.
  text(ctx, 'Mouse / ←→ aim · hold SPACE or mouse: cast & reel · B shop · L log · M mute', 20, 706, 15, 'rgba(255,255,255,0.82)', 'left', 600);

  // Cast power.
  if (g.phase === 'charging') {
    panel(ctx, 470, 560, 340, 54, 0.85);
    text(ctx, 'CAST POWER', 640, 584, 15, '#ffd98a', 'center');
    ctx.fillStyle = 'rgba(255,255,255,0.16)';
    ctx.beginPath(); ctx.roundRect(492, 592, 296, 14, 7); ctx.fill();
    ctx.fillStyle = g.power > 0.85 ? '#ff7a4d' : '#7fd68f';
    ctx.beginPath(); ctx.roundRect(492, 592, Math.max(14, 296 * g.power), 14, 7); ctx.fill();
  }
  // Fight: tension meter + distance, the heart of the game.
  if (g.phase === 'fight' && g.fish) {
    const f = g.fish;
    panel(ctx, 390, 86, 500, 104, 0.88);
    text(ctx, f.species.name + '  ·  ' + f.kg.toFixed(1) + ' kg  ·  ' + f.coins + 'c', 640, 116, 21, '#ffffff', 'center');
    text(ctx, 'LINE TENSION', 420, 146, 14, '#ffd98a');
    text(ctx, f.tension > 0.82 ? 'EASE OFF!' : f.tension < 0.16 ? 'TOO SLACK!' : 'hold to reel', 860, 146, 15,
      f.tension > 0.82 ? '#ff8a6b' : f.tension < 0.16 ? '#8fd0ff' : '#aee6c8', 'right');
    ctx.fillStyle = 'rgba(255,255,255,0.15)';
    ctx.beginPath(); ctx.roundRect(420, 154, 440, 18, 9); ctx.fill();
    // Safe zone painted under the fill.
    ctx.fillStyle = 'rgba(127,214,143,0.4)';
    ctx.fillRect(420 + 440 * 0.16, 154, 440 * 0.66, 18);
    ctx.fillStyle = f.tension > 0.82 ? '#ff5a3c' : f.tension > 0.62 ? '#ffb04d' : '#7fd68f';
    ctx.beginPath(); ctx.roundRect(420, 154, Math.max(18, 440 * Math.min(1, f.tension)), 18, 9); ctx.fill();
    text(ctx, Math.max(0, Math.round(f.dist / 9)) + ' m to the boat', 640, 186, 14, 'rgba(244,234,210,0.9)', 'center', 600);
  }
  // Caught card.
  if (g.screen === 'play' && g.phase === 'caught' && g.lastCatch) {
    const e = g.lastCatch;
    panel(ctx, 800, 470, 400, 132, 0.92);
    text(ctx, 'CAUGHT!  #' + g.catchCount, 1000, 506, 24, '#aee6c8', 'center');
    drawFish(ctx, speciesById(e.id), 890, 548, 0.85, 1, { phase: g.t * 2 });
    text(ctx, e.name, 952, 540, 21, '#ffffff');
    text(ctx, e.kg.toFixed(1) + ' kg · worth ' + e.coins + ' coins', 952, 568, 17, '#ffd76b', 'left', 600);
  }
  // Floaters (+coins).
  for (const f of g.floaters) {
    ctx.globalAlpha = Math.min(1, f.life);
    text(ctx, f.text, f.x, f.y, 26, f.color, 'center', 900);
    ctx.globalAlpha = 1;
  }
}

export function drawTitle(ctx, g) {
  ctx.fillStyle = 'rgba(8,20,36,0.34)';
  ctx.fillRect(0, 0, W, VIEW.h);
  text(ctx, 'EMBERMERE REEL', 640, 168, 84, '#fff3d6', 'center', 900);
  text(ctx, 'one boat · one crater lake · one day at a time', 640, 208, 24, '#ffd98a', 'center', 600);
  panel(ctx, 150, 500, 980, 158, 0.9);
  const lines = [
    ['AIM', 'mouse / ←→ : shallows, drop-off, deep vents'],
    ['CAST', 'hold SPACE / mouse for power, release'],
    ['BITE', 'wait for the plunge, strike fast'],
    ['REEL', 'hold to reel, ease off, steer A/D'],
    ['SELL', 'catches counted in the log · shop (B)'],
    ['DAY', 'meet the village quota before dusk'],
  ];
  lines.forEach(([k, v], i) => {
    const col = i % 2, row = Math.floor(i / 2);
    const x = 188 + col * 490, y = 544 + row * 40;
    text(ctx, k, x, y, 19, '#ffd76b');
    text(ctx, v, x + 76, y, 17, '#f4ead2', 'left', 500);
  });
  const pulse = 0.72 + Math.sin(g.t * 4) * 0.28;
  ctx.globalAlpha = pulse;
  text(ctx, 'Press SPACE or click to launch at dawn', 640, 694, 25, '#ffffff', 'center', 900);
  ctx.globalAlpha = 1;
}

export function drawShop(ctx, g) {
  ctx.fillStyle = 'rgba(8,20,36,0.55)';
  ctx.fillRect(0, 0, W, VIEW.h);
  panel(ctx, 190, 92, 900, 536, 0.96);
  text(ctx, "MABEL'S TACKLE SHOP", 640, 152, 40, '#fff3d6', 'center', 900);
  text(ctx, '“Fish honest, spend honest.”  —  press 1–4 or click to buy, B / Esc to return to the lake', 640, 186, 17, '#ffd98a', 'center', 500);
  coinIcon(ctx, 548, 222, 13);
  text(ctx, g.coins + ' coins', 570, 231, 24, '#ffd76b');
  TACKLE.forEach((item, i) => {
    const level = g.tackle[item.id];
    const y = 258 + i * 88;
    const maxed = level >= 3;
    const price = maxed ? null : item.prices[level + 1];
    const afford = !maxed && g.coins >= price;
    ctx.fillStyle = afford ? 'rgba(255,215,107,0.13)' : 'rgba(255,255,255,0.05)';
    ctx.strokeStyle = afford ? 'rgba(255,215,107,0.7)' : 'rgba(255,255,255,0.16)';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.roundRect(232, y, 816, 74, 12); ctx.fill(); ctx.stroke();
    text(ctx, String(i + 1), 262, y + 48, 28, '#ffd98a', 'center', 900);
    text(ctx, item.name, 300, y + 34, 23, '#ffffff');
    // Level pips.
    for (let p = 0; p < 3; p++) {
      ctx.fillStyle = p < level ? '#ffd76b' : 'rgba(255,255,255,0.2)';
      ctx.beginPath(); ctx.arc(306 + p * 24, y + 56, 7, 0, 7); ctx.fill();
    }
    text(ctx, item.blurb[level], 392, y + 58, 16, 'rgba(244,234,210,0.85)', 'left', 500);
    if (maxed) text(ctx, 'BEST ON THE LAKE', 1012, y + 46, 18, '#aee6c8', 'right');
    else {
      coinIcon(ctx, 920, y + 38, 11);
      text(ctx, String(price), 1012, y + 47, 25, afford ? '#ffd76b' : '#ff8a6b', 'right', 900);
      text(ctx, '→ ' + item.blurb[level + 1], 1012, y + 20, 14, 'rgba(244,234,210,0.7)', 'right', 500);
    }
  });
  // The log rides along: what today was worth, beside what it can buy.
  text(ctx, "Today: " + g.dayCatch.length + ' fish · ' + g.dayEarned + 'c earned · best ' + g.bestKg.toFixed(1) + ' kg · lifetime catch #' + g.catchCount,
    640, 612, 17, '#aee6c8', 'center', 600);
}

export function drawLog(ctx, g) {
  ctx.fillStyle = 'rgba(8,20,36,0.55)';
  ctx.fillRect(0, 0, W, VIEW.h);
  panel(ctx, 300, 84, 680, 552, 0.96);
  text(ctx, "THE DAY'S LOG — DAY " + g.day, 640, 140, 36, '#fff3d6', 'center', 900);
  text(ctx, g.dayCatch.length + ' fish counted · ' + g.dayEarned + ' coins · quota ' + quotaForDay(g.day) + 'c', 640, 176, 19, '#ffd98a', 'center', 600);
  if (!g.dayCatch.length) {
    text(ctx, 'An empty page. The fish are winning.', 640, 260, 20, 'rgba(244,234,210,0.8)', 'center', 500);
  }
  g.dayCatch.slice(-11).forEach((e, i) => {
    const y = 224 + i * 34;
    text(ctx, e.at, 352, y, 16, 'rgba(244,234,210,0.7)', 'left', 500);
    drawFish(ctx, speciesById(e.id), 448, y - 6, 0.36, 1, { phase: i * 1.3 });
    text(ctx, e.name, 492, y, 19, '#ffffff', 'left', 600);
    text(ctx, e.kg.toFixed(1) + ' kg', 800, y, 18, '#cfe8ff', 'right', 600);
    text(ctx, e.coins + ' c', 928, y, 18, '#ffd76b', 'right');
  });
  text(ctx, 'L / Esc to close', 640, 612, 16, 'rgba(244,234,210,0.75)', 'center', 500);
}

export function drawDayEnd(ctx, g) {
  ctx.fillStyle = 'rgba(8,16,34,0.5)';
  ctx.fillRect(0, 0, W, VIEW.h);
  panel(ctx, 290, 104, 700, 512, 0.96);
  const quota = quotaForDay(g.day);
  const met = g.dayEarned >= quota;
  text(ctx, 'DUSK ON EMBERMERE', 640, 166, 42, '#fff3d6', 'center', 900);
  text(ctx, 'Day ' + g.day + ' is counted and sold at the dock.', 640, 202, 19, '#ffd98a', 'center', 500);
  const rows = [
    ['Fish caught today', String(g.dayCatch.length)],
    ['What the day was worth', g.dayEarned + ' coins'],
    ['Village quota', quota + ' coins — ' + (met ? 'MET ✓' : 'missed')],
    ['Best fish ever', g.bestKg.toFixed(1) + ' kg'],
    ['Lifetime catch', '#' + g.catchCount],
    ['Coins in pocket', String(g.coins)],
  ];
  rows.forEach(([k, v], i) => {
    const y = 258 + i * 42;
    text(ctx, k, 372, y, 20, 'rgba(244,234,210,0.9)', 'left', 500);
    text(ctx, v, 908, y, 21, i === 2 ? (met ? '#aee6c8' : '#ff8a6b') : '#ffffff', 'right');
  });
  // Today's fish, lined up on the dock boards.
  g.dayCatch.slice(-8).forEach((e, i) => {
    drawFish(ctx, speciesById(e.id), 420 + i * 64, 530, 0.55, 1, { phase: i });
  });
  if (met) text(ctx, 'The village eats well. Tomorrow asks ' + quotaForDay(g.day + 1) + 'c.', 640, 578, 18, '#aee6c8', 'center', 600);
  const pulse = 0.72 + Math.sin(g.t * 4) * 0.28;
  ctx.globalAlpha = pulse;
  text(ctx, 'SPACE / click — launch day ' + (g.day + 1) + '   ·   B — shop first', 640, 606, 20, '#ffffff', 'center', 900);
  ctx.globalAlpha = 1;
}
