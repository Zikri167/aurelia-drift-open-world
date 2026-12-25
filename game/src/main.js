// Aurelia Drift — sail the sky-roads, wake 9 colossi, chart 12 regions.
// Main loop, input, quest logic and the y-sorted world renderer. The keeper walks
// or rides her wind-skiff along one golden road through 24 named wonders, waking
// stone giants before the long night, delivering parcels and photographing wonders.

import {
  WORLD_W, WORLD_H, REGIONS, LANDMARKS, FOLK, buildProps, buildCollectibles,
  regionAt, distanceToRoad, inWater, seededRandom,
} from './world-data.js';
import { paintGround, paintWater, paintRoads, paintSkyLight, paintRegionBanner } from './terrain.js';
import {
  drawKeeper, drawSkiff, drawLandmark, drawProp, drawFolk, drawAnimal,
  drawCrystal, drawParcel, drawBird,
} from './actors.js';
import {
  drawTracker, drawCompass, drawScore, drawMinimap, drawPrompt, drawGauges,
  drawToasts, drawChart, drawTitle, drawJournal, drawHelp, drawEndScreen, drawPause,
} from './hud.js';
import {
  initAudio, setSailAudio, chimeCrystal, chimeParcel, chimePhoto, chimeTalk,
  chimeMount, bellColossus, fanfareWin, softLose,
} from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const view = { w: 1280, h: 720 };
function resize() {
  view.w = window.innerWidth; view.h = window.innerHeight;
  canvas.width = view.w; canvas.height = view.h;
}
window.addEventListener('resize', resize);
resize();

const props = buildProps();
const { crystals, parcels, animals } = buildCollectibles();
const colliders = [
  ...LANDMARKS.map((lm) => ({ x: lm.x, y: lm.y - 10, r: lm.kind === 'colossus' ? 128 : 74 })),
  ...props.filter((p) => p.kind === 'house').map((p) => ({ x: p.x, y: p.y - 8, r: 40 * p.s })),
];

function freshState() {
  const rand = seededRandom(424242);
  const folk = FOLK.map(([name, line], i) => {
    const home = LANDMARKS[i % LANDMARKS.length];
    return {
      id: i, name, line,
      x: home.x + 190 + rand() * 160, y: home.y + 150 + rand() * 120,
      homeX: home.x + 230, homeY: home.y + 190,
      a: rand() * Math.PI * 2, stride: rand() * 9, face: 1, talking: false, pauseT: 0,
    };
  });
  return {
    mode: 'title', // title | play | map | journal | help | pause | won | lost
    time: 0, dayT: 0.30, day: 1, timeLeft: 900,
    hero: { x: 900, y: 3680, face: 1, speed: 0, stride: 0, lantern: false },
    skiff: { x: 1010, y: 3740, angle: -0.4, speed: 0, vx: 0, vy: 0 },
    riding: false, heading: -Math.PI / 2,
    stamina: 1, score: 0, distance: 0,
    woken: Array(9).fill(false), wokenCount: 0,
    parcels: 0, crystals: 0, photos: 0,
    photographed: new Set(), folkMet: new Set(), regionsSeen: new Set(),
    regionName: 'Port Lumen', bannerT: 0, bannerName: '',
    prompt: '', holdK: 0, holdTarget: null,
    terrainNote: 'golden road — full sail!',
    toasts: [], particles: [], birds: [],
    cam: { x: 0, y: 0 }, clickTarget: null, shake: 0,
    get nextColossus() {
      let best = null, bd = Infinity;
      for (const lm of LANDMARKS) {
        if (lm.kind !== 'colossus' || this.woken[lm.colossus]) continue;
        const d = (lm.x - this.hero.x) ** 2 + (lm.y - this.hero.y) ** 2;
        if (d < bd) { bd = d; best = lm; }
      }
      return best;
    },
    folk,
  };
}
let s = freshState();
for (const c of crystals) c.taken = false;
for (const p of parcels) p.taken = false;

