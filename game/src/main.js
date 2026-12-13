// Embermere Reel — boot, input (keyboard + mouse), and the frame loop.
import { VIEW } from './config.js';
import { newGame, update, pressAction, releaseAction, buyTackle, startDay } from './world.js';
import { drawScene } from './render.js';
import { drawHud, drawTitle, drawShop, drawLog, drawDayEnd } from './panels.js';
import { applyShot } from './shots.js';
import { setMuted, isMuted } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');
const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed')) || 20261213;
const g = newGame(seed);
const shot = params.get('shot');
if (shot) applyShot(g, shot);

const input = { left: false, right: false, hold: false };
let showLog = false;

function announce() {
  status.textContent = g.message || ('Day ' + g.day + ', caught ' + g.catchCount + ' fish, ' + g.coins + ' coins.');
}

function toGameCoords(ev) {
  const r = canvas.getBoundingClientRect();
  return {
    x: (ev.clientX - r.left) / r.width * VIEW.w,
    y: (ev.clientY - r.top) / r.height * VIEW.h,
  };
}

canvas.addEventListener('pointermove', (ev) => {
  const p = toGameCoords(ev);
  if (g.screen === 'play' && (g.phase === 'aim' || g.phase === 'charging')) {
    g.aimX = Math.min(1210, Math.max(520, p.x));
  }
  if (g.phase === 'fight') {
    input.left = p.x < 640;
    input.right = p.x >= 640;
  }
});
canvas.addEventListener('pointerdown', (ev) => {
  ev.preventDefault();
  const p = toGameCoords(ev);
  if (g.screen === 'shop') {
    // Click a tackle row to buy it.
    for (let i = 0; i < 4; i++) {
      const y = 258 + i * 88;
      if (p.x > 232 && p.x < 1048 && p.y > y && p.y < y + 74) { buyTackle(g, i); announce(); return; }
    }
    return;
  }
  if (showLog) { showLog = false; return; }
  input.hold = true;
  pressAction(g);
  announce();
});
window.addEventListener('pointerup', () => {
  input.hold = false;
  releaseAction(g);
});

window.addEventListener('keydown', (ev) => {
  const k = ev.key.toLowerCase();
  if ([' ', 'arrowleft', 'arrowright', 'arrowup', 'arrowdown'].includes(k)) ev.preventDefault();
  if (k === 'arrowleft' || k === 'a') input.left = true;
  if (k === 'arrowright' || k === 'd') input.right = true;
  if (k === 'm') { setMuted(!isMuted()); g.message = isMuted() ? 'Sound off.' : 'Sound on.'; g.messageT = 1.6; }
  if (k === 'b') {
    if (g.screen === 'play' || g.screen === 'dayend') g.screen = 'shop';
    else if (g.screen === 'shop') g.screen = 'play';
  }
  if (k === 'l' && g.screen === 'play') showLog = !showLog;
  if (k === 'escape') { showLog = false; if (g.screen === 'shop') g.screen = 'play'; }
  if (g.screen === 'shop' && ['1', '2', '3', '4'].includes(k)) buyTackle(g, Number(k) - 1);
  if ((k === ' ' || k === 'enter') && !ev.repeat) {
    input.hold = true;
    if (!showLog) pressAction(g);
    announce();
  }
  if (k === 'r' && g.screen === 'dayend') { g.day++; startDay(g); }
});
window.addEventListener('keyup', (ev) => {
  const k = ev.key.toLowerCase();
  if (k === 'arrowleft' || k === 'a') input.left = false;
  if (k === 'arrowright' || k === 'd') input.right = false;
  if (k === ' ' || k === 'enter') {
    input.hold = false;
    releaseAction(g);
  }
});

function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(0.05, (now - (frame.last || now)) / 1000);
  frame.last = now;
  if (!g.shotMode) update(g, dt, input);
  ctx.clearRect(0, 0, VIEW.w, VIEW.h);
  drawScene(ctx, g);
  if (g.screen === 'title') drawTitle(ctx, g);
  else {
    drawHud(ctx, g);
    if (g.screen === 'shop') drawShop(ctx, g);
    else if (g.screen === 'dayend') drawDayEnd(ctx, g);
    else if (showLog) drawLog(ctx, g);
  }
}
requestAnimationFrame(frame);
announce();
