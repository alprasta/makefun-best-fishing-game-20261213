// Embermere Reel — painting the crater lake. Everything is canvas paths:
// dawn-to-dusk sky, the caldera rim, pine shore, dock, boat, fisher, line.
import { VIEW } from './config.js';
import { dayProgress } from './world.js';
import { drawFish } from './fish.js';

const W = VIEW.w, H = VIEW.h, WY = VIEW.waterY;

function lerp(a, b, t) { return a + (b - a) * t; }
function mix(c1, c2, t) {
  return 'rgb(' + c1.map((v, i) => Math.round(lerp(v, c2[i], t))).join(',') + ')';
}
// Sky keyframes: dawn, morning, golden afternoon, dusk, lantern night.
const SKY = [
  { top: [58, 74, 128], mid: [232, 150, 110], low: [255, 205, 150], sun: [255, 190, 110] },
  { top: [62, 132, 196], mid: [140, 198, 232], low: [214, 240, 248], sun: [255, 244, 200] },
  { top: [70, 120, 190], mid: [168, 205, 228], low: [250, 226, 178], sun: [255, 226, 160] },
  { top: [52, 52, 110], mid: [214, 110, 96], low: [255, 170, 110], sun: [255, 140, 84] },
  { top: [10, 18, 48], mid: [30, 44, 92], low: [74, 84, 128], sun: [240, 244, 255] },
];
function skyAt(p) {
  const x = Math.min(0.999, Math.max(0, p)) * (SKY.length - 1);
  const i = Math.floor(x), t = x - i;
  const a = SKY[i], b = SKY[i + 1];
  return { top: mix(a.top, b.top, t), mid: mix(a.mid, b.mid, t), low: mix(a.low, b.low, t), sun: mix(a.sun, b.sun, t) };
}

function pine(ctx, x, y, s, color) {
  ctx.fillStyle = color;
  ctx.fillRect(x - 2 * s, y - 14 * s, 4 * s, 14 * s);
  for (let i = 0; i < 3; i++) {
    const w = (30 - i * 7) * s, yy = y - 12 * s - i * 20 * s;
    ctx.beginPath();
    ctx.moveTo(x - w / 2, yy); ctx.lineTo(x + w / 2, yy); ctx.lineTo(x, yy - 30 * s);
    ctx.closePath(); ctx.fill();
  }
}