const keys = new Set();
window.addEventListener('keydown', (e) => {
  initAudio();
  const k = e.key.toLowerCase();
  if (['tab', ' ', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k)) e.preventDefault();
  if (!e.repeat) onKeyPress(k);
  keys.add(k);
});
window.addEventListener('keyup', (e) => keys.delete(e.key.toLowerCase()));
canvas.addEventListener('pointerdown', (e) => {
  initAudio();
  if (s.mode === 'title' || s.mode === 'won' || s.mode === 'lost') { startVoyage(); return; }
  if (s.mode !== 'play') return;
  s.clickTarget = { x: e.clientX + s.cam.x, y: e.clientY + s.cam.y };
});

function startVoyage() {
  if (s.mode === 'won' || s.mode === 'lost') resetWorld();
  s.mode = 'play';
  toast('✦ Wake the 9 colossi before the long night!');
}

function resetWorld() {
  const keepMode = 'play';
  s = freshState();
  s.mode = keepMode;
  for (const c of crystals) c.taken = false;
  for (const p of parcels) p.taken = false;
  window.__aurelia = s;
}

function toast(text) {
  s.toasts.push({ text, ttl: 4.2 });
  if (s.toasts.length > 4) s.toasts.shift();
}

function onKeyPress(k) {
  if (s.mode === 'title' && (k === 'enter' || k === ' ')) { startVoyage(); return; }
  if ((s.mode === 'won' || s.mode === 'lost') && (k === 'enter' || k === 'r')) { resetWorld(); return; }
  if (k === 'r' && s.mode !== 'title') { resetWorld(); toast('✦ A new voyage begins at Port Lumen'); return; }
  if (k === 'm') { s.mode = s.mode === 'map' ? 'play' : (s.mode === 'play' ? 'map' : s.mode); return; }
  if (k === 'tab') { s.mode = s.mode === 'journal' ? 'play' : (s.mode === 'play' ? 'journal' : s.mode); return; }
  if (k === 'h') { s.mode = s.mode === 'help' ? 'play' : (s.mode === 'play' || s.mode === 'pause' ? 'help' : s.mode); return; }
  if (k === 'p') { s.mode = s.mode === 'pause' ? 'play' : (s.mode === 'play' ? 'pause' : s.mode); return; }
  if (k === 'escape') {
    if (['map', 'journal', 'help', 'pause'].includes(s.mode)) s.mode = 'play';
    return;
  }
  if (s.mode !== 'play') return;
  if (k === 'f') {
    s.hero.lantern = !s.hero.lantern;
    toast(s.hero.lantern ? '🏮 Lantern lit' : '🏮 Lantern doused');
  }
  if (k === 'c') takePhoto();
  if (k === 'e') tryInteractTap();
}

// E tapped: talk, mount, dismount. Waking a colossus needs E held (see update).
function tryInteractTap() {
  const h = s.hero;
  if (s.riding) {
    s.riding = false;
    h.x = s.skiff.x + 70; h.y = s.skiff.y + 46;
    s.skiff.speed = 0; s.skiff.vx = 0; s.skiff.vy = 0;
    chimeMount();
    return;
  }
  if (Math.hypot(s.skiff.x - h.x, s.skiff.y - h.y) < 120) {
    s.riding = true;
    chimeMount();
    toast('⛵ Riding the wind-skiff — the golden road is fastest');
    return;
  }
  const npc = nearestFolk(125);
  if (npc) {
    for (const n of s.folk) n.talking = n === npc ? !n.talking : false;
    if (npc.talking) {
      chimeTalk();
      if (!s.folkMet.has(npc.id)) { s.folkMet.add(npc.id); s.score += 15; }
    }
    return;
  }
  if (Math.hypot(s.skiff.x - h.x, s.skiff.y - h.y) < 165) {
    s.riding = true;
    chimeMount();
    toast('⛵ Riding the wind-skiff — the golden road is fastest');
  }
}

