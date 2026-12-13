// Embermere Reel — game state and rules. Rendering lives in render.js;
// this file only decides what is true: the clock, the line, the fish.
import { SPECIES, TACKLE, DAY, VIEW, quotaForDay } from './config.js';
import { makeRng } from './random.js';
import { sfx } from './audio.js';

export function newGame(seed) {
  return {
    seed,
    rng: makeRng(seed),
    screen: 'title',        // title | play | shop | dayend
    phase: 'aim',           // aim | charging | flying | waiting | bite | fight | caught | snapped
    t: 0,
    day: 1,
    clockMin: DAY.startHour * 60,
    coins: 25,
    catchCount: 0,          // lifetime, shown big in the HUD
    dayCatch: [],           // today's log entries
    dayEarned: 0,
    bestKg: 0,
    tackle: { rod: 0, line: 0, lure: 0, lantern: 0 },
    aimX: 880,              // where the cast wants to land (mouse / arrows)
    power: 0,
    bobber: null,           // {x, y, vx, vy, landed}
    waitT: 0, biteIn: 0, nibbleAt: 0, biteWindow: 0,
    fish: null,             // hooked fish {species, kg, coins, dist, tension, runDir, runT, x, y, leap}
    shadows: [],            // ambient fish silhouettes under the surface
    ripples: [], splashes: [], floaters: [],
    message: '', messageT: 0,
    lastCatch: null,
    reelClickT: 0,
    paused: false,
    shotMode: false,
  };
}

export function endHour(g) { return DAY.baseEndHour + g.tackle.lantern; }
export function dayProgress(g) {
  const span = (endHour(g) - DAY.startHour) * 60;
  return Math.min(1, Math.max(0, (g.clockMin - DAY.startHour * 60) / span));
}
export function clockLabel(g) {
  const h = Math.floor(g.clockMin / 60), m = Math.floor(g.clockMin % 60);
  return String(h).padStart(2, '0') + ':' + String(m).padStart(2, '0');
}

function say(g, text, secs) { g.message = text; g.messageT = secs || 3; }

export function startDay(g) {
  g.clockMin = DAY.startHour * 60;
  g.dayCatch = [];
  g.dayEarned = 0;
  g.phase = 'aim';
  g.bobber = null; g.fish = null; g.power = 0;
  g.screen = 'play';
  say(g, 'Day ' + g.day + ' — the village asks for ' + quotaForDay(g.day) + ' coins of fish.', 4.5);
}

function pickSpecies(g, castDepth) {
  // Weighted by how close the cast depth is to the species' home depth;
  // a better lure pulls the deep, valuable ones up the list.
  const lurePull = g.tackle.lure * 0.09;
  const dusk = dayProgress(g);
  let total = 0;
  const weights = SPECIES.map((s) => {
    const closeness = Math.max(0.02, 1 - Math.abs(s.depth - castDepth) * 1.7);
    let w = closeness * closeness;
    if (s.rarity === 'uncommon') w *= 0.55;
    if (s.rarity === 'rare') w *= 0.2 + lurePull * 1.6;
    if (s.rarity === 'legendary') w *= (0.045 + lurePull * 1.1) * (0.5 + dusk);
    total += w;
    return w;
  });
  let roll = g.rng.next() * total;
  for (let i = 0; i < SPECIES.length; i++) {
    roll -= weights[i];
    if (roll <= 0) return SPECIES[i];
  }
  return SPECIES[0];
}

export function beginCharge(g) {
  if (g.screen !== 'play' || g.phase !== 'aim') return;
  g.phase = 'charging'; g.power = 0;
}

export function releaseCast(g) {
  if (g.phase !== 'charging') return;
  const rodBonus = g.tackle.rod * 55;
  const fromX = 392, fromY = 300;
  const targetX = Math.min(1210, Math.max(520, g.aimX));
  const reach = 0.45 + g.power * 0.55;
  const landX = fromX + (targetX - fromX) * reach + rodBonus * g.power;
  // Ballistics solved so the bobber really lands on landX: flight time T,
  // gravity 780, drop from rod tip (300) to the surface (444).
  const T = 0.75 + g.power * 0.4;
  const vy = (144 - 390 * T * T) / T;
  g.bobber = { x: fromX, y: fromY, vx: (landX - fromX) / T, vy, landed: false, landX };
  g.phase = 'flying';
  sfx.cast();
}

function landBobber(g) {
  const b = g.bobber;
  b.landed = true; b.y = VIEW.waterY + 6;
  g.phase = 'waiting';
  g.waitT = 0;
  const depth = Math.min(1, Math.max(0, (b.x - 520) / 690));
  g.castDepth = depth;
  const lureSpeed = 1 - g.tackle.lure * 0.16;
  g.biteIn = g.rng.range(2.2, 6.5) * lureSpeed;
  g.nibbleAt = g.biteIn * g.rng.range(0.35, 0.7);
  addRipple(g, b.x, b.y, 26);
  sfx.splash();
  say(g, depth > 0.66 ? 'Deep water… something big lives down there.' : depth > 0.33 ? 'A good cast, over the drop-off.' : 'Shallow and warm. Small fish, quick bites.', 2.6);
}

