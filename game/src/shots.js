// Deterministic screenshot states (?shot=cover|cast|fight|shop&seed=7).
// Each one is the real game, dealt a fixed hand: same seed, same lake,
// same fish — so the screenshots are honest renders of this code.
import { VIEW, speciesById } from './config.js';
import { startDay } from './world.js';

const SAMPLE_LOG = [
  { name: 'Lantern Perch', id: 'perch', kg: 0.9, coins: 13, at: '07:12' },
  { name: 'Mistveil Trout', id: 'trout', kg: 1.8, coins: 29, at: '08:03' },
  { name: 'Ember Koi', id: 'koi', kg: 2.7, coins: 58, at: '09:41' },
  { name: 'Cinder Minnow', id: 'minnow', kg: 0.3, coins: 5, at: '10:15' },
  { name: 'Glassjaw Pike', id: 'pike', kg: 4.1, coins: 96, at: '11:02' },
];

function stockTheDay(g, count) {
  g.dayCatch = SAMPLE_LOG.slice(0, count);
  g.dayEarned = g.dayCatch.reduce((s, e) => s + e.coins, 0);
  g.catchCount = 17 + count;
  g.bestKg = 4.1;
  g.coins = 640;
}

export function applyShot(g, shot) {
  g.shotMode = true;
  g.t = 12.4; // a fixed, lively moment for waves, birds and lantern flame
  // Ambient shadows, dealt by hand so every shot shows fish under the surface.
  g.shadows = [
    { x: 700, y: 540, dir: 1, speed: 0, size: 1.0, phase: 1.2, species: speciesById('trout') },
    { x: 1010, y: 590, dir: -1, speed: 0, size: 1.3, phase: 3.1, species: speciesById('pike') },
    { x: 860, y: 640, dir: 1, speed: 0, size: 0.8, phase: 5.0, species: speciesById('perch') },
    { x: 1150, y: 520, dir: -1, speed: 0, size: 0.9, phase: 2.2, species: speciesById('koi') },
    { x: 580, y: 620, dir: 1, speed: 0, size: 1.15, phase: 4.4, species: speciesById('eel') },
  ];
  if (shot === 'cover') {
    stockTheDay(g, 3);
    g.screen = 'title';
    g.clockMin = 7.4 * 60;
    g.phase = 'waiting';
    g.bobber = { x: 905, y: VIEW.waterY + 6, landed: true };
    return true;
  }
  if (shot === 'cast') {
    startDay(g);
    stockTheDay(g, 4);
    g.clockMin = 10.6 * 60;
    g.phase = 'waiting';
    g.bobber = { x: 918, y: VIEW.waterY + 6, landed: true };
    g.aimX = 918;
    g.message = 'Deep water… something big lives down there.';
    g.messageT = 99;
    return true;
  }
  if (shot === 'fight') {
    startDay(g);
    stockTheDay(g, 5);
    g.clockMin = 17.8 * 60; // golden hour, the lake lit amber
    g.phase = 'fight';
    g.bobber = { x: 812, y: VIEW.waterY + 6, landed: true };
    const species = speciesById('koi');
    g.fish = {
      species, kg: 3.1, coins: 64, dist: 382, tension: 0.68,
      runDir: 1, runT: 1, x: 812, y: VIEW.waterY - 38, leap: 0.62, slackT: 0,
    };
    g.message = 'Hooked! Hold to reel — ease off when the line screams.';
    g.messageT = 99;
    return true;
  }
  if (shot === 'shop') {
    startDay(g);
    stockTheDay(g, 5);
    g.clockMin = 18.6 * 60;
    g.tackle = { rod: 1, line: 1, lure: 0, lantern: 1 };
    g.phase = 'caught';
    g.lastCatch = SAMPLE_LOG[4];
    g.fish = { species: speciesById('pike'), kg: 4.1, coins: 96 };
    g.screen = 'shop';
    g.message = '';
    g.messageT = 0;
    return true;
  }
  return false;
}