function nearestFolk(range) {
  let best = null, bd = range;
  for (const n of s.folk) {
    const d = Math.hypot(n.x - s.hero.x, n.y - s.hero.y);
    if (d < bd) { bd = d; best = n; }
  }
  return best;
}

function takePhoto() {
  let best = null, bd = 460;
  for (const lm of LANDMARKS) {
    const d = Math.hypot(lm.x - s.hero.x, lm.y - s.hero.y);
    if (d < bd) { bd = d; best = lm; }
  }
  if (!best) { toast('📷 No wonder in frame — stand near a landmark'); return; }
  if (s.photographed.has(best.name)) { toast(`📷 ${best.name} is already in the journal`); return; }
  s.photographed.add(best.name);
  s.photos++;
  s.score += 60;
  chimePhoto();
  burst(s.hero.x, s.hero.y - 90, '#ffffff', 14);
  toast(`📷 Photographed ${best.name} — ${s.photos}/12 wonders`);
}

function burst(x, y, color, n) {
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + Math.random() * 0.4;
    s.particles.push({
      x, y, vx: Math.cos(a) * (60 + Math.random() * 130), vy: Math.sin(a) * 90 - 70,
      ttl: 0.9 + Math.random() * 0.7, color, size: 3 + Math.random() * 4, kind: 'spark',
    });
  }
}

function terrainSpeedAt(x, y, riding) {
  const roadD = distanceToRoad(x, y);
  if (roadD < 46) return { k: 1, note: 'golden road — full sail!' };
  if (inWater(x, y)) return { k: 0.34, note: 'deep water — crawling' };
  const region = regionAt(x, y);
  if (region.slow < 0.8) return { k: region.slow, note: `${region.name} — slow going` };
  return { k: 0.82, note: riding ? 'off-road — sail strains' : 'open country' };
}

function collide(body, radius) {
  for (const c of colliders) {
    const dx = body.x - c.x, dy = body.y - c.y;
    const d = Math.hypot(dx, dy);
    const min = c.r + radius;
    if (d > 0.01 && d < min) {
      body.x = c.x + (dx / d) * min;
      body.y = c.y + (dy / d) * min;
    }
  }
  body.x = Math.max(70, Math.min(WORLD_W - 70, body.x));
  body.y = Math.max(90, Math.min(WORLD_H - 60, body.y));
}

