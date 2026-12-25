// Aurelia Drift — the whole charted world as data: 12 regions, 24 named landmarks,
// 9 sleeping colossi, the golden sky-road, rivers, towns, folk and side quests.
// Everything is placed by hand or by a seeded scatter, so every run sails the same world.

export const WORLD_W = 6400;
export const WORLD_H = 4400;

// The twelve regions of Aurelia. Each owns a palette, a prop family and a weather mood;
// the ground painter blends them by distance so borders melt into one another.
export const REGIONS = [
  { id: 'port',    name: 'Port Lumen',        x: 760,  y: 3560, ground: '#7fae5a', ground2: '#67934a', accent: '#ffd97a', prop: 'pine',    weather: 'gulls',   slow: 1 },
  { id: 'bloom',   name: 'Giant Bloomfield',  x: 1900, y: 3720, ground: '#8fbf5e', ground2: '#74a84c', accent: '#ff9ecb', prop: 'flower',  weather: 'petals',  slow: 1 },
  { id: 'mirror',  name: 'Mirror Lake',       x: 3150, y: 3580, ground: '#6fae7d', ground2: '#57936a', accent: '#aee6ff', prop: 'willow',  weather: 'mist',    slow: 1 },
  { id: 'bamboo',  name: 'Bamboo Hollow',     x: 4450, y: 3660, ground: '#5da05f', ground2: '#49854e', accent: '#d8f7a0', prop: 'bamboo',  weather: 'leaves',  slow: 1 },
  { id: 'coral',   name: 'Coral Coast',       x: 5650, y: 3520, ground: '#e8d29a', ground2: '#d9bc7c', accent: '#ff8f7a', prop: 'palm',    weather: 'gulls',   slow: 0.8 },
  { id: 'crystal', name: 'Crystalwood',       x: 900,  y: 2380, ground: '#4e7d6b', ground2: '#3d6657', accent: '#9ef2e2', prop: 'crystal', weather: 'sparkle', slow: 1 },
  { id: 'clock',   name: 'Clocktower City',   x: 2250, y: 2480, ground: '#93a86b', ground2: '#7a9157', accent: '#ffe3a3', prop: 'house',   weather: 'bells',   slow: 1 },
  { id: 'canyon',  name: 'Wind Canyon',       x: 3600, y: 2400, ground: '#d9a05f', ground2: '#c18444', accent: '#fff0c0', prop: 'mesa',    weather: 'dust',    slow: 0.9 },
  { id: 'lantern', name: 'Lantern Marsh',     x: 4900, y: 2420, ground: '#4f7d63', ground2: '#3f6650', accent: '#ffd97a', prop: 'reed',    weather: 'fireflies', slow: 0.75 },
  { id: 'glass',   name: 'Glass Desert',      x: 1050, y: 1080, ground: '#ecd9a4', ground2: '#ddc184', accent: '#fff6d8', prop: 'dune',    weather: 'heat',    slow: 0.62 },
  { id: 'volcano', name: 'Ember Peaks',       x: 2900, y: 980,  ground: '#7d6a5e', ground2: '#66544a', accent: '#ff9a5c', prop: 'pine',    weather: 'embers',  slow: 0.9 },
  { id: 'aurora',  name: 'Aurora Tundra',     x: 5100, y: 1020, ground: '#dfeaf2', ground2: '#c4d8e6', accent: '#9ef2c8', prop: 'pine',    weather: 'snow',    slow: 0.66 },
];