export function pressAction(g) {
  // One button (Space / click) does the phase-appropriate thing.
  if (g.screen === 'title') { startDay(g); return; }
  if (g.screen === 'dayend') { g.day++; startDay(g); return; }
  if (g.screen !== 'play') return;
  if (g.phase === 'aim') beginCharge(g);
  else if (g.phase === 'bite') hookFish(g);
  else if (g.phase === 'waiting') { g.phase = 'aim'; g.bobber = null; say(g, 'Reeled in empty. Cast again.', 1.6); }
}

export function releaseAction(g) {
  if (g.phase === 'charging') releaseCast(g);
}

function hookFish(g) {
  const species = pickSpecies(g, g.castDepth || 0.3);
  const kg = Math.round(g.rng.range(species.kg[0], species.kg[1]) * 10) / 10;
  const sizeBonus = 0.7 + (kg - species.kg[0]) / Math.max(0.1, species.kg[1] - species.kg[0]) * 0.8;
  g.fish = {
    species, kg,
    coins: Math.max(1, Math.round(species.coins * sizeBonus)),
    dist: Math.max(90, g.bobber.x - 430),
    tension: 0.45, runDir: g.rng.chance(0.5) ? -1 : 1, runT: g.rng.range(0.8, 1.8),
    x: g.bobber.x, y: VIEW.waterY + 26, leap: 0, slackT: 0,
  };
  g.phase = 'fight';
  addSplash(g, g.fish.x, VIEW.waterY + 4, 22);
  say(g, 'Hooked! Hold to reel — ease off when the line screams.', 3);
  sfx.bite();
}

function landFish(g) {
  const f = g.fish;
  const entry = { name: f.species.name, id: f.species.id, kg: f.kg, coins: f.coins, at: clockLabel(g) };
  g.dayCatch.push(entry);
  g.dayEarned += f.coins;
  g.coins += f.coins;
  g.catchCount++;
  g.bestKg = Math.max(g.bestKg, f.kg);
  g.lastCatch = entry;
  g.phase = 'caught';
  g.caughtT = 0;
  addFloater(g, 430, 250, '+' + f.coins + ' coins', '#ffd76b');
  addSplash(g, 440, VIEW.waterY + 2, 26);
  say(g, f.species.name + ' — ' + f.kg.toFixed(1) + ' kg, worth ' + f.coins + ' coins. Catch #' + g.catchCount + '!', 3.6);
  sfx.caught(); sfx.coin();
}

function loseFish(g, why) {
  g.phase = 'snapped'; g.caughtT = 0;
  say(g, why, 3);
  sfx.snap();
}

export function buyTackle(g, index) {
  const item = TACKLE[index];
  const level = g.tackle[item.id];
  if (level >= 3) { say(g, item.name + ' is already the best on the lake.', 2); sfx.denied(); return; }
  const price = item.prices[level + 1];
  if (g.coins < price) { say(g, 'Need ' + price + ' coins for the ' + item.name + ' upgrade.', 2.4); sfx.denied(); return; }
  g.coins -= price;
  g.tackle[item.id]++;
  say(g, item.name + ' upgraded: ' + item.blurb[g.tackle[item.id]] + '.', 3);
  sfx.buy();
}

export function addRipple(g, x, y, r) { g.ripples.push({ x, y, r: 4, max: r, a: 0.55 }); }
export function addSplash(g, x, y, n) {
  for (let i = 0; i < n; i++) {
    g.splashes.push({ x: x + g.rng.range(-14, 14), y, vx: g.rng.range(-70, 70), vy: g.rng.range(-190, -40), life: g.rng.range(0.35, 0.8) });
  }
}
export function addFloater(g, x, y, text, color) { g.floaters.push({ x, y, text, color, life: 1.8 }); }

function seedShadows(g) {
  while (g.shadows.length < 9) {
    g.shadows.push({
      x: g.rng.range(480, 1240), y: g.rng.range(VIEW.waterY + 60, 660),
      dir: g.rng.chance(0.5) ? -1 : 1, speed: g.rng.range(9, 30),
      size: g.rng.range(0.5, 1.5), phase: g.rng.range(0, 6.28),
      species: g.rng.pick(SPECIES),
    });
  }
}