function update(dt) {
  s.time += dt;
  for (const t of s.toasts) t.ttl -= dt;
  s.toasts = s.toasts.filter((t) => t.ttl > 0);
  if (s.bannerT > 0) s.bannerT -= dt;
  updateParticles(dt);
  updateFolk(dt);
  updateAnimals(dt);
  if (s.frozen) return; // screenshot staging: world breathes, quest state holds
  if (s.mode !== 'play') return;

  s.dayT += dt / 240;
  if (s.dayT >= 1) { s.dayT -= 1; s.day++; }
  s.timeLeft -= dt;
  if (s.timeLeft <= 0 && s.wokenCount < 9) {
    s.mode = 'lost';
    softLose();
    return;
  }

  // Input direction from keys or a click target.
  let ix = 0, iy = 0;
  if (keys.has('a') || keys.has('arrowleft')) ix -= 1;
  if (keys.has('d') || keys.has('arrowright')) ix += 1;
  if (keys.has('w') || keys.has('arrowup')) iy -= 1;
  if (keys.has('s') || keys.has('arrowdown')) iy += 1;
  if ((ix || iy) && s.clickTarget) s.clickTarget = null;
  const body = s.riding ? s.skiff : s.hero;
  if (!ix && !iy && s.clickTarget) {
    const dx = s.clickTarget.x - body.x, dy = s.clickTarget.y - body.y;
    const d = Math.hypot(dx, dy);
    if (d < 26) s.clickTarget = null;
    else { ix = dx / d; iy = dy / d; }
  }
  const mag = Math.hypot(ix, iy);
  if (mag > 0) { ix /= mag; iy /= mag; s.heading = Math.atan2(iy, ix); }

  const terrain = terrainSpeedAt(body.x, body.y, s.riding);
  s.terrainNote = terrain.note;

  if (s.riding) {
    const maxSpeed = 700 * terrain.k;
    const accel = 2.6;
    s.skiff.vx += (ix * maxSpeed - s.skiff.vx) * Math.min(1, accel * dt);
    s.skiff.vy += (iy * maxSpeed - s.skiff.vy) * Math.min(1, accel * dt);
    if (!ix && !iy) {
      s.skiff.vx *= Math.pow(0.32, dt);
      s.skiff.vy *= Math.pow(0.32, dt);
    }
    s.skiff.x += s.skiff.vx * dt;
    s.skiff.y += s.skiff.vy * dt;
    s.skiff.speed = Math.hypot(s.skiff.vx, s.skiff.vy);
    if (s.skiff.speed > 24) {
      const target = Math.atan2(s.skiff.vy, s.skiff.vx);
      let diff = target - s.skiff.angle;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      s.skiff.angle += diff * Math.min(1, 5.5 * dt);
    }
    collide(s.skiff, 44);
    s.hero.x = s.skiff.x; s.hero.y = s.skiff.y;
    s.hero.face = Math.cos(s.skiff.angle) >= 0 ? 1 : -1;
    s.hero.speed = s.skiff.speed;
    s.distance += s.skiff.speed * dt;
    if (s.skiff.speed > 380 && Math.random() < dt * 22) {
      s.particles.push({
        x: s.skiff.x - Math.cos(s.skiff.angle) * 80, y: s.skiff.y + 16,
        vx: -s.skiff.vx * 0.24, vy: -30 - Math.random() * 40,
        ttl: 0.8, color: 'rgba(240,224,190,0.8)', size: 7 + Math.random() * 8, kind: 'dust',
      });
    }
  } else {
    const sprinting = (keys.has('shift')) && s.stamina > 0.02 && mag > 0;
    if (sprinting) s.stamina = Math.max(0, s.stamina - dt * 0.30);
    else s.stamina = Math.min(1, s.stamina + dt * 0.17);
    const speed = (sprinting ? 395 : 252) * (0.55 + terrain.k * 0.45);
    s.hero.x += ix * speed * dt;
    s.hero.y += iy * speed * dt;
    s.hero.speed = mag > 0 ? speed : 0;
    if (ix) s.hero.face = ix > 0 ? 1 : -1;
    if (mag > 0) {
      s.hero.stride += dt * (sprinting ? 13 : 9.5);
      s.distance += speed * dt;
    }
    collide(s.hero, 26);
  }
  setSailAudio(Math.min(1, Math.abs(s.skiff.speed) / 700), s.riding);

  // Region discovery banner.
  const region = regionAt(s.hero.x, s.hero.y);
  if (region.name !== s.regionName) {
    s.regionName = region.name;
    s.bannerName = region.name;
    s.bannerT = 3.4;
    if (!s.regionsSeen.has(region.id)) {
      s.regionsSeen.add(region.id);
      s.score += 40;
      toast(`🗺 Charted ${region.name} — ${s.regionsSeen.size}/12 regions`);
    }
  } else if (!s.regionsSeen.has(region.id)) {
    s.regionsSeen.add(region.id);
  }

  updateInteractions(dt);
  updatePickups();
}