export function drawScene(ctx, g) {
  const p = dayProgress(g);
  const sky = skyAt(p);
  const t = g.t;

  // Sky + sun/moon travelling its arc.
  const grad = ctx.createLinearGradient(0, 0, 0, WY);
  grad.addColorStop(0, sky.top); grad.addColorStop(0.62, sky.mid); grad.addColorStop(1, sky.low);
  ctx.fillStyle = grad; ctx.fillRect(0, 0, W, WY + 2);
  const sunX = lerp(190, 1090, p), sunY = 330 - Math.sin(p * Math.PI) * 250;
  const glow = ctx.createRadialGradient(sunX, sunY, 4, sunX, sunY, 150);
  glow.addColorStop(0, sky.sun); glow.addColorStop(0.25, 'rgba(255,220,160,0.45)'); glow.addColorStop(1, 'rgba(255,220,160,0)');
  ctx.fillStyle = glow; ctx.fillRect(sunX - 160, sunY - 160, 320, 320);
  ctx.fillStyle = sky.sun;
  ctx.beginPath(); ctx.arc(sunX, sunY, p > 0.93 ? 22 : 30, 0, 7); ctx.fill();
  if (p > 0.8) { // stars come out
    ctx.fillStyle = 'rgba(255,255,255,' + Math.min(0.9, (p - 0.8) * 4) + ')';
    for (let i = 0; i < 70; i++) {
      const sx = (i * 173) % W, sy = (i * 97) % 240;
      ctx.fillRect(sx, sy, 2, 2);
    }
  }
  // Clouds, drifting.
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  for (let i = 0; i < 6; i++) {
    const cx = ((i * 263 + t * (4 + i)) % (W + 260)) - 130;
    const cy = 52 + (i % 3) * 44;
    for (const [dx, dy, r] of [[0, 0, 34], [36, 6, 26], [-38, 8, 24], [8, -14, 26]]) {
      ctx.beginPath(); ctx.ellipse(cx + dx, cy + dy, r * 1.5, r * 0.55, 0, 0, 7); ctx.fill();
    }
  }
  // Birds.
  ctx.strokeStyle = 'rgba(30,44,66,0.8)'; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
  for (let i = 0; i < 5; i++) {
    const bx = ((i * 311 + t * 22) % (W + 120)) - 60;
    const by = 92 + (i % 3) * 30 + Math.sin(t * 2 + i) * 5;
    const flap = Math.sin(t * 7 + i * 1.7) * 6;
    ctx.beginPath();
    ctx.moveTo(bx - 13, by + flap); ctx.quadraticCurveTo(bx - 4, by - 5, bx, by);
    ctx.quadraticCurveTo(bx + 4, by - 5, bx + 13, by + flap);
    ctx.stroke();
  }

  // Caldera rim: layered ridges, snowless, ember-lit at the vent notch.
  ridge(ctx, [[0, 392], [150, 300], [300, 348], [470, 252], [610, 322], [760, 238], [920, 330], [1080, 272], [1280, 356]], '#3d5a74', WY);
  ridge(ctx, [[0, 420], [190, 340], [380, 392], [560, 316], [730, 386], [900, 322], [1090, 396], [1280, 344]], '#2c4a3e', WY);
  ctx.fillStyle = 'rgba(255,120,60,' + (0.35 + 0.2 * Math.sin(t * 2.3)) + ')';
  ctx.beginPath(); ctx.ellipse(760, 244, 26, 7, 0, 0, 7); ctx.fill();
  // Pine shore.
  for (let i = 0; i < 26; i++) {
    const x = 18 + i * 50 + ((i * 37) % 23);
    pine(ctx, x, WY + 4, 0.75 + ((i * 13) % 10) / 16, i % 2 ? '#1e4034' : '#26503f');
  }

  drawWater(ctx, g, sky, sunX, p);
  drawDock(ctx, g, p);
  drawBoatAndFisher(ctx, g);
  drawLineAndFish(ctx, g);
}

function ridge(ctx, pts, color, baseY) {
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.moveTo(0, baseY + 4);
  for (const [x, y] of pts) ctx.lineTo(x, y);
  ctx.lineTo(W, baseY + 4); ctx.closePath(); ctx.fill();
}

