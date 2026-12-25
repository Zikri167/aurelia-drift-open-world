// Aurelia Drift — the land itself: blended region meadows, the golden sky-road,
// rivers with bridges, canyon shadow, and the light of the hour over everything.

import { REGIONS, ROAD_LOOP, ROAD_SPURS, WATERS, WORLD_W, WORLD_H } from './world-data.js';

// Paint the ground: every region breathes a soft ellipse of its colour over the base,
// then a hash-grid speckle gives grass, sand and snow their grain. Deterministic always.
export function paintGround(ctx, cam, view, time) {
  ctx.fillStyle = '#6f9e57';
  ctx.fillRect(cam.x - 80, cam.y - 80, view.w + 160, view.h + 160);
  for (const r of REGIONS) {
    const g = ctx.createRadialGradient(r.x, r.y, 60, r.x, r.y, 1250);
    g.addColorStop(0, r.ground);
    g.addColorStop(0.72, r.ground2);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.globalAlpha = 0.92;
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(r.x, r.y, 1350, 980, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  // Grain: little strokes on a jittered grid, hashed from cell coordinates.
  const cell = 46;
  const x0 = Math.floor(cam.x / cell) * cell, y0 = Math.floor(cam.y / cell) * cell;
  for (let gx = x0; gx < cam.x + view.w + cell; gx += cell) {
    for (let gy = y0; gy < cam.y + view.h + cell; gy += cell) {
      const h = hash2(gx, gy);
      if (h < 0.32) continue;
      const px = gx + h * 38, py = gy + ((h * 7919) % 1) * 38;
      ctx.strokeStyle = h > 0.9 ? 'rgba(255,244,190,0.5)' : 'rgba(30,60,30,0.20)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(px + 3, py - 7 - h * 6);
      ctx.moveTo(px + 6, py);
      ctx.lineTo(px + 10, py - 6 - h * 5);
      ctx.stroke();
      if (h > 0.965) {
        ctx.fillStyle = ['#ffd1e8', '#fff3b0', '#c8f2ff', '#ffffff'][(h * 400 | 0) % 4];
        ctx.beginPath(); ctx.arc(px + 4, py - 9, 3.2, 0, Math.PI * 2); ctx.fill();
      }
    }
  }
  paintCanyonShadow(ctx, time);
}

function hash2(x, y) {
  let n = (x * 374761393 + y * 668265263) | 0;
  n = (n ^ (n >> 13)) | 0;
  n = Math.imul(n, 1274126177);
  return ((n ^ (n >> 16)) >>> 0) / 4294967296;
}

// Wind Canyon is a chasm the Sky Bridge crosses: layered rock walls, river far below.
function paintCanyonShadow(ctx, time) {
  const grad = ctx.createLinearGradient(2980, 0, 3420, 0);
  grad.addColorStop(0, 'rgba(90,50,30,0)');
  grad.addColorStop(0.5, 'rgba(70,38,26,0.85)');
  grad.addColorStop(1, 'rgba(90,50,30,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(2980, 1900, 440, 1250);
  ctx.fillStyle = 'rgba(120,200,230,0.75)';
  ctx.beginPath();
  ctx.ellipse(3200, 2520, 26, 560, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.35)';
  ctx.lineWidth = 3;
  for (let i = 0; i < 7; i++) {
    const y = 2050 + i * 150 + Math.sin(time * 1.4 + i) * 8;
    ctx.beginPath(); ctx.moveTo(3186, y); ctx.lineTo(3214, y + 26); ctx.stroke();
  }
  // Strata lines on both walls.
  ctx.strokeStyle = 'rgba(255,220,170,0.28)';
  for (let i = 0; i < 9; i++) {
    ctx.beginPath(); ctx.moveTo(3010, 1980 + i * 130); ctx.lineTo(3140, 2030 + i * 130); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(3390, 1980 + i * 130); ctx.lineTo(3260, 2030 + i * 130); ctx.stroke();
  }
}

// Water: lakes and sea with moving sparkle, rivers as ribbons, bridges where roads cross.
export function paintWater(ctx, time) {
  for (const w of WATERS) {
    if (w.kind === 'river') {
      ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.strokeStyle = '#3f7fa8'; ctx.lineWidth = 74;
      pathOf(ctx, w.points); ctx.stroke();
      ctx.strokeStyle = '#5fa8cc'; ctx.lineWidth = 56;
      pathOf(ctx, w.points); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,0.4)'; ctx.lineWidth = 4;
      ctx.setLineDash([26, 44]); ctx.lineDashOffset = -time * 46;
      pathOf(ctx, w.points); ctx.stroke();
      ctx.setLineDash([]);
    } else {
      const g = ctx.createRadialGradient(w.x, w.y, 40, w.x, w.y, w.rx);
      g.addColorStop(0, '#7cc4e2');
      g.addColorStop(0.8, '#4a94c2');
      g.addColorStop(1, '#3a7ca8');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.ellipse(w.x, w.y, w.rx, w.ry, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(240,220,170,0.8)'; ctx.lineWidth = 10;
      ctx.beginPath(); ctx.ellipse(w.x, w.y, w.rx - 4, w.ry - 4, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.55)';
      for (let i = 0; i < 26; i++) {
        const a = hash2(w.x | 0, i * 31) * Math.PI * 2;
        const r = Math.sqrt(hash2(i * 17, w.y | 0)) * 0.85;
        const sx = w.x + Math.cos(a) * w.rx * r, sy = w.y + Math.sin(a) * w.ry * r;
        const tw = 0.5 + 0.5 * Math.sin(time * 2.4 + i * 1.7);
        ctx.globalAlpha = 0.18 + tw * 0.4;
        ctx.beginPath(); ctx.ellipse(sx, sy, 16 + tw * 14, 3.4, 0, 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalAlpha = 1;
    }
  }
}

function pathOf(ctx, points) {
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i + 1 < points.length; i++) {
    const mx = (points[i][0] + points[i + 1][0]) / 2, my = (points[i][1] + points[i + 1][1]) / 2;
    ctx.quadraticCurveTo(points[i][0], points[i][1], mx, my);
  }
  ctx.lineTo(points[points.length - 1][0], points[points.length - 1][1]);
}

// The golden sky-road: dark casing, pale gold bed, dashed heart-line, plank bridges
// wherever it crosses water, and a soft glow so the route reads from any screenshot.
export function paintRoads(ctx, time) {
  const routes = [ROAD_LOOP.concat([ROAD_LOOP[0]]), ...ROAD_SPURS];
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  for (const route of routes) {
    ctx.strokeStyle = 'rgba(90,62,34,0.85)'; ctx.lineWidth = 62;
    pathOf(ctx, route); ctx.stroke();
    ctx.strokeStyle = '#e9cf96'; ctx.lineWidth = 50;
    pathOf(ctx, route); ctx.stroke();
    ctx.strokeStyle = '#f7e3ae'; ctx.lineWidth = 38;
    pathOf(ctx, route); ctx.stroke();
  }
  for (const route of routes) {
    ctx.strokeStyle = 'rgba(255,252,230,0.9)'; ctx.lineWidth = 5;
    ctx.setLineDash([30, 34]); ctx.lineDashOffset = -time * 30;
    pathOf(ctx, route); ctx.stroke();
    ctx.setLineDash([]);
  }
  paintBridges(ctx);
}

// Plank-and-rope bridges at the road's water crossings, drawn over the water.
function paintBridges(ctx) {
  const bridges = [
    { x: 3180, y: 3300, a: 0.1 }, { x: 4480, y: 3400, a: 0 }, { x: 4920, y: 2240, a: 1.5 },
    { x: 3200, y: 2520, a: 0 }, { x: 760, y: 3400, a: 1.5 },
  ];
  for (const b of bridges) {
    ctx.save();
    ctx.translate(b.x, b.y); ctx.rotate(b.a);
    ctx.fillStyle = 'rgba(60,40,24,0.35)';
    ctx.fillRect(-150, -16, 300, 52);
    ctx.fillStyle = '#a87c4f';
    ctx.fillRect(-150, -30, 300, 60);
    ctx.fillStyle = '#c09668';
    for (let i = -7; i <= 7; i++) ctx.fillRect(i * 20 - 8, -30, 16, 60);
    ctx.strokeStyle = '#6e4f2e'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(-150, -34); ctx.lineTo(150, -34); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-150, 34); ctx.lineTo(150, 34); ctx.stroke();
    ctx.fillStyle = '#6e4f2e';
    for (let i = -3; i <= 3; i++) { ctx.fillRect(i * 46 - 4, -42, 8, 16); ctx.fillRect(i * 46 - 4, 26, 8, 16); }
    ctx.restore();
  }
}

// The hour's light: dawn gold, noon clear, dusk amber, night indigo with stars and aurora.
// dayT runs 0..1 across a full cycle; shot staging pins it to the dramatic hours.
export function paintSkyLight(ctx, view, dayT, time, lanternOn, heroScreen) {
  const sun = Math.sin(dayT * Math.PI * 2 - Math.PI / 2); // -1 midnight .. 1 noon
  const dusk = Math.max(0, 1 - Math.abs(sun) * 2.6);
  const night = Math.max(0, -sun);
  if (dusk > 0.02) {
    const g = ctx.createLinearGradient(0, 0, 0, view.h);
    g.addColorStop(0, `rgba(255,140,70,${0.20 * dusk})`);
    g.addColorStop(0.55, `rgba(255,110,90,${0.10 * dusk})`);
    g.addColorStop(1, `rgba(90,50,120,${0.16 * dusk})`);
    ctx.fillStyle = g; ctx.fillRect(0, 0, view.w, view.h);
  }
  if (night > 0.03) {
    ctx.fillStyle = `rgba(16,22,64,${0.52 * night})`;
    ctx.fillRect(0, 0, view.w, view.h);
    // Stars.
    ctx.fillStyle = '#ffffff';
    for (let i = 0; i < 130; i++) {
      const sx = hash2(i * 13, 7) * view.w, sy = hash2(3, i * 29) * view.h * 0.85;
      ctx.globalAlpha = night * (0.35 + 0.65 * Math.abs(Math.sin(time * 1.6 + i)));
      ctx.fillRect(sx, sy, 2.2, 2.2);
    }
    ctx.globalAlpha = 1;
    // Aurora ribbons in the north of the sky.
    for (let band = 0; band < 3; band++) {
      ctx.beginPath();
      for (let x = 0; x <= view.w; x += 32) {
        const y = 46 + band * 34 + Math.sin(x * 0.006 + time * 0.7 + band * 1.8) * 26;
        x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
      }
      ctx.strokeStyle = ['rgba(110,255,190,', 'rgba(120,200,255,', 'rgba(220,140,255,'][band] + (0.30 * night) + ')';
      ctx.lineWidth = 20 - band * 5;
      ctx.stroke();
    }
    // Moon.
    ctx.fillStyle = '#f4f0dc';
    ctx.beginPath(); ctx.arc(view.w - 150, 92, 30, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = `rgba(16,22,64,${0.9 * night})`;
    ctx.beginPath(); ctx.arc(view.w - 136, 82, 26, 0, Math.PI * 2); ctx.fill();
  }
  if (lanternOn && heroScreen) {
    const g = ctx.createRadialGradient(heroScreen.x, heroScreen.y, 20, heroScreen.x, heroScreen.y, 330);
    g.addColorStop(0, 'rgba(255,214,130,0.34)');
    g.addColorStop(1, 'rgba(255,214,130,0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(heroScreen.x, heroScreen.y, 330, 0, Math.PI * 2); ctx.fill();
  }
  // Vignette to seat the world in the frame.
  const v = ctx.createRadialGradient(view.w / 2, view.h / 2, view.h * 0.42, view.w / 2, view.h / 2, view.h * 0.95);
  v.addColorStop(0, 'rgba(0,0,0,0)');
  v.addColorStop(1, 'rgba(20,16,40,0.30)');
  ctx.fillStyle = v; ctx.fillRect(0, 0, view.w, view.h);
  return { sun, dusk, night };
}

// Region name banners fade in as the keeper crosses each border — handled by main,
// drawn here so the type matches the parchment map.
export function paintRegionBanner(ctx, view, name, alpha) {
  if (alpha <= 0) return;
  ctx.save();
  ctx.globalAlpha = Math.min(1, alpha);
  ctx.textAlign = 'center';
  ctx.font = '700 44px Georgia, serif';
  ctx.fillStyle = 'rgba(30,24,16,0.45)';
  ctx.fillText(name, view.w / 2 + 2, 168);
  ctx.fillStyle = '#fff6dc';
  ctx.fillText(name, view.w / 2, 166);
  ctx.font = '600 16px Georgia, serif';
  ctx.fillStyle = '#ffe9b0';
  ctx.fillText('— a region of Aurelia —', view.w / 2, 192);
  ctx.restore();
}

export { WORLD_W, WORLD_H };