function updateInteractions(dt) {
  const h = s.hero;
  s.prompt = '';
  // Sleeping colossus: hold E to wake.
  let nearColossus = null;
  for (const lm of LANDMARKS) {
    if (lm.kind !== 'colossus' || s.woken[lm.colossus]) continue;
    if (Math.hypot(lm.x - h.x, lm.y - h.y) < 245) nearColossus = lm;
  }
  if (nearColossus && !s.riding) {
    s.prompt = `Hold E — wake the ${nearColossus.name}`;
    if (keys.has('e')) {
      s.holdTarget = nearColossus;
      s.holdK += dt / 1.7;
      if (Math.random() < dt * 16) {
        s.particles.push({
          x: nearColossus.x + (Math.random() - 0.5) * 170, y: nearColossus.y - 140,
          vx: 0, vy: -95 - Math.random() * 70, ttl: 1.1, color: '#ffd97a', size: 4.4, kind: 'spark',
        });
      }
      if (s.holdK >= 1) wakeColossus(nearColossus);
    } else {
      s.holdK = Math.max(0, s.holdK - dt * 2);
    }
    return;
  }
  s.holdK = Math.max(0, s.holdK - dt * 2);
  if (s.riding) {
    s.prompt = s.skiff.speed > 420 ? 'Full sail on the golden road!' : 'E — step off the wind-skiff';
    return;
  }
  const npc = nearestFolk(125);
  if (npc) { s.prompt = `E — talk with ${npc.name}`; return; }
  if (Math.hypot(s.skiff.x - h.x, s.skiff.y - h.y) < 165) {
    s.prompt = 'E — ride the wind-skiff';
    return;
  }
  let nearWonder = null, bd = 460;
  for (const lm of LANDMARKS) {
    const d = Math.hypot(lm.x - h.x, lm.y - h.y);
    if (d < bd) { bd = d; nearWonder = lm; }
  }
  if (nearWonder && !s.photographed.has(nearWonder.name)) {
    s.prompt = `C — photograph ${nearWonder.name}`;
  }
}

function wakeColossus(lm) {
  s.woken[lm.colossus] = true;
  s.wokenCount++;
  s.holdK = 0;
  s.score += 500;
  s.shake = 0.55;
  bellColossus();
  burst(lm.x, lm.y - 170, '#ffd97a', 46);
  burst(lm.x, lm.y - 260, '#fff6dc', 26);
  toast(`✦ ${lm.name} is AWAKE — ${s.wokenCount}/9 colossi`);
  document.getElementById('status').textContent = `${lm.name} awake. ${s.wokenCount} of 9 colossi woken.`;
  if (s.wokenCount >= 9) {
    s.score += Math.round(s.timeLeft) * 2;
    s.mode = 'won';
    fanfareWin();
  }
}

function updatePickups() {
  const h = s.hero;
  const range = s.riding ? 84 : 58;
  for (const c of crystals) {
    if (!c.taken && Math.hypot(c.x - h.x, c.y - h.y) < range) {
      c.taken = true; s.crystals++; s.score += 45;
      chimeCrystal();
      burst(c.x, c.y - 34, '#aee6ff', 16);
      toast(`◆ Sky-crystal found — ${s.crystals}/30`);
    }
  }
  for (const p of parcels) {
    if (!p.taken && Math.hypot(p.x - h.x, p.y - h.y) < range) {
      p.taken = true; s.parcels++; s.score += 90;
      chimeParcel();
      burst(p.x, p.y - 24, '#ffd97a', 14);
      toast(`📦 Parcel delivered — ${s.parcels}/8`);
    }
  }
}

function updateFolk(dt) {
  for (const n of s.folk) {
    if (n.talking) continue;
    n.pauseT -= dt;
    if (n.pauseT <= 0) {
      n.a += (Math.random() - 0.5) * 2.2;
      n.pauseT = 1.6 + Math.random() * 3;
    }
    const homeD = Math.hypot(n.homeX - n.x, n.homeY - n.y);
    if (homeD > 330) n.a = Math.atan2(n.homeY - n.y, n.homeX - n.x);
    const sp = 46;
    n.x += Math.cos(n.a) * sp * dt;
    n.y += Math.sin(n.a) * sp * dt;
    n.face = Math.cos(n.a) >= 0 ? 1 : -1;
    n.stride += dt * 7;
  }
}