function drawWater(ctx, g, sky, sunX, p) {
  const t = g.t;
  const grad = ctx.createLinearGradient(0, WY, 0, H);
  grad.addColorStop(0, mix([64, 150, 168], [22, 48, 92], p));
  grad.addColorStop(0.35, mix([28, 104, 138], [14, 36, 76], p));
  grad.addColorStop(1, mix([10, 52, 88], [6, 20, 48], p));
  ctx.fillStyle = grad; ctx.fillRect(0, WY, W, H - WY);
  // Sun glitter path.
  ctx.fillStyle = 'rgba(255,224,160,0.5)';
  for (let i = 0; i < 46; i++) {
    const yy = WY + 8 + i * 6;
    const spread = 14 + i * 2.6;
    const xx = sunX + Math.sin(t * 2.4 + i * 1.9) * spread * 0.7;
    ctx.globalAlpha = Math.max(0.04, 0.5 - i * 0.011);
    ctx.fillRect(xx - spread / 2, yy, spread, 2.4);
  }
  ctx.globalAlpha = 1;
  // Wavelets.
  ctx.strokeStyle = 'rgba(220,245,255,0.35)'; ctx.lineWidth = 2;
  for (let row = 0; row < 7; row++) {
    const yy = WY + 22 + row * 36;
    ctx.beginPath();
    for (let x = 0; x <= W; x += 32) {
      const y = yy + Math.sin(x * 0.02 + t * (1.2 + row * 0.16) + row * 2) * 3;
      if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.globalAlpha = 0.16 + row * 0.05;
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  // Vent bubbles rising from the warm floor, right side.
  ctx.fillStyle = 'rgba(190,240,255,0.5)';
  for (let i = 0; i < 26; i++) {
    const bx = 980 + ((i * 53) % 240);
    const by = H - ((t * (16 + (i % 5) * 6) + i * 47) % 230);
    ctx.beginPath(); ctx.arc(bx + Math.sin(t * 3 + i) * 4, by, 1.6 + (i % 3), 0, 7); ctx.fill();
  }
  // Ambient fish shadows cruising under the surface.
  for (const s of g.shadows) {
    drawFish(ctx, s.species, s.x, s.y + Math.sin(t * 1.4 + s.phase) * 5, s.size, s.dir, { silhouette: true, phase: t + s.phase });
  }
  // Reeds + lily pads near the dock.
  ctx.strokeStyle = '#2e6b4a'; ctx.lineWidth = 3;
  for (let i = 0; i < 14; i++) {
    const x = 30 + i * 17;
    ctx.beginPath(); ctx.moveTo(x, WY + 46);
    ctx.quadraticCurveTo(x + Math.sin(t * 1.6 + i) * 6, WY + 8, x + Math.sin(t * 1.6 + i) * 10, WY - 26 - (i % 4) * 7);
    ctx.stroke();
  }
  for (const [x, y, r] of [[300, 512, 26], [352, 540, 19], [1180, 528, 24], [1126, 560, 16]]) {
    ctx.fillStyle = '#2f7d52';
    ctx.beginPath(); ctx.ellipse(x, y + Math.sin(t * 1.3 + x) * 2, r, r * 0.34, 0, 0.4, 6.6); ctx.fill();
    ctx.fillStyle = '#f2a7c3';
    ctx.beginPath(); ctx.arc(x + r * 0.3, y - 4, 5, 0, 7); ctx.fill();
  }
  // Ripples + splash particles.
  for (const r of g.ripples) {
    ctx.strokeStyle = 'rgba(230,250,255,' + Math.max(0, r.a) + ')'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(r.x, r.y, r.r, r.r * 0.3, 0, 0, 7); ctx.stroke();
  }
  ctx.fillStyle = 'rgba(235,250,255,0.9)';
  for (const s of g.splashes) { ctx.beginPath(); ctx.arc(s.x, s.y, 2.6, 0, 7); ctx.fill(); }
}

function drawDock(ctx, g, p) {
  const t = g.t;
  // Planks from the left shore.
  ctx.fillStyle = '#7a5230';
  ctx.fillRect(0, WY + 18, 252, 13);
  ctx.fillStyle = '#8f6238';
  for (let x = 4; x < 248; x += 34) ctx.fillRect(x, WY + 18, 28, 13);
  ctx.fillStyle = '#5d3d22';
  for (const x of [26, 118, 218]) ctx.fillRect(x, WY + 28, 12, 66);
  // Crates, barrel, coiled rope: the day's business waiting.
  ctx.fillStyle = '#9a6b3d'; ctx.fillRect(28, WY - 22, 42, 40);
  ctx.strokeStyle = '#6e4a26'; ctx.lineWidth = 3; ctx.strokeRect(28, WY - 22, 42, 40);
  ctx.beginPath(); ctx.moveTo(28, WY - 22); ctx.lineTo(70, WY + 18); ctx.moveTo(70, WY - 22); ctx.lineTo(28, WY + 18); ctx.stroke();
  ctx.fillStyle = '#7c4f2a';
  ctx.beginPath(); ctx.ellipse(104, WY - 2, 19, 22, 0, 0, 7); ctx.fill();
  ctx.strokeStyle = '#54371c'; ctx.beginPath(); ctx.ellipse(104, WY - 2, 19, 22, 0, 0, 7); ctx.stroke();
  ctx.strokeStyle = '#c9a86a'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.ellipse(168, WY + 12, 24, 8, 0, 0, 7); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(168, WY + 9, 16, 6, 0, 0, 7); ctx.stroke();
  // Lantern post — brighter as the day dies (and with lantern upgrades).
  ctx.fillStyle = '#4a3520'; ctx.fillRect(232, WY - 104, 8, 122);
  ctx.fillRect(214, WY - 112, 44, 8);
  const lit = 0.25 + p * 0.75 + g.tackle.lantern * 0.12;
  const lg = ctx.createRadialGradient(236, WY - 88, 2, 236, WY - 88, 92);
  lg.addColorStop(0, 'rgba(255,196,96,' + Math.min(0.95, lit) + ')');
  lg.addColorStop(1, 'rgba(255,196,96,0)');
  ctx.fillStyle = lg; ctx.fillRect(140, WY - 184, 192, 192);
  ctx.fillStyle = '#2c2c34'; ctx.fillRect(224, WY - 104, 24, 34);
  ctx.fillStyle = '#ffd98a'; ctx.fillRect(228, WY - 99, 16, 24);
  ctx.fillStyle = '#ff9d3c';
  ctx.beginPath(); ctx.ellipse(236, WY - 86 + Math.sin(t * 9) * 1.2, 4.5, 8, 0, 0, 7); ctx.fill();
}

export function rodTip(g) {
  // The fisher leans with the phase: back while charging, bent in a fight.
  let bend = 0;
  if (g.phase === 'charging') bend = -g.power * 46;
  if (g.phase === 'fight' && g.fish) bend = g.fish.tension * 58;
  if (g.phase === 'bite') bend = 30;
  return { x: 392 + bend, y: 296 + Math.abs(bend) * 0.32 };
}

function drawBoatAndFisher(ctx, g) {
  const t = g.t;
  const bob = Math.sin(t * 1.5) * 3;
  const bx = 330, by = WY + 34 + bob;
  // Reflection.
  ctx.fillStyle = 'rgba(20,50,80,0.35)';
  ctx.beginPath(); ctx.ellipse(bx + 40, by + 52, 128, 13, 0, 0, 7); ctx.fill();
  // Hull.
  const hull = ctx.createLinearGradient(0, by - 18, 0, by + 44);
  hull.addColorStop(0, '#a05c33'); hull.addColorStop(1, '#6e3d1f');
  ctx.fillStyle = hull;
  ctx.beginPath();
  ctx.moveTo(bx - 118, by - 16);
  ctx.quadraticCurveTo(bx - 96, by + 34, bx - 30, by + 42);
  ctx.lineTo(bx + 104, by + 42);
  ctx.quadraticCurveTo(bx + 142, by + 26, bx + 152, by - 20);
  ctx.quadraticCurveTo(bx + 40, by - 4, bx - 118, by - 16);
  ctx.fill();
  ctx.fillStyle = '#c47f47'; ctx.fillRect(bx - 112, by - 20, 258, 9);
  ctx.strokeStyle = 'rgba(70,40,18,0.6)'; ctx.lineWidth = 2;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath(); ctx.moveTo(bx - 100 + i * 8, by + 2 + i * 13);
    ctx.quadraticCurveTo(bx + 30, by + 12 + i * 13, bx + 138 - i * 10, by - 2 + i * 12); ctx.stroke();
  }
  // Bench, tackle box, bucket of the day's catch.
  ctx.fillStyle = '#8a5a34'; ctx.fillRect(bx - 66, by - 26, 74, 10);
  ctx.fillStyle = '#b83a2e'; ctx.fillRect(bx - 104, by - 38, 40, 24);
  ctx.fillStyle = '#8e2a20'; ctx.fillRect(bx - 104, by - 38, 40, 7);
  ctx.fillStyle = '#5d7d8c';
  ctx.beginPath(); ctx.moveTo(bx + 92, by - 34); ctx.lineTo(bx + 128, by - 34); ctx.lineTo(bx + 122, by - 6); ctx.lineTo(bx + 98, by - 6); ctx.closePath(); ctx.fill();
  if (g.dayCatch.length) {
    const last = g.dayCatch[g.dayCatch.length - 1];
    drawFish(ctx, { body: '#e8b04b', fin: '#c47b2a', belly: '#f7e3b0' }, bx + 110, by - 40, 0.42, 1, { angle: -0.5, phase: t });
    void last;
  }
  // Fisher: raincoat, hat, scarf — leaning into the work.
  const fx = bx + 6, fy = by - 26;
  const lean = g.phase === 'charging' ? -g.power * 10 : g.phase === 'fight' && g.fish ? g.fish.tension * 13 : 3;
  ctx.save(); ctx.translate(fx, fy); ctx.rotate(lean * 0.008);
  ctx.fillStyle = '#2e4a5e'; // legs
  ctx.fillRect(-16, -34, 13, 36); ctx.fillRect(4, -34, 13, 36);
  ctx.fillStyle = '#1c2c38'; ctx.fillRect(-18, -2, 18, 7); ctx.fillRect(3, -2, 18, 7);
  const coat = ctx.createLinearGradient(0, -104, 0, -30);
  coat.addColorStop(0, '#e8a13c'); coat.addColorStop(1, '#c97a24');
  ctx.fillStyle = coat; // coat body
  ctx.beginPath();
  ctx.moveTo(-22, -30); ctx.quadraticCurveTo(-26, -88, -12, -102);
  ctx.lineTo(16, -102); ctx.quadraticCurveTo(28, -84, 24, -30);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#a8641c'; ctx.fillRect(-22, -44, 46, 8); // belt
  ctx.fillStyle = '#f0c297'; // head
  ctx.beginPath(); ctx.arc(4, -118, 15, 0, 7); ctx.fill();
  ctx.fillStyle = '#6e4a26'; // beard
  ctx.beginPath(); ctx.ellipse(10, -108, 9, 8, 0.4, 0, 7); ctx.fill();
  ctx.fillStyle = '#37586e'; // sou'wester hat
  ctx.beginPath(); ctx.ellipse(2, -128, 25, 7, -0.08, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.ellipse(0, -136, 15, 10, 0, Math.PI, 0); ctx.fill();
  ctx.fillStyle = '#b83a2e'; // scarf
  ctx.fillRect(-9, -106, 27, 9);
  ctx.fillRect(-14, -100, 9, 22 + Math.sin(t * 3) * 3);
  // Arms to the rod grip.
  ctx.strokeStyle = '#d98e2e'; ctx.lineWidth = 12; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(14, -92); ctx.quadraticCurveTo(38, -84, 52, -66); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(10, -80); ctx.quadraticCurveTo(30, -66, 44, -52); ctx.stroke();
  ctx.fillStyle = '#f0c297';
  ctx.beginPath(); ctx.arc(54, -64, 7, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.arc(45, -50, 7, 0, 7); ctx.fill();
  ctx.restore();
  // Rod, bent by the phase.
  const tip = rodTip(g);
  const gripX = fx + 52, gripY = fy - 62;
  ctx.strokeStyle = '#5d4028'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(gripX - 16, gripY + 14);
  ctx.quadraticCurveTo(lerp(gripX, tip.x, 0.55), lerp(gripY, tip.y, 0.55) - 26, tip.x, tip.y);
  ctx.stroke();
  ctx.strokeStyle = '#8a6238'; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.moveTo(gripX, gripY);
  ctx.quadraticCurveTo(lerp(gripX, tip.x, 0.55), lerp(gripY, tip.y, 0.55) - 26, tip.x, tip.y);
  ctx.stroke();
  // Reel.
  ctx.fillStyle = '#39424e'; ctx.beginPath(); ctx.arc(gripX + 4, gripY + 12, 9, 0, 7); ctx.fill();
  ctx.fillStyle = '#c8d4e2'; ctx.beginPath(); ctx.arc(gripX + 4, gripY + 12, 4, 0, 7); ctx.fill();
}

function drawLineAndFish(ctx, g) {
  const t = g.t;
  const tip = rodTip(g);
  ctx.lineCap = 'round';
  if (g.phase === 'aim' || g.phase === 'charging') {
    // Aim marker + dotted cast arc preview.
    const ax = g.aimX;
    ctx.strokeStyle = 'rgba(255,240,200,0.85)'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.ellipse(ax, WY + 8, 30 + Math.sin(t * 4) * 4, 9, 0, 0, 7); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(ax, WY + 8, 13, 4.5, 0, 0, 7); ctx.stroke();
    ctx.fillStyle = 'rgba(255,240,200,0.9)';
    ctx.font = '700 15px system-ui, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(ax > 950 ? 'DEEP — big fish' : ax > 720 ? 'drop-off' : 'shallows', ax, WY - 14);
    if (g.phase === 'charging') {
      ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.setLineDash([3, 9]); ctx.lineWidth = 2.6;
      ctx.beginPath();
      const reach = 0.45 + g.power * 0.55;
      const landX = 392 + (ax - 392) * reach + g.tackle.rod * 55 * g.power;
      ctx.moveTo(tip.x, tip.y);
      ctx.quadraticCurveTo((tip.x + landX) / 2, tip.y - 130 - g.power * 90, landX, WY + 6);
      ctx.stroke(); ctx.setLineDash([]);
    }
    // Lure dangling from the tip.
    const sway = Math.sin(t * 2.2) * 7;
    ctx.strokeStyle = 'rgba(240,248,255,0.85)'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(tip.x, tip.y); ctx.lineTo(tip.x + sway, tip.y + 44); ctx.stroke();
    ctx.fillStyle = '#ffd76b';
    ctx.beginPath(); ctx.ellipse(tip.x + sway, tip.y + 50, 5, 9, sway * 0.03, 0, 7); ctx.fill();
    return;
  }
  if (g.phase === 'caught' && g.fish) {
    drawFish(ctx, g.fish.species, 486, 330 + Math.sin(t * 6) * 4, 1.25, 1, { phase: t * 3, angle: -0.24 });
    return;
  }
  if (!g.bobber && !(g.phase === 'fight' && g.fish)) return;
  const target = g.phase === 'fight' && g.fish
    ? { x: g.fish.x + 34, y: g.fish.y }
    : { x: g.bobber.x, y: g.bobber.y };
  // The line: taut and singing in a fight, slack catenary while waiting.
  const taut = g.phase === 'fight' ? Math.min(1, g.fish.tension) : 0.12;
  const sag = lerp(56, 4, taut);
  ctx.strokeStyle = g.phase === 'fight' && g.fish.tension > 0.82 ? 'rgba(255,120,90,0.95)' : 'rgba(245,250,255,0.92)';
  ctx.lineWidth = g.phase === 'fight' ? 2.2 : 1.7;
  ctx.beginPath(); ctx.moveTo(tip.x, tip.y);
  ctx.quadraticCurveTo((tip.x + target.x) / 2, (tip.y + target.y) / 2 + sag, target.x, target.y);
  ctx.stroke();

  if (g.phase === 'flying' || g.phase === 'waiting' || g.phase === 'bite') {
    const b = g.bobber;
    const dip = g.phase === 'bite' ? 13 : Math.sin(t * 3.2) * 2.4;
    ctx.fillStyle = '#e8452e';
    ctx.beginPath(); ctx.arc(b.x, b.y + dip - 4, 8, Math.PI, 0); ctx.fill();
    ctx.fillStyle = '#fff6e8';
    ctx.beginPath(); ctx.arc(b.x, b.y + dip - 4, 8, 0, Math.PI); ctx.fill();
    ctx.strokeStyle = '#8e2a20'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(b.x, b.y + dip - 12); ctx.lineTo(b.x, b.y + dip - 20); ctx.stroke();
    if (g.phase === 'bite') {
      ctx.fillStyle = '#ffd76b';
      ctx.font = '900 54px system-ui, sans-serif'; ctx.textAlign = 'center';
      ctx.strokeStyle = 'rgba(60,30,0,0.85)'; ctx.lineWidth = 7;
      ctx.strokeText('!', b.x, b.y - 44 + Math.sin(t * 14) * 4);
      ctx.fillText('!', b.x, b.y - 44 + Math.sin(t * 14) * 4);
    }
  }
  if (g.phase === 'fight' && g.fish) {
    const f = g.fish;
    const size = 0.85 + Math.min(1.1, f.kg / 7);
    drawFish(ctx, f.species, f.x, f.y, size, f.runDir > 0 ? 1 : -1, {
      phase: t * 2.2, openMouth: true,
      angle: f.leap > 0 ? -0.5 * f.runDir : Math.sin(t * 5) * 0.12,
    });
    // Spray where it thrashes at the surface.
    if (f.y > WY - 6 && Math.random() < 0.6) {
      ctx.fillStyle = 'rgba(235,250,255,0.85)';
      for (let i = 0; i < 7; i++) {
        ctx.beginPath();
        ctx.arc(f.x + (Math.random() - 0.5) * 80, WY + 2 - Math.random() * 20, 2.4, 0, 7);
        ctx.fill();
      }
    }
  }
  if (g.phase === 'caught' && g.lastCatch) {
    // The prize, held up beside the boat for the counting.
    const species = g.fish ? g.fish.species : null;
    if (species) {
      drawFish(ctx, species, 486, 330 + Math.sin(t * 6) * 4, 1.25, 1, { phase: t * 3, angle: -0.24 });
    }
  }
}
