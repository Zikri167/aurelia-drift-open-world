// Aurelia Drift — the keeper's instruments. Fixed HUD zones that never overlap:
// tracker top-left, compass top-centre, score top-right, minimap bottom-left,
// prompt bottom-centre, skiff gauges bottom-right. Plus parchment map and menus.

import { REGIONS, LANDMARKS, ROAD_LOOP, ROAD_SPURS, WATERS, WORLD_W, WORLD_H } from './world-data.js';
import { roundRect } from './actors.js';

function panel(ctx, x, y, w, h, alpha = 0.78) {
  ctx.fillStyle = `rgba(30,26,20,${alpha})`;
  roundRect(ctx, x, y, w, h, 14); ctx.fill();
  ctx.strokeStyle = 'rgba(255,217,122,0.75)'; ctx.lineWidth = 2;
  roundRect(ctx, x, y, w, h, 14); ctx.stroke();
}

function text(ctx, str, x, y, size, color = '#fff6dc', align = 'left', weight = 700) {
  ctx.font = `${weight} ${size}px Georgia, serif`;
  ctx.textAlign = align;
  ctx.fillStyle = color;
  ctx.fillText(str, x, y);
}

// Quest tracker, top-left: the nine wakes as lantern pips, next colossus named
// with distance and a direction arrow, side quests counted underneath.
export function drawTracker(ctx, s) {
  panel(ctx, 16, 16, 352, 148);
  text(ctx, '✦ WAKE THE NINE COLOSSI', 32, 44, 19, '#ffd97a');
  for (let i = 0; i < 9; i++) {
    const x = 44 + i * 32, y = 72;
    const lit = s.woken[i];
    if (lit) {
      const g = ctx.createRadialGradient(x, y, 2, x, y, 20);
      g.addColorStop(0, 'rgba(255,230,160,0.95)'); g.addColorStop(1, 'rgba(255,230,160,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, 20, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = lit ? '#ffeeb8' : 'rgba(255,246,220,0.28)';
    ctx.beginPath(); ctx.ellipse(x, y, 9, 12, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = lit ? '#ffd97a' : 'rgba(255,217,122,0.5)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(x, y, 9, 12, 0, 0, Math.PI * 2); ctx.stroke();
  }
  text(ctx, `${s.wokenCount} / 9 awake`, 32, 104, 17, '#fff6dc');
  if (s.nextColossus) {
    const dx = s.nextColossus.x - s.hero.x, dy = s.nextColossus.y - s.hero.y;
    const dist = Math.round(Math.hypot(dx, dy) / 10);
    const ang = Math.atan2(dy, dx);
    ctx.save();
    ctx.translate(196, 97); ctx.rotate(ang);
    ctx.fillStyle = '#ffd97a';
    ctx.beginPath(); ctx.moveTo(13, 0); ctx.lineTo(-8, -7); ctx.lineTo(-8, 7); ctx.closePath(); ctx.fill();
    ctx.restore();
    text(ctx, `${s.nextColossus.name.replace(' Colossus', '').replace('Colossus of the ', '')} · ${dist}m`, 218, 104, 16.5, '#ffe9b0');
  } else {
    text(ctx, 'All nine are awake!', 196, 104, 16.5, '#9ef2c8');
  }
  text(ctx, `📦 ${s.parcels}/8 parcels  ◆ ${s.crystals}/30 crystals  📷 ${s.photos}/12 wonders`, 32, 134, 15, '#d8e8d0', 'left', 600);
  text(ctx, `⏳ ${formatTime(s.timeLeft)} to the long night`, 32, 154, 15.5, s.timeLeft < 120 ? '#ff9a8a' : '#d8e8d0', 'left', 600);
}

export function formatTime(sec) {
  sec = Math.max(0, Math.ceil(sec));
  return `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`;
}

// Compass ribbon, top-centre — clear of the tracker (ends x=334) and score (starts ~x=946).
export function drawCompass(ctx, view, heading, s) {
  const w = 372, x = view.w / 2 - w / 2, y = 16;
  panel(ctx, x, y, w, 46, 0.66);
  const dirs = [['N', -Math.PI / 2], ['NE', -Math.PI / 4], ['E', 0], ['SE', Math.PI / 4],
    ['S', Math.PI / 2], ['SW', Math.PI * 0.75], ['W', Math.PI], ['NW', -Math.PI * 0.75]];
  ctx.save();
  ctx.beginPath(); roundRect(ctx, x + 4, y + 4, w - 8, 38, 11); ctx.clip();
  for (const [name, a] of dirs) {
    let rel = a - heading;
    while (rel > Math.PI) rel -= Math.PI * 2;
    while (rel < -Math.PI) rel += Math.PI * 2;
    const px = view.w / 2 + rel * 150;
    if (px < x + 16 || px > x + w - 16) continue;
    text(ctx, name, px, y + 31, name.length > 1 ? 16 : 20, name === 'N' ? '#ffd97a' : '#fff6dc', 'center');
  }
  // Next colossus tick on the ribbon.
  if (s.nextColossus) {
    let rel = Math.atan2(s.nextColossus.y - s.hero.y, s.nextColossus.x - s.hero.x) - heading;
    while (rel > Math.PI) rel -= Math.PI * 2;
    while (rel < -Math.PI) rel += Math.PI * 2;
    const px = Math.max(x + 18, Math.min(x + w - 18, view.w / 2 + rel * 150));
    ctx.fillStyle = '#ffd97a';
    ctx.beginPath(); ctx.moveTo(px, y + 40); ctx.lineTo(px - 6, y + 30); ctx.lineTo(px + 6, y + 30); ctx.closePath(); ctx.fill();
  }
  ctx.restore();
  ctx.fillStyle = '#ffd97a';
  ctx.beginPath(); ctx.moveTo(view.w / 2, y + 8); ctx.lineTo(view.w / 2 - 6, y + 18); ctx.lineTo(view.w / 2 + 6, y + 18); ctx.closePath(); ctx.fill();
  text(ctx, s.regionName, view.w / 2, y + 70, 17, '#fff6dc', 'center');
}

// Score and day dial, top-right.
export function drawScore(ctx, view, s) {
  const w = 318, x = view.w - w - 16;
  panel(ctx, x, 16, w, 92);
  text(ctx, `✦ ${s.score} chart-points`, x + w - 18, 46, 21, '#ffd97a', 'right');
  const phase = s.dayT < 0.20 ? '🌙 night' : s.dayT < 0.34 ? '🌅 dawn' : s.dayT < 0.66 ? '☀️ day' : s.dayT < 0.82 ? '🌇 dusk' : '🌙 night';
  text(ctx, `${phase} · day ${s.day}`, x + w - 18, 74, 16.5, '#d8e8d0', 'right', 600);
  // Stamina bar.
  ctx.fillStyle = 'rgba(255,246,220,0.22)';
  roundRect(ctx, x + 18, 86, 180, 10, 5); ctx.fill();
  ctx.fillStyle = s.stamina > 0.25 ? '#9ef2c8' : '#ff9a8a';
  roundRect(ctx, x + 18, 86, 180 * s.stamina, 10, 5); ctx.fill();
  text(ctx, 'breath', x + 206, 95, 14, '#d8e8d0', 'left', 600);
}

// Circular minimap, bottom-left: parchment disc, golden route, colossi pips,
// hero arrow, north tick. The route is always visible — screenshots prove it.
export function drawMinimap(ctx, view, s, time) {
  const cx = 104, cy = view.h - 126, r = 84;
  ctx.save();
  ctx.fillStyle = 'rgba(30,26,20,0.82)';
  ctx.beginPath(); ctx.arc(cx, cy, r + 9, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(255,217,122,0.85)'; ctx.lineWidth = 2.6;
  ctx.beginPath(); ctx.arc(cx, cy, r + 9, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.clip();
  ctx.fillStyle = '#e9dcba'; ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
  const sx = (wx) => cx + ((wx / WORLD_W) - 0.5) * r * 2;
  const sy = (wy) => cy + ((wy / WORLD_H) - 0.5) * r * 2;
  for (const reg of REGIONS) {
    ctx.fillStyle = reg.ground;
    ctx.globalAlpha = 0.75;
    ctx.beginPath(); ctx.ellipse(sx(reg.x), sy(reg.y), 30, 22, 0, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
  ctx.fillStyle = '#6fb3d9';
  for (const wtr of WATERS) {
    if (wtr.kind === 'river') continue;
    ctx.beginPath();
    ctx.ellipse(sx(wtr.x), sy(wtr.y), (wtr.rx / WORLD_W) * r * 2, (wtr.ry / WORLD_H) * r * 2, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = '#d9a441'; ctx.lineWidth = 3; ctx.lineJoin = 'round';
  ctx.beginPath();
  ROAD_LOOP.forEach(([px, py], i) => i === 0 ? ctx.moveTo(sx(px), sy(py)) : ctx.lineTo(sx(px), sy(py)));
  ctx.closePath(); ctx.stroke();
  ctx.lineWidth = 2;
  for (const spur of ROAD_SPURS) {
    ctx.beginPath();
    spur.forEach(([px, py], i) => i === 0 ? ctx.moveTo(sx(px), sy(py)) : ctx.lineTo(sx(px), sy(py)));
    ctx.stroke();
  }
  for (const lm of LANDMARKS) {
    if (lm.kind !== 'colossus') continue;
    const lit = s.woken[lm.colossus];
    ctx.fillStyle = lit ? '#ffb02e' : '#7a6a52';
    ctx.beginPath(); ctx.arc(sx(lm.x), sy(lm.y), lit ? 5.4 : 4.2, 0, Math.PI * 2); ctx.fill();
    if (lit) {
      ctx.strokeStyle = 'rgba(255,176,46,0.7)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(sx(lm.x), sy(lm.y), 8 + Math.sin(time * 3) * 2, 0, Math.PI * 2); ctx.stroke();
    }
  }
  // Skiff dot and hero arrow.
  ctx.fillStyle = '#c65b4a';
  ctx.beginPath(); ctx.arc(sx(s.skiff.x), sy(s.skiff.y), 4, 0, Math.PI * 2); ctx.fill();
  ctx.save();
  ctx.translate(sx(s.hero.x), sy(s.hero.y));
  ctx.rotate(s.heading);
  ctx.fillStyle = '#1f7a72';
  ctx.strokeStyle = '#fff6dc'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(11, 0); ctx.lineTo(-7, -7); ctx.lineTo(-4, 0); ctx.lineTo(-7, 7); ctx.closePath();
  ctx.fill(); ctx.stroke();
  ctx.restore();
  ctx.restore();
  text(ctx, 'N', cx, cy - r - 14, 16, '#ffd97a', 'center');
  text(ctx, 'M — full chart', cx, cy + r + 26 > view.h - 6 ? view.h - 8 : cy + r + 26, 13.5, 'rgba(255,246,220,0.85)', 'center', 600);
}

// Interaction prompt, bottom-centre — clear of minimap (ends x=197) and gauges.
export function drawPrompt(ctx, view, prompt, holdK) {
  if (!prompt) return;
  ctx.font = '700 19px Georgia, serif';
  const w = Math.min(560, ctx.measureText(prompt).width + 56);
  const x = view.w / 2 - w / 2, y = view.h - 76;
  panel(ctx, x, y, w, 50, 0.85);
  text(ctx, prompt, view.w / 2, y + 33, 19, '#fff6dc', 'center');
  if (holdK > 0) {
    ctx.fillStyle = 'rgba(255,246,220,0.25)';
    roundRect(ctx, x + 14, y + 40, w - 28, 6, 3); ctx.fill();
    ctx.fillStyle = '#ffd97a';
    roundRect(ctx, x + 14, y + 40, (w - 28) * Math.min(1, holdK), 6, 3); ctx.fill();
  }
}

// Skiff gauges, bottom-right: speedometer arc, terrain note, ride state.
export function drawGauges(ctx, view, s) {
  const w = 292, h = 118, x = view.w - w - 16, y = view.h - h - 16;
  panel(ctx, x, y, w, h);
  const cx = x + 62, cy = y + 72, r = 46;
  ctx.strokeStyle = 'rgba(255,246,220,0.3)'; ctx.lineWidth = 9; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.arc(cx, cy, r, Math.PI * 0.85, Math.PI * 2.15); ctx.stroke();
  const k = Math.min(1, Math.abs(s.skiff.speed) / 700);
  ctx.strokeStyle = k > 0.75 ? '#ff9a5c' : '#ffd97a';
  ctx.beginPath(); ctx.arc(cx, cy, r, Math.PI * 0.85, Math.PI * 0.85 + Math.PI * 1.3 * k); ctx.stroke();
  const na = Math.PI * 0.85 + Math.PI * 1.3 * k;
  ctx.strokeStyle = '#fff6dc'; ctx.lineWidth = 3.4;
  ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(na) * (r - 8), cy + Math.sin(na) * (r - 8)); ctx.stroke();
  ctx.fillStyle = '#ffd97a'; ctx.beginPath(); ctx.arc(cx, cy, 6, 0, Math.PI * 2); ctx.fill();
  text(ctx, `${Math.round(Math.abs(s.skiff.speed) / 9)}`, cx, cy + 34, 20, '#fff6dc', 'center');
  text(ctx, 'knots', cx, cy + 50, 12.5, '#d8e8d0', 'center', 600);
  text(ctx, s.riding ? '⛵ riding!' : '⛵ wind-skiff', x + 122, y + 36, 16.5, '#ffd97a');
  text(ctx, s.terrainNote, x + 122, y + 60, 14.5, '#d8e8d0', 'left', 600);
  text(ctx, s.riding ? 'E — step off' : 'E near skiff — ride', x + 122, y + 84, 15, '#d8e8d0', 'left', 600);
  text(ctx, 'F lantern · C photo', x + 122, y + 106, 14, 'rgba(216,232,208,0.8)', 'left', 600);
}

// Toast messages stack under the compass, never over the tracker.
export function drawToasts(ctx, view, toasts) {
  toasts.slice(-3).forEach((t, i) => {
    ctx.font = '700 18px Georgia, serif';
    const w = ctx.measureText(t.text).width + 44;
    const x = view.w / 2 - w / 2, y = 118 + i * 46;
    ctx.globalAlpha = Math.min(1, t.ttl);
    panel(ctx, x, y, w, 38, 0.85);
    text(ctx, t.text, view.w / 2, y + 26, 18, '#ffe9b0', 'center');
    ctx.globalAlpha = 1;
  });
}

// ---------------------------------------------------------------- parchment chart
// The full map: all 12 regions labelled, all 24 landmarks named, golden route,
// quest panel and legend. This is screenshot 2 — it must sell the whole world.
export function drawChart(ctx, view, s, time) {
  ctx.fillStyle = 'rgba(24,20,34,0.72)';
  ctx.fillRect(0, 0, view.w, view.h);
  const mx = 46, my = 34, mw = view.w - 330, mh = view.h - 68;
  // Parchment.
  const g = ctx.createRadialGradient(mx + mw / 2, my + mh / 2, 80, mx + mw / 2, my + mh / 2, mw * 0.72);
  g.addColorStop(0, '#f4e8c8'); g.addColorStop(0.8, '#e9d9ae'); g.addColorStop(1, '#d9c28e');
  ctx.fillStyle = g;
  roundRect(ctx, mx, my, mw, mh, 18); ctx.fill();
  ctx.strokeStyle = '#8a6a42'; ctx.lineWidth = 4;
  roundRect(ctx, mx, my, mw, mh, 18); ctx.stroke();
  ctx.strokeStyle = 'rgba(138,106,66,0.55)'; ctx.lineWidth = 1.6;
  roundRect(ctx, mx + 12, my + 12, mw - 24, mh - 24, 13); ctx.stroke();
  const sx = (wx) => mx + 26 + (wx / WORLD_W) * (mw - 52);
  const sy = (wy) => my + 64 + (wy / WORLD_H) * (mh - 104);
  text(ctx, '✦ THE CHART OF AURELIA ✦', mx + mw / 2, my + 42, 27, '#5a4632', 'center');
  ctx.save();
  ctx.beginPath(); roundRect(ctx, mx + 14, my + 52, mw - 28, mh - 66, 12); ctx.clip();
  for (const reg of REGIONS) {
    ctx.fillStyle = reg.ground;
    ctx.globalAlpha = 0.8;
    ctx.beginPath(); ctx.ellipse(sx(reg.x), sy(reg.y), 108, 74, 0, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
  ctx.fillStyle = '#6fb3d9';
  for (const wtr of WATERS) {
    if (wtr.kind === 'river') {
      ctx.strokeStyle = '#6fb3d9'; ctx.lineWidth = 7; ctx.lineJoin = 'round';
      ctx.beginPath();
      wtr.points.forEach(([px, py], i) => i === 0 ? ctx.moveTo(sx(px), sy(py)) : ctx.lineTo(sx(px), sy(py)));
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.ellipse(sx(wtr.x), sy(wtr.y), (wtr.rx / WORLD_W) * (mw - 52), (wtr.ry / WORLD_H) * (mh - 104), 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // Golden route, bold.
  ctx.strokeStyle = '#b07c2a'; ctx.lineWidth = 6; ctx.lineJoin = 'round';
  ctx.beginPath();
  ROAD_LOOP.forEach(([px, py], i) => i === 0 ? ctx.moveTo(sx(px), sy(py)) : ctx.lineTo(sx(px), sy(py)));
  ctx.closePath(); ctx.stroke();
  ctx.strokeStyle = '#ffd97a'; ctx.lineWidth = 3;
  ctx.beginPath();
  ROAD_LOOP.forEach(([px, py], i) => i === 0 ? ctx.moveTo(sx(px), sy(py)) : ctx.lineTo(sx(px), sy(py)));
  ctx.closePath(); ctx.stroke();
  ctx.strokeStyle = '#c9963c'; ctx.lineWidth = 3.4;
  for (const spur of ROAD_SPURS) {
    ctx.beginPath();
    spur.forEach(([px, py], i) => i === 0 ? ctx.moveTo(sx(px), sy(py)) : ctx.lineTo(sx(px), sy(py)));
    ctx.stroke();
  }
  // Region names in ink.
  for (const reg of REGIONS) {
    text(ctx, reg.name.toUpperCase(), sx(reg.x), sy(reg.y) + 44, 14.5, 'rgba(74,56,36,0.92)', 'center');
  }
  // Landmarks: colossi as lantern stars, wonders as ink dots, all named.
  for (const lm of LANDMARKS) {
    const px = sx(lm.x), py = sy(lm.y);
    if (lm.kind === 'colossus') {
      const lit = s.woken[lm.colossus];
      if (lit) {
        const gg = ctx.createRadialGradient(px, py, 2, px, py, 26);
        gg.addColorStop(0, 'rgba(255,200,80,0.95)'); gg.addColorStop(1, 'rgba(255,200,80,0)');
        ctx.fillStyle = gg; ctx.beginPath(); ctx.arc(px, py, 26, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = lit ? '#ffb02e' : '#6e5a42';
      ctx.save(); ctx.translate(px, py); ctx.rotate(Math.PI / 4);
      ctx.fillRect(-7, -7, 14, 14);
      ctx.restore();
      ctx.strokeStyle = '#5a4632'; ctx.lineWidth = 1.6;
      ctx.save(); ctx.translate(px, py); ctx.rotate(Math.PI / 4);
      ctx.strokeRect(-7, -7, 14, 14);
      ctx.restore();
    } else {
      ctx.fillStyle = '#5a4632';
      ctx.beginPath(); ctx.arc(px, py, 4, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fdf6e0';
      ctx.beginPath(); ctx.arc(px, py, 1.8, 0, Math.PI * 2); ctx.fill();
    }
    text(ctx, lm.name, px, py - 13, 12.5, '#4a3824', 'center', 700);
  }
  // Hero flag.
  const hx = sx(s.hero.x), hy = sy(s.hero.y);
  ctx.strokeStyle = '#8a3a2a'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(hx, hy); ctx.lineTo(hx, hy - 30); ctx.stroke();
  ctx.fillStyle = '#e0684f';
  ctx.beginPath();
  ctx.moveTo(hx, hy - 30);
  ctx.quadraticCurveTo(hx + 20, hy - 26 + Math.sin(time * 5) * 2, hx + 30, hy - 20);
  ctx.quadraticCurveTo(hx + 16, hy - 16, hx, hy - 14);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#1f7a72';
  ctx.beginPath(); ctx.arc(hx, hy, 6, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#fff6dc'; ctx.lineWidth = 2; ctx.stroke();
  // Compass rose.
  const rx = mx + mw - 76, ry = my + 118;
  ctx.strokeStyle = '#8a6a42'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(rx, ry, 34, 0, Math.PI * 2); ctx.stroke();
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const len = i % 2 ? 20 : 34;
    ctx.fillStyle = i === 6 ? '#c65b4a' : '#8a6a42';
    ctx.beginPath();
    ctx.moveTo(rx + Math.cos(a) * len, ry + Math.sin(a) * len);
    ctx.lineTo(rx + Math.cos(a + 0.32) * 9, ry + Math.sin(a + 0.32) * 9);
    ctx.lineTo(rx + Math.cos(a - 0.32) * 9, ry + Math.sin(a - 0.32) * 9);
    ctx.closePath(); ctx.fill();
  }
  text(ctx, 'N', rx, ry - 42, 17, '#8a3a2a', 'center');
  ctx.restore();
  // Quest panel at right.
  const px = view.w - 268, pw = 238;
  panel(ctx, px, my, pw, mh, 0.88);
  text(ctx, 'THE LONG ROAD', px + pw / 2, my + 40, 20, '#ffd97a', 'center');
  text(ctx, `✦ Colossi awake  ${s.wokenCount} / 9`, px + 20, my + 80, 17, '#fff6dc');
  LANDMARKS.filter((l) => l.kind === 'colossus').forEach((lm, i) => {
    const lit = s.woken[lm.colossus];
    text(ctx, `${lit ? '✦' : '◐'} ${lm.name}`, px + 20, my + 112 + i * 27, 14.5, lit ? '#ffe9a8' : 'rgba(255,246,220,0.62)', 'left', 600);
  });
  const qy = my + 112 + 9 * 27 + 22;
  text(ctx, 'SIDE QUESTS', px + pw / 2, qy, 17, '#ffd97a', 'center');
  text(ctx, `📦 Parcels  ${s.parcels} / 8`, px + 20, qy + 34, 15.5, '#d8e8d0', 'left', 600);
  text(ctx, `◆ Sky-crystals  ${s.crystals} / 30`, px + 20, qy + 62, 15.5, '#d8e8d0', 'left', 600);
  text(ctx, `📷 Wonders  ${s.photos} / 12`, px + 20, qy + 90, 15.5, '#d8e8d0', 'left', 600);
  text(ctx, `✦ ${s.score} chart-points`, px + 20, qy + 126, 17, '#ffe9b0');
  text(ctx, `⏳ ${formatTime(s.timeLeft)} to the long night`, px + 20, qy + 154, 15, '#d8e8d0', 'left', 600);
  text(ctx, '◆ colossus · ● wonder', px + 20, my + mh - 58, 14, 'rgba(216,232,208,0.85)', 'left', 600);
  text(ctx, '— golden sky-road', px + 20, my + mh - 34, 14, '#ffd97a', 'left', 600);
  text(ctx, 'M / Esc — close chart', px + pw / 2, my + mh - 12, 13.5, 'rgba(255,246,220,0.75)', 'center', 600);
}

// ---------------------------------------------------------------- menus
export function drawTitle(ctx, view, s, time) {
  const g = ctx.createLinearGradient(0, 0, 0, view.h);
  g.addColorStop(0, 'rgba(24,20,54,0.42)');
  g.addColorStop(0.55, 'rgba(24,20,54,0.10)');
  g.addColorStop(1, 'rgba(24,20,54,0.55)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, view.w, view.h);
  ctx.textAlign = 'center';
  ctx.font = '700 96px Georgia, serif';
  ctx.fillStyle = 'rgba(30,22,14,0.55)';
  ctx.fillText('AURELIA DRIFT', view.w / 2 + 4, 158);
  const tg = ctx.createLinearGradient(0, 70, 0, 160);
  tg.addColorStop(0, '#fff6dc'); tg.addColorStop(0.6, '#ffd97a'); tg.addColorStop(1, '#f2a541');
  ctx.fillStyle = tg;
  ctx.fillText('AURELIA DRIFT', view.w / 2, 154);
  text(ctx, 'Sail the sky-roads · wake 9 colossi · chart 12 regions · 24 named wonders', view.w / 2, 198, 22, '#fff6dc', 'center', 600);
  text(ctx, 'An open world of harbors, crystalwoods, glass deserts and aurora tundra — one golden road through it all.', view.w / 2, 228, 17.5, 'rgba(255,246,220,0.92)', 'center', 600);
  const pulse = 0.72 + 0.28 * Math.sin(time * 3.4);
  ctx.globalAlpha = pulse;
  panel(ctx, view.w / 2 - 250, view.h - 196, 500, 58, 0.85);
  text(ctx, '▶  Press ENTER or click to set sail', view.w / 2, view.h - 158, 24, '#ffe9a8', 'center');
  ctx.globalAlpha = 1;
  panel(ctx, view.w / 2 - 430, view.h - 118, 860, 86, 0.72);
  text(ctx, 'WASD / arrows — walk · click — walk there · Shift — sprint · E — talk, ride, wake (hold)', view.w / 2, view.h - 84, 17, '#fff6dc', 'center', 600);
  text(ctx, 'M — chart · Tab — journal · F — lantern · C — photograph · P — pause · H — help · R — restart', view.w / 2, view.h - 54, 17, '#d8e8d0', 'center', 600);
}

export function drawJournal(ctx, view, s) {
  ctx.fillStyle = 'rgba(24,20,34,0.66)';
  ctx.fillRect(0, 0, view.w, view.h);
  const w = 640, h = 520, x = view.w / 2 - w / 2, y = view.h / 2 - h / 2;
  ctx.fillStyle = '#f4e8c8';
  roundRect(ctx, x, y, w, h, 16); ctx.fill();
  ctx.strokeStyle = '#8a6a42'; ctx.lineWidth = 3.4;
  roundRect(ctx, x, y, w, h, 16); ctx.stroke();
  text(ctx, "✦ THE KEEPER'S JOURNAL ✦", view.w / 2, y + 48, 26, '#5a4632', 'center');
  const lines = [
    [`Colossi woken`, `${s.wokenCount} of 9 — ${9 - s.wokenCount} still dream`],
    [`Regions charted`, `${s.regionsSeen.size} of 12 visited`],
    [`Wonders photographed`, `${s.photos} of 12 (press C near a landmark)`],
    [`Parcels delivered`, `${s.parcels} of 8`],
    [`Sky-crystals`, `${s.crystals} of 30 hidden off-road`],
    [`Folk befriended`, `${s.folkMet.size} of 18 spoken with`],
    [`Distance sailed`, `${Math.round(s.distance / 10)} m on the golden road and beyond`],
    [`Chart-points`, `${s.score}`],
    [`Time to long night`, formatTime(s.timeLeft)],
  ];
  lines.forEach(([k, v], i) => {
    text(ctx, k, x + 48, y + 104 + i * 42, 18, '#5a4632');
    text(ctx, v, x + w - 48, y + 104 + i * 42, 18, '#3a2c1e', 'right', 600);
    ctx.strokeStyle = 'rgba(138,106,66,0.35)'; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(x + 48, y + 116 + i * 42); ctx.lineTo(x + w - 48, y + 116 + i * 42); ctx.stroke();
  });
  text(ctx, 'Tab / Esc — close journal', view.w / 2, y + h - 24, 15, '#8a6a42', 'center', 600);
}

export function drawHelp(ctx, view) {
  ctx.fillStyle = 'rgba(24,20,34,0.66)';
  ctx.fillRect(0, 0, view.w, view.h);
  const w = 680, h = 500, x = view.w / 2 - w / 2, y = view.h / 2 - h / 2;
  panel(ctx, x, y, w, h, 0.92);
  text(ctx, 'HOW TO SAIL AURELIA', view.w / 2, y + 50, 27, '#ffd97a', 'center');
  const rows = [
    ['WASD / arrow keys', 'walk the world'],
    ['Mouse click', 'walk to that spot'],
    ['Shift (hold)', 'sprint — watch your breath'],
    ['E', 'talk to folk · ride / leave the wind-skiff'],
    ['E (hold at a colossus)', 'wake its heart-lantern'],
    ['M', 'open the parchment chart of 12 regions'],
    ['Tab', "keeper's journal and quest counts"],
    ['F', 'lantern on / off for the night roads'],
    ['C', 'photograph a nearby wonder (12 to find)'],
    ['P / H / R', 'pause · this help · restart the voyage'],
  ];
  rows.forEach(([k, v], i) => {
    text(ctx, k, x + 44, y + 102 + i * 38, 17.5, '#ffe9b0');
    text(ctx, v, x + 300, y + 102 + i * 38, 17.5, '#fff6dc', 'left', 600);
  });
  text(ctx, 'The skiff is fastest on the golden road, slow on sand, snow and water.', view.w / 2, y + h - 26, 15.5, '#d8e8d0', 'center', 600);
}

export function drawEndScreen(ctx, view, s, won, time) {
  ctx.fillStyle = won ? 'rgba(30,26,54,0.45)' : 'rgba(16,18,40,0.62)';
  ctx.fillRect(0, 0, view.w, view.h);
  if (won) {
    for (let i = 0; i < 90; i++) {
      const px = ((i * 173) % view.w) + Math.sin(time * 2 + i) * 8;
      const py = ((i * 97 + time * 60) % (view.h + 40)) - 20;
      ctx.fillStyle = ['#ffd97a', '#ff9ecb', '#9ef2e2', '#fff6dc'][i % 4];
      ctx.save(); ctx.translate(px, py); ctx.rotate(time * 2 + i);
      ctx.fillRect(-5, -3, 10, 6);
      ctx.restore();
    }
  }
  const w = 720, h = 400, x = view.w / 2 - w / 2, y = view.h / 2 - h / 2;
  panel(ctx, x, y, w, h, 0.9);
  text(ctx, won ? '✦ ALL NINE COLOSSI ARE AWAKE ✦' : 'THE LONG NIGHT FALLS', view.w / 2, y + 76, 34, won ? '#ffd97a' : '#c8d4f0', 'center');
  text(ctx, won
    ? 'Nine heart-lanterns blaze over twelve regions. Aurelia remembers its name.'
    : `${s.wokenCount} of 9 colossi woke before dark. The rest dream on — try again, keeper.`,
    view.w / 2, y + 122, 18.5, '#fff6dc', 'center', 600);
  const stats = [
    `✦ ${s.score} chart-points`,
    `📦 ${s.parcels}/8 parcels · ◆ ${s.crystals}/30 crystals · 📷 ${s.photos}/12 wonders`,
    `🗺 ${s.regionsSeen.size}/12 regions charted · ${Math.round(s.distance / 10)} m travelled`,
  ];
  stats.forEach((line, i) => text(ctx, line, view.w / 2, y + 178 + i * 40, 19, '#d8e8d0', 'center', 600));
  const pulse = 0.72 + 0.28 * Math.sin(time * 3.4);
  ctx.globalAlpha = pulse;
  text(ctx, 'Press ENTER or R to sail again', view.w / 2, y + h - 52, 22, '#ffe9a8', 'center');
  ctx.globalAlpha = 1;
}

export function drawPause(ctx, view) {
  ctx.fillStyle = 'rgba(24,20,34,0.55)';
  ctx.fillRect(0, 0, view.w, view.h);
  text(ctx, '❚❚ PAUSED', view.w / 2, view.h / 2 - 8, 44, '#fff6dc', 'center');
  text(ctx, 'P or Esc — resume · H — help · R — restart', view.w / 2, view.h / 2 + 36, 18, '#d8e8d0', 'center', 600);
}