function updateAnimals(dt) {
  for (const a of animals) {
    a.t += dt;
    if (Math.random() < dt * 0.22) a.a += (Math.random() - 0.5) * 2.4;
    const fleeD = Math.hypot(s.hero.x - a.x, s.hero.y - a.y);
    const sp = fleeD < 190 ? 168 : 52;
    if (fleeD < 190) a.a = Math.atan2(a.y - s.hero.y, a.x - s.hero.x);
    a.x += Math.cos(a.a) * sp * dt;
    a.y += Math.sin(a.a) * sp * dt;
    a.face = Math.cos(a.a) >= 0 ? 1 : -1;
    a.x = Math.max(90, Math.min(WORLD_W - 90, a.x));
    a.y = Math.max(110, Math.min(WORLD_H - 80, a.y));
  }
}

function updateParticles(dt) {
  for (const p of s.particles) {
    p.ttl -= dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    if (p.kind === 'spark') p.vy += 130 * dt;
  }
  s.particles = s.particles.filter((p) => p.ttl > 0);
  // Ambient region weather around the camera.
  if (s.mode === 'play' && Math.random() < dt * 26) {
    const region = regionAt(s.hero.x, s.hero.y);
    const colors = {
      petals: '#ffb7d9', leaves: '#9ed67a', snow: '#ffffff', embers: '#ff9a5c',
      fireflies: '#ffe97a', sparkle: '#9ef2e2', dust: '#e8cf9e', mist: 'rgba(255,255,255,0.7)',
      heat: '#fff0c0', gulls: '#ffffff', bells: '#ffe9a8',
    };
    s.particles.push({
      x: s.cam.x + Math.random() * view.w, y: s.cam.y + Math.random() * view.h,
      vx: -26 - Math.random() * 44, vy: region.weather === 'fireflies' ? Math.sin(s.time * 3) * 22 : 26 + Math.random() * 40,
      ttl: 2.6, color: colors[region.weather] || '#ffffff',
      size: region.weather === 'fireflies' ? 3.6 : 3, kind: 'weather',
    });
  }
  if (Math.random() < dt * 0.5 && s.birds.length < 7) {
    s.birds.push({ x: s.cam.x - 60, y: s.cam.y + 70 + Math.random() * 190, vx: 88 + Math.random() * 60, t: Math.random() * 9, s: 0.8 + Math.random() * 0.7 });
  }
  for (const b of s.birds) { b.x += b.vx * dt; b.t += dt; }
  s.birds = s.birds.filter((b) => b.x < s.cam.x + view.w + 90);
}