// Twenty-four named landmarks. Nine of them are colossi: stone giants whose heart-lanterns
// the keeper must wake. The rest are wonders to photograph, towns to rest in, gates to pass.
export const LANDMARKS = [
  { name: 'Colossus of the Harbor', kind: 'colossus', x: 760,  y: 3300, colossus: 0, region: 'Port Lumen' },
  { name: 'Lumen Lighthouse',       kind: 'lighthouse', x: 420, y: 3860, region: 'Port Lumen' },
  { name: 'Sky-Port Cranes',        kind: 'cranes',   x: 1150, y: 3820, region: 'Port Lumen' },
  { name: 'Bloom Colossus',         kind: 'colossus', x: 1950, y: 3380, colossus: 1, region: 'Giant Bloomfield' },
  { name: 'The Mother Bloom',       kind: 'bloom',    x: 2400, y: 3920, region: 'Giant Bloomfield' },
  { name: 'Mirror Colossus',        kind: 'colossus', x: 3180, y: 3220, colossus: 2, region: 'Mirror Lake' },
  { name: 'Glass Observatory',      kind: 'observatory', x: 3560, y: 3880, region: 'Mirror Lake' },
  { name: 'Bamboo Colossus',        kind: 'colossus', x: 4480, y: 3320, colossus: 3, region: 'Bamboo Hollow' },
  { name: 'Whispering Pagoda',      kind: 'pagoda',   x: 4050, y: 3960, region: 'Bamboo Hollow' },
  { name: 'Coral Colossus',         kind: 'colossus', x: 5620, y: 3180, colossus: 4, region: 'Coral Coast' },
  { name: 'Tide Arch',              kind: 'arch',     x: 5980, y: 3860, region: 'Coral Coast' },
  { name: 'Crystal Colossus',       kind: 'colossus', x: 920,  y: 2120, colossus: 5, region: 'Crystalwood' },
  { name: 'Prism Falls',            kind: 'falls',    x: 480,  y: 2620, region: 'Crystalwood' },
  { name: 'Great Clocktower',       kind: 'clocktower', x: 2280, y: 2260, region: 'Clocktower City' },
  { name: 'Windmill of Hours',      kind: 'windmill', x: 1720, y: 2720, region: 'Clocktower City' },
  { name: 'Canyon Colossus',        kind: 'colossus', x: 3620, y: 2140, colossus: 6, region: 'Wind Canyon' },
  { name: 'Sky Bridge',             kind: 'bridge',   x: 3150, y: 2520, region: 'Wind Canyon' },
  { name: 'Lantern Colossus',       kind: 'colossus', x: 4920, y: 2160, colossus: 7, region: 'Lantern Marsh' },
  { name: 'Thousand Lanterns',      kind: 'lanterns', x: 5450, y: 2680, region: 'Lantern Marsh' },
  { name: 'Glass Colossus',         kind: 'colossus', x: 1080, y: 820,  colossus: 8, region: 'Glass Desert' },
  { name: 'Sunken Sun Dial',        kind: 'sundial',  x: 1620, y: 1320, region: 'Glass Desert' },
  { name: 'Ember Forge',            kind: 'forge',    x: 2920, y: 760,  region: 'Ember Peaks' },
  { name: 'Aurora Gate',            kind: 'gate',     x: 5080, y: 760,  region: 'Aurora Tundra' },
  { name: 'Starfall Shrine',        kind: 'shrine',   x: 5680, y: 1420, region: 'Aurora Tundra' },
];

// The golden sky-road: one grand loop through all nine colossi, with spurs to the wonders.
// Riding it is fast; leaving it is where the secrets are.
export const ROAD_LOOP = [
  [760, 3560], [1300, 3520], [1950, 3440], [2550, 3520], [3180, 3300], [3850, 3400],
  [4480, 3400], [5050, 3360], [5620, 3260], [5600, 2750], [4920, 2240], [4300, 2320],
  [3620, 2220], [2950, 2350], [2280, 2350], [1600, 2380], [920, 2200], [760, 2750],
];
export const ROAD_SPURS = [
  [[760, 3560], [560, 3760], [420, 3880]],
  [[2280, 2350], [2000, 2580], [1720, 2740]],
  [[2950, 2350], [2920, 1600], [2920, 820]],
  [[4920, 2240], [5000, 1500], [5080, 820]],
  [[1600, 2380], [1350, 1700], [1080, 880]],
  [[3620, 2220], [3400, 2520], [3150, 2540]],
];

// Rivers and lakes the road bridges over; deep water slows the skiff to a crawl.
export const WATERS = [
  { kind: 'lake', x: 3180, y: 3720, rx: 620, ry: 300, name: 'Mirror Lake' },
  { kind: 'lake', x: 4950, y: 2620, rx: 520, ry: 260, name: 'Lantern Water' },
  { kind: 'lake', x: 760,  y: 4080, rx: 900, ry: 240, name: 'Port Lumen Bay' },
  { kind: 'river', points: [[2900, 700], [3050, 1400], [3180, 2100], [3120, 2900], [3180, 3500]] },
  { kind: 'river', points: [[900, 1900], [1200, 2500], [1700, 3000], [2400, 3450], [2900, 3620]] },
  { kind: 'river', points: [[5100, 650], [5000, 1300], [4950, 2000], [4950, 2500]] },
  { kind: 'sea', x: 6100, y: 3700, rx: 700, ry: 620, name: 'Coral Sea' },
];

