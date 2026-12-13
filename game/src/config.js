// Embermere Reel — every invented fish, price and tackle item in one place.
// The lake is a flooded volcanic crater: warm vents below, pine shore above,
// and species that exist nowhere else (because we made them up).

export const VIEW = { w: 1280, h: 720, waterY: 438 };

// depth: 0 = surface skimmer, 1 = vent-floor dweller. Cast farther (and later
// in the day) to meet the deep ones. fight = how hard it pulls on the line.
export const SPECIES = [
  { id: 'minnow',  name: 'Cinder Minnow',   depth: 0.08, kg: [0.1, 0.4],  coins: 4,   fight: 0.25, body: '#e8b04b', fin: '#c47b2a', belly: '#f7e3b0', rarity: 'common' },
  { id: 'perch',   name: 'Lantern Perch',   depth: 0.22, kg: [0.4, 1.1],  coins: 11,  fight: 0.45, body: '#f2d06b', fin: '#e08a2e', belly: '#fff3c4', rarity: 'common', stripes: true },
  { id: 'trout',   name: 'Mistveil Trout',  depth: 0.38, kg: [0.8, 2.4],  coins: 24,  fight: 0.7,  body: '#7fb7c9', fin: '#3e7d99', belly: '#e6f4f7', rarity: 'uncommon', spots: true },
  { id: 'koi',     name: 'Ember Koi',       depth: 0.5,  kg: [1.2, 3.6],  coins: 46,  fight: 0.85, body: '#f0763a', fin: '#b83a1e', belly: '#ffd9b8', rarity: 'uncommon', patches: true },
  { id: 'pike',    name: 'Glassjaw Pike',   depth: 0.62, kg: [2.0, 5.5],  coins: 78,  fight: 1.15, body: '#5d9e7a', fin: '#2e6b4a', belly: '#d9efdd', rarity: 'rare', long: true },
  { id: 'eel',     name: 'Ventglass Eel',   depth: 0.78, kg: [1.5, 4.2],  coins: 120, fight: 1.3,  body: '#8a6fd6', fin: '#54389e', belly: '#e2d8ff', rarity: 'rare', eel: true, glow: '#b79cff' },
  { id: 'sturgeon',name: 'Old Caldera',     depth: 0.9,  kg: [6.0, 14.0], coins: 260, fight: 1.7,  body: '#4a5d75', fin: '#26344a', belly: '#c8d4e2', rarity: 'legendary', plates: true },
  { id: 'moon',    name: 'Moonmoth Ray',    depth: 0.7,  kg: [2.5, 6.0],  coins: 190, fight: 1.45, body: '#d9e6f2', fin: '#8fb3cc', belly: '#ffffff', rarity: 'legendary', ray: true, glow: '#cfe8ff' },
];

export const TACKLE = [
  { id: 'rod',     name: 'Ashwood Rod',    icon: 'rod',     prices: [0, 260, 640, 1400], blurb: ['Bent willow, honest work', 'Casts farther, fights steadier', 'Long ash blank, cork grip', 'Caldera-grade, feather light'] },
  { id: 'line',    name: 'Braided Line',   icon: 'line',    prices: [0, 220, 540, 1200], blurb: ['Twine. It tries.', 'Holds tension longer', 'Nearly invisible braid', 'Vent-silk: almost unbreakable'] },
  { id: 'lure',    name: 'Glow Lure',      icon: 'lure',    prices: [0, 240, 580, 1300], blurb: ['A plain brass spoon', 'Bites come sooner', 'Deep fish notice you', 'Moonmoths cannot resist'] },
  { id: 'lantern', name: 'Dock Lantern',   icon: 'lantern', prices: [0, 300, 700, 1500], blurb: ['Home by dusk', 'Fish an hour into dark', 'The lake glows back', 'Night is prime time'] },
];

export const DAY = {
  startHour: 6,          // dawn launch
  baseEndHour: 19,       // dusk, before lantern upgrades
  minutesPerSecond: 2.2, // a full day is about six real minutes
  quotaBase: 420,         // coins of catch the village asks for on day 1
  quotaGrowth: 180,
};

export function quotaForDay(day) {
  return DAY.quotaBase + (day - 1) * DAY.quotaGrowth;
}

export function speciesById(id) {
  return SPECIES.find((s) => s.id === id) || SPECIES[0];
}