// ---------------------------------------------------------------- rendering
function render() {
  const zoom = s.zoom || 1;
  const eff = { w: view.w / zoom, h: view.h / zoom };
  const focus = s.camFocus
    ? s.camFocus
    : s.mode === 'title'
      ? { x: 1720 + Math.sin(s.time * 0.07) * 130, y: 2760 }
      : { x: s.hero.x, y: s.hero.y - 40 };
  let camX = focus.x - eff.w / 2;
  let camY = focus.y - eff.h / 2;
  if (s.shake > 0) {
    camX += (Math.random() - 0.5) * 14 * s.shake;
    camY += (Math.random() - 0.5) * 14 * s.shake;
    s.shake -= 0.016;
  }
  camX = Math.max(0, Math.min(WORLD_W - eff.w, camX));
  camY = Math.max(0, Math.min(WORLD_H - eff.h, camY));
  if (eff.w >= WORLD_W) camX = (WORLD_W - eff.w) / 2;
  if (eff.h >= WORLD_H) camY = (WORLD_H - eff.h) / 2;
  s.cam = { x: camX, y: camY };

  ctx.save();
  ctx.scale(zoom, zoom);
  ctx.translate(-camX, -camY);
  paintGround(ctx, s.cam, eff, s.time);
  paintWater(ctx, s.time);
  paintRoads(ctx, s.time);

  // Y-sorted drawables: southern trees and houses cover the keeper, as they should.
  const sun = Math.sin(s.dayT * Math.PI * 2 - Math.PI / 2);
  const night = Math.max(0, -sun);
  const drawables = [];
  const inView = (x, y, pad) => x > camX - pad && x < camX + eff.w + pad && y > camY - pad && y < camY + eff.h + pad;
  for (const p of props) {
    if (inView(p.x, p.y, 170)) drawables.push({ y: p.y, draw: () => drawProp(ctx, p, s.time, night) });
  }
  for (const lm of LANDMARKS) {
    if (inView(lm.x, lm.y, 560)) {
      drawables.push({ y: lm.y + 8, draw: () => drawLandmark(ctx, lm, s.time, lm.kind === 'colossus' && s.woken[lm.colossus]) });
    }
  }
  for (const c of crystals) {
    if (!c.taken && inView(c.x, c.y, 90)) drawables.push({ y: c.y, draw: () => drawCrystal(ctx, c, s.time) });
  }
  for (const p of parcels) {
    if (!p.taken && inView(p.x, p.y, 90)) drawables.push({ y: p.y, draw: () => drawParcel(ctx, p, s.time) });
  }
  for (const a of animals) {
    if (inView(a.x, a.y, 110)) drawables.push({ y: a.y, draw: () => drawAnimal(ctx, a, s.time) });
  }
  for (const n of s.folk) {
    if (inView(n.x, n.y, 260)) drawables.push({ y: n.y + (n.talking ? 400 : 0), draw: () => drawFolk(ctx, n, s.time) });
  }
  drawables.push({ y: s.skiff.y + 12, draw: () => drawSkiff(ctx, s.skiff, s.time, s.riding) });
  if (!s.riding && s.mode !== 'title') {
    drawables.push({ y: s.hero.y + 2, draw: () => drawKeeper(ctx, s.hero, s.time) });
  }
  drawables.sort((a, b) => a.y - b.y);
  for (const d of drawables) d.draw();

  for (const p of s.particles) {
    ctx.globalAlpha = Math.min(1, p.ttl);
    ctx.fillStyle = p.color;
    ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
  for (const b of s.birds) drawBird(ctx, b.x, b.y, b.t, b.s);
  ctx.restore();

  const heroScreen = { x: (s.hero.x - camX) * zoom, y: (s.hero.y - 60 - camY) * zoom };
  paintSkyLight(ctx, view, s.dayT, s.time, s.hero.lantern || s.riding, heroScreen);

  if (s.mode === 'title') { drawTitle(ctx, view, s, s.time); return; }
  if (s.mode === 'map') { drawChart(ctx, view, s, s.time); return; }
  drawTracker(ctx, s);
  drawCompass(ctx, view, s.heading, s);
  drawScore(ctx, view, s);
  drawMinimap(ctx, view, s, s.time);
  drawGauges(ctx, view, s);
  if (s.mode === 'play') drawPrompt(ctx, view, s.prompt, s.holdK);
  drawToasts(ctx, view, s.toasts);
  if (s.bannerT > 0 && s.mode === 'play') {
    paintRegionBanner(ctx, view, s.bannerName, Math.min(1, s.bannerT, (3.4 - s.bannerT) * 2));
  }
  if (s.mode === 'journal') drawJournal(ctx, view, s);
  if (s.mode === 'help') drawHelp(ctx, view);
  if (s.mode === 'pause') drawPause(ctx, view);
  if (s.mode === 'won') drawEndScreen(ctx, view, s, true, s.time);
  if (s.mode === 'lost') drawEndScreen(ctx, view, s, false, s.time);
}

// ---------------------------------------------------------------- screenshot staging
// Deterministic frames for the entry's four screenshots: ?shot=1..4 pins the hour,
// the keeper, the skiff and the quest progress so each frame sells the game honestly.
function stageShot(n) {
  s.mode = 'play';
  s.frozen = true;
  const setWoken = (count) => {
    s.woken = s.woken.map((_, i) => i < count);
    s.wokenCount = count;
  };
  if (n === 1) {
    // Cover at dusk: keeper and skiff on the golden road before the awake
    // Bloom Colossus, the Mother Bloom labelled beyond, tracker at 2 of 9.
    s.dayT = 0.755;
    s.zoom = 0.85;
    s.camFocus = { x: 2140, y: 3300 };
    s.hero.x = 1760; s.hero.y = 3495; s.hero.face = 1; s.hero.lantern = true;
    s.skiff.x = 1955; s.skiff.y = 3480; s.skiff.angle = -1.15; s.skiff.speed = 0;
    s.heading = -0.9;
    setWoken(2);
    s.parcels = 2; s.crystals = 7; s.photos = 3; s.score = 1480;
    s.timeLeft = 742;
    s.regionName = 'Giant Bloomfield';
    s.prompt = 'E — ride the wind-skiff';
  } else if (n === 2) {
    // The parchment chart: 12 regions, 24 wonders, golden route, quest panel.
    s.dayT = 0.5;
    s.hero.x = 2900; s.hero.y = 2620;
    s.skiff.x = 2980; s.skiff.y = 2680; s.skiff.angle = 0.3;
    setWoken(4);
    s.parcels = 4; s.crystals = 13; s.photos = 6; s.score = 3260;
    s.timeLeft = 618;
    s.regionsSeen = new Set(REGIONS.slice(0, 8).map((r) => r.id));
    s.mode = 'map';
  } else if (n === 3) {
    // Full sail over the Sky Bridge above Wind Canyon, signpost and speedometer.
    s.dayT = 0.47;
    s.zoom = 0.88;
    s.camFocus = { x: 3260, y: 2470 };
    s.riding = true;
    s.skiff.x = 3200; s.skiff.y = 2535; s.skiff.angle = 0.06;
    s.skiff.speed = 648; s.skiff.vx = 646; s.skiff.vy = 38;
    s.hero.x = s.skiff.x; s.hero.y = s.skiff.y; s.hero.face = 1;
    s.heading = 0.06;
    setWoken(5);
    s.parcels = 5; s.crystals = 18; s.photos = 8; s.score = 4410;
    s.timeLeft = 512;
    s.regionName = 'Wind Canyon';
    s.terrainNote = 'golden road — full sail!';
    s.prompt = 'Full sail on the golden road!';
  } else if (n === 4) {
    // Aurora night: Lantern Colossus awake and beaming, a friend with news,
    // tracker at 8 of 9 with one giant left to wake.
    s.dayT = 0.97;
    s.zoom = 0.85;
    s.camFocus = { x: 5050, y: 2100 };
    s.hero.x = 4920; s.hero.y = 2405; s.hero.face = 1; s.hero.lantern = true;
    s.skiff.x = 4760; s.skiff.y = 2470; s.skiff.angle = 0.5; s.skiff.speed = 0;
    s.heading = -1.2;
    setWoken(8);
    s.parcels = 7; s.crystals = 26; s.photos = 11; s.score = 6890;
    s.timeLeft = 264;
    s.regionName = 'Lantern Marsh';
    const rook = s.folk[11];
    rook.x = 5065; rook.y = 2395; rook.face = -1; rook.talking = true;
    s.folkMet.add(rook.id);
    s.prompt = 'E — talk with Rook the Scout';
  }
}

const params = new URLSearchParams(window.location.search);
const shot = Number(params.get('shot') || 0);
if (shot >= 1 && shot <= 4) stageShot(shot);
window.__aurelia = s;
window.__aureliaStage = stageShot;

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  update(dt);
  render();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