export function update(g, dt, input) {
  g.t += dt;
  if (g.messageT > 0) g.messageT -= dt;
  seedShadows(g);
  for (const s of g.shadows) {
    s.x += s.dir * s.speed * dt;
    if (s.x < 440) s.dir = 1;
    if (s.x > 1260) s.dir = -1;
  }
  g.ripples = g.ripples.filter((r) => { r.r += 42 * dt; r.a -= dt * 0.5; return r.a > 0 && r.r < r.max + 30; });
  g.splashes = g.splashes.filter((p) => { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 620 * dt; p.life -= dt; return p.life > 0; });
  g.floaters = g.floaters.filter((f) => { f.y -= 34 * dt; f.life -= dt; return f.life > 0; });

  if (g.screen !== 'play' || g.paused) return;

  g.clockMin += dt * DAY.minutesPerSecond;
  if (g.clockMin >= endHour(g) * 60 && g.phase !== 'fight') {
    g.screen = 'dayend';
    g.phase = 'aim'; g.bobber = null;
    sfx.dayEnd();
    return;
  }

  if (input.left) g.aimX = Math.max(520, g.aimX - 420 * dt);
  if (input.right) g.aimX = Math.min(1210, g.aimX + 420 * dt);

  switch (g.phase) {
    case 'charging':
      g.power = Math.min(1, g.power + dt * 0.85);
      break;
    case 'flying': {
      const b = g.bobber;
      b.x += b.vx * dt; b.y += b.vy * dt; b.vy += 780 * dt;
      if (b.y >= VIEW.waterY + 6 && b.vy > 0) landBobber(g);
      break;
    }
    case 'waiting': {
      g.waitT += dt;
      if (Math.abs(g.waitT - g.nibbleAt) < dt) { sfx.nibble(); addRipple(g, g.bobber.x, g.bobber.y, 18); say(g, '…a nibble. Wait for the plunge!', 1.4); }
      if (g.rng.chance(dt * 0.7)) addRipple(g, g.bobber.x + g.rng.range(-30, 30), g.bobber.y + g.rng.range(-2, 8), 16);
      if (g.waitT >= g.biteIn) {
        g.phase = 'bite'; g.biteWindow = 0.85;
        addSplash(g, g.bobber.x, VIEW.waterY + 2, 14);
        say(g, 'BITE! Strike now — SPACE or click!', 1.2);
        sfx.bite();
      }
      break;
    }
    case 'bite':
      g.biteWindow -= dt;
      if (g.biteWindow <= 0) {
        g.phase = 'waiting'; g.waitT = 0;
        g.biteIn = g.rng.range(2.5, 6); g.nibbleAt = g.biteIn * 0.5;
        say(g, 'Too slow — it spat the hook and sulks below.', 2.4);
      }
      break;
    case 'fight': {
      const f = g.fish;
      const lineStrength = 1 + g.tackle.line * 0.28;
      const rodPower = 1 + g.tackle.rod * 0.22;
      f.runT -= dt;
      if (f.runT <= 0) { f.runDir = g.rng.chance(0.5) ? -1 : 1; f.runT = g.rng.range(0.7, 1.9); if (g.rng.chance(0.4)) { f.leap = 1; addSplash(g, f.x, VIEW.waterY + 2, 18); } }
      const reeling = input.hold;
      // Tension: reeling and the fish running away load the line; giving
      // line (not reeling) unloads it but lets the fish recover distance.
      let load = f.species.fight * 0.16 + (f.runDir > 0 ? 0.1 : -0.05);
      if (reeling) load += 0.24; else load -= 0.55;
      // Steering against the run (A/D or mouse side) calms the fish.
      const steer = (input.left ? -1 : 0) + (input.right ? 1 : 0);
      if (steer !== 0 && steer !== f.runDir) load -= 0.1;
      f.tension = Math.min(1.25, Math.max(0, f.tension + load * dt / lineStrength));
      if (reeling && f.tension < 0.92) {
        f.dist -= (74 + 52 * rodPower) * dt * (f.runDir > 0 ? 0.5 : 1);
        g.reelClickT -= dt;
        if (g.reelClickT <= 0) { sfx.reel(); g.reelClickT = 0.13; }
      } else if (!reeling) {
        f.dist += 17 * dt * f.species.fight;
      }
      if (f.tension > 0.85 && g.rng.chance(dt * 6)) sfx.strain();
      f.x = 430 + f.dist;
      f.leap = Math.max(0, f.leap - dt * 1.6);
      f.y = VIEW.waterY + 30 - Math.sin(Math.min(1, f.leap) * Math.PI) * 86;
      if (f.tension >= 1.12) { loseFish(g, 'The line snapped! The ' + f.species.name + ' keeps your lure as a trophy.'); break; }
      if (f.tension < 0.06) { f.slackT += dt; if (f.slackT > 2.2) { loseFish(g, 'Too much slack — the ' + f.species.name + ' shook free.'); break; } }
      else f.slackT = 0;
      if (f.dist > 960) { loseFish(g, 'It ran to the vents and broke you off.'); break; }
      if (f.dist <= 26) landFish(g);
      break;
    }
    case 'caught':
    case 'snapped':
      g.caughtT += dt;
      if (g.caughtT > 1.5) { g.phase = 'aim'; g.bobber = null; g.fish = null; g.power = 0; }
      break;
    default:
      break;
  }
}