// Towns: clusters of houses with roofs in region colours, chimneys, market stalls.
export const TOWNS = [
  { name: 'Port Lumen', x: 820, y: 3620, houses: 14, roof: '#c65b4a' },
  { name: 'Clocktower City', x: 2280, y: 2480, houses: 18, roof: '#7a5aa8' },
  { name: 'Bloom Village', x: 1980, y: 3800, houses: 10, roof: '#e08bb0' },
  { name: 'Bamboo Hollow', x: 4500, y: 3740, houses: 10, roof: '#4a8a5a' },
  { name: 'Coral Coast', x: 5600, y: 3620, houses: 10, roof: '#e07a4a' },
  { name: 'Ember Forge Camp', x: 2980, y: 920, houses: 7, roof: '#8a4a3a' },
  { name: 'Aurora Camp', x: 5150, y: 940, houses: 7, roof: '#4a6a9a' },
];

// Folk who wander the roads and towns, each with something to say about the road ahead.
export const FOLK = [
  ['Mira the Mapmaker', 'Nine colossi sleep under nine skies. Wake them all before the long night, keeper.'],
  ['Old Bram', 'The golden road is fast, but the crystals hide where the road forgets to go.'],
  ['Sister Wren', 'Hold E at a colossus heart. Listen — the stone hums when it dreams of you.'],
  ['Captain Io', 'Your wind-skiff flies on roads and crawls on sand. Plan your crossings!'],
  ['Pell the Postman', 'Eight parcels, eight towns. My knees retired; yours look brand new.'],
  ['Granny Saffron', 'Photograph twelve wonders with C. The journal keeps what memory drops.'],
  ['Tomas the Smith', 'Ember Forge still burns. Even mountains need someone to tend the fire.'],
  ['Little Juno', 'I counted the lanterns in the marsh. I got to a thousand and fell asleep.'],
  ['Fenn the Fisher', 'Mirror Lake shows the sky twice. Sail it at dusk, you will see.'],
  ['Auntie Vale', 'Sprint with Shift, but watch your breath. The road is long and kind.'],
  ['Brother Ansel', 'The Clocktower strikes for no one now. Wake the giants, it may remember.'],
  ['Rook the Scout', 'Aurora Gate only sings at night. Bring your lantern — press F.'],
  ['Madame Lace', 'Bamboo Hollow whispers directions. Most of them are even true.'],
  ['Skip the Ferryman', 'Sky Bridge! Mind the wind, mind the view, mind the drop.'],
  ['Nia of the Dunes', 'Glass Desert at noon is a mirror with opinions. Cross it at dawn.'],
  ['Herald Pim', 'Nine wakes, keeper! The whole chart is watching your little flag.'],
  ['Warden Sol', 'Colossi do not fear the dark. They fear being forgotten.'],
  ['Ivy the Gardener', 'The Mother Bloom opens for whoever stops to look. That is the whole trick.'],
];

// Side quests, counted honestly in the journal: parcels, sky-crystals, wonder photographs.
export const PARCELS = [
  [820, 3620], [2280, 2480], [1980, 3800], [4500, 3740], [5600, 3620], [2980, 920], [5150, 940], [3180, 3300],
];
export const CRYSTAL_COUNT = 30;
export const PHOTO_GOAL = 12;
export const COLOSSUS_COUNT = 9;

// A tiny seeded random so scatter, weather and folk are identical on every machine.
export function seededRandom(seed) {
  let s = seed >>> 0;
  return function next() {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

// Which region owns a point — nearest heart wins, borders blend in the painter.
export function regionAt(x, y) {
  let best = REGIONS[0], bd = Infinity;
  for (const r of REGIONS) {
    const d = (r.x - x) * (r.x - x) + (r.y - y) * (r.y - y);
    if (d < bd) { bd = d; best = r; }
  }
  return best;
}

// Distance from a point to the golden road, for speed, dust and the minimap route.
export function distanceToRoad(x, y) {
  let best = Infinity;
  const seg = (a, b) => {
    const dx = b[0] - a[0], dy = b[1] - a[1];
    const t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy || 1)));
    const px = a[0] + dx * t - x, py = a[1] + dy * t - y;
    const d = px * px + py * py;
    if (d < best) best = d;
  };
  for (let i = 0; i < ROAD_LOOP.length; i++) seg(ROAD_LOOP[i], ROAD_LOOP[(i + 1) % ROAD_LOOP.length]);
  for (const spur of ROAD_SPURS) for (let i = 0; i + 1 < spur.length; i++) seg(spur[i], spur[i + 1]);
  return Math.sqrt(best);
}

// Is this point in deep water? The skiff slows, the keeper wades.
export function inWater(x, y) {
  for (const w of WATERS) {
    if (w.kind === 'river') continue;
    const dx = (x - w.x) / w.rx, dy = (y - w.y) / w.ry;
    if (dx * dx + dy * dy < 0.82) return true;
  }
  return false;
}

// Build the full prop field once: trees, houses, rocks, lamps, signs — dense and layered.
export function buildProps() {
  const rand = seededRandom(20261225);
  const props = [];
  // Town houses in rings around each town heart.
  for (const town of TOWNS) {
    for (let i = 0; i < town.houses; i++) {
      const a = (i / town.houses) * Math.PI * 2 + rand() * 0.5;
      const r = 90 + rand() * 230;
      const x = town.x + Math.cos(a) * r, y = town.y + Math.sin(a) * r * 0.72;
      props.push({ kind: 'house', x, y, s: 0.85 + rand() * 0.7, roof: town.roof, seed: rand() });
    }
    props.push({ kind: 'stall', x: town.x + 40, y: town.y + 30, s: 1, roof: town.roof, seed: rand() });
    props.push({ kind: 'well', x: town.x - 50, y: town.y + 55, s: 1, seed: rand() });
  }
  // Wild scatter, dressed by region.
  for (let i = 0; i < 1500; i++) {
    const x = 120 + rand() * (WORLD_W - 240), y = 140 + rand() * (WORLD_H - 280);
    if (inWater(x, y) || distanceToRoad(x, y) < 85) continue;
    const region = regionAt(x, y);
    const roll = rand();
    let kind = region.prop;
    if (roll > 0.93) kind = 'rock';
    else if (roll > 0.88) kind = 'bush';
    props.push({ kind, x, y, s: 0.75 + rand() * 0.9, seed: rand(), accent: region.accent });
  }
  // Road lamps and signposts along the golden loop.
  for (let i = 0; i < ROAD_LOOP.length; i++) {
    const a = ROAD_LOOP[i], b = ROAD_LOOP[(i + 1) % ROAD_LOOP.length];
    const steps = Math.floor(Math.hypot(b[0] - a[0], b[1] - a[1]) / 260);
    for (let j = 1; j < steps; j++) {
      const t = j / steps;
      const x = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * t;
      const side = j % 2 ? 1 : -1;
      props.push({ kind: 'lamp', x: x + side * 52, y: y + 30, s: 1, seed: rand() });
    }
  }
  for (const lm of LANDMARKS) {
    props.push({ kind: 'sign', x: lm.x + 120, y: lm.y + 95, s: 1, seed: rand(), label: lm.name });
  }
  return props;
}

// Sky-crystals hidden off-road, parcels waiting in towns, animals on their rounds.
export function buildCollectibles() {
  const rand = seededRandom(777001);
  const crystals = [];
  while (crystals.length < CRYSTAL_COUNT) {
    const x = 200 + rand() * (WORLD_W - 400), y = 220 + rand() * (WORLD_H - 440);
    if (inWater(x, y) || distanceToRoad(x, y) < 170) continue;
    crystals.push({ x, y, taken: false, seed: rand() });
  }
  const parcels = PARCELS.map(([x, y], i) => ({ x: x + 70, y: y - 40, taken: false, id: i }));
  const animals = [];
  const kinds = ['deer', 'fox', 'goat', 'crane'];
  for (let i = 0; i < 26; i++) {
    animals.push({
      kind: kinds[i % kinds.length],
      x: 300 + rand() * (WORLD_W - 600), y: 300 + rand() * (WORLD_H - 600),
      a: rand() * Math.PI * 2, t: rand() * 10, seed: rand(),
    });
  }
  return { crystals, parcels, animals };
}
