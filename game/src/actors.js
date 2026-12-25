// Aurelia Drift — everyone and everything that stands on the land: the keeper with her
// great scarf, the wind-skiff, nine colossi and fifteen wonders, folk, beasts and props.
// All drawn as layered vector shapes; the world sorts them by foot-line every frame.

function shadow(ctx, x, y, rx, ry, alpha = 0.28) {
  ctx.fillStyle = `rgba(24,32,24,${alpha})`;
  ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); ctx.fill();
}

function label(ctx, text, x, y, size = 19, color = '#fff6dc') {
  ctx.save();
  ctx.font = `700 ${size}px Georgia, serif`;
  ctx.textAlign = 'center';
  const w = ctx.measureText(text).width + 22;
  ctx.fillStyle = 'rgba(34,26,18,0.72)';
  roundRect(ctx, x - w / 2, y - size - 8, w, size + 14, 9); ctx.fill();
  ctx.strokeStyle = 'rgba(255,217,122,0.8)'; ctx.lineWidth = 1.6;
  roundRect(ctx, x - w / 2, y - size - 8, w, size + 14, 9); ctx.stroke();
  ctx.fillStyle = color;
  ctx.fillText(text, x, y);
  ctx.restore();
}

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

// ---------------------------------------------------------------- the keeper
// A big readable hero: teal cloak, cream tunic, and a long amber scarf that streams
// behind her run. About 104 px tall on screen — she must read in every screenshot.
export function drawKeeper(ctx, p, time) {
  const moving = p.speed > 8;
  const bob = moving ? Math.abs(Math.sin(p.stride)) * 5 : Math.sin(time * 2) * 1.6;
  const dir = p.face; // -1 left, 1 right
  shadow(ctx, p.x, p.y + 4, 30, 10, 0.32);
  ctx.save();
  ctx.translate(p.x, p.y - bob);
  ctx.scale(dir, 1);
  // Scarf: a ribbon of segments trailing opposite the run, waving in the wind.
  ctx.strokeStyle = '#f2a541'; ctx.lineCap = 'round';
  for (let i = 0; i < 5; i++) {
    ctx.lineWidth = 13 - i * 1.8;
    ctx.beginPath();
    const x1 = -8 - i * 17, y1 = -78 + Math.sin(time * 6 - i * 1.1) * (4 + i * 2.4) + (moving ? i * 2 : i * 5);
    const x2 = -8 - (i + 1) * 17, y2 = -78 + Math.sin(time * 6 - (i + 1) * 1.1) * (4 + (i + 1) * 2.4) + (moving ? (i + 1) * 2 : (i + 1) * 5);
    ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
  }
  // Legs and boots.
  const swing = moving ? Math.sin(p.stride) * 17 : 0;
  ctx.strokeStyle = '#5a4632'; ctx.lineWidth = 11;
  ctx.beginPath(); ctx.moveTo(-4, -38); ctx.lineTo(-6 + swing, -4); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(6, -38); ctx.lineTo(8 - swing, -4); ctx.stroke();
  ctx.fillStyle = '#3d2c1e';
  ctx.fillRect(-13 + swing, -9, 17, 8);
  ctx.fillRect(1 - swing, -9, 17, 8);
  // Cloak: a great teal bell that flares with speed.
  const flare = moving ? 10 : 3;
  ctx.fillStyle = '#1f7a72';
  ctx.beginPath();
  ctx.moveTo(-4, -92);
  ctx.quadraticCurveTo(-30 - flare, -52, -24 - flare, -16);
  ctx.quadraticCurveTo(0, -6, 24 + flare * 0.4, -16);
  ctx.quadraticCurveTo(28, -56, 10, -92);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#2a968a';
  ctx.beginPath();
  ctx.moveTo(-2, -92);
  ctx.quadraticCurveTo(-16, -54, -12, -18);
  ctx.quadraticCurveTo(2, -12, 14, -18);
  ctx.quadraticCurveTo(18, -56, 8, -92);
  ctx.closePath(); ctx.fill();
  // Tunic, belt, satchel.
  ctx.fillStyle = '#f3e5c3';
  ctx.beginPath(); ctx.ellipse(3, -64, 15, 24, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#8a5a34'; ctx.fillRect(-11, -48, 28, 8);
  ctx.fillStyle = '#ffd97a'; ctx.fillRect(0, -47, 8, 6);
  ctx.fillStyle = '#b07a45';
  roundRect(ctx, -24, -44, 17, 20, 4); ctx.fill();
  ctx.fillStyle = '#8a5a34'; ctx.fillRect(-24, -44, 17, 6);
  // Arm swinging, lantern in hand when lit.
  const armSwing = moving ? Math.sin(p.stride) * 12 : 0;
  ctx.strokeStyle = '#1f7a72'; ctx.lineWidth = 10;
  ctx.beginPath(); ctx.moveTo(10, -80); ctx.lineTo(20 + armSwing * 0.5, -52); ctx.stroke();
  ctx.fillStyle = '#f2c49b';
  ctx.beginPath(); ctx.arc(21 + armSwing * 0.5, -50, 6, 0, Math.PI * 2); ctx.fill();
  if (p.lantern) {
    const lx = 21 + armSwing * 0.5, ly = -38;
    const g = ctx.createRadialGradient(lx, ly, 2, lx, ly, 46);
    g.addColorStop(0, 'rgba(255,220,140,0.85)');
    g.addColorStop(1, 'rgba(255,220,140,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(lx, ly, 46, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#5a4632'; ctx.fillRect(lx - 6, ly - 10, 12, 18);
    ctx.fillStyle = '#ffd97a'; ctx.fillRect(lx - 4, ly - 7, 8, 12);
  }
  // Head, hair, circlet, determined eyes.
  ctx.fillStyle = '#f2c49b';
  ctx.beginPath(); ctx.arc(3, -104, 16, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#6e3b2a';
  ctx.beginPath(); ctx.arc(0, -110, 16.5, Math.PI * 0.95, Math.PI * 2.05); ctx.fill();
  ctx.beginPath(); ctx.ellipse(-11, -96, 7, 15, 0.25, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#ffd97a'; ctx.lineWidth = 3.4;
  ctx.beginPath(); ctx.arc(3, -108, 15, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
  ctx.fillStyle = '#2a2018';
  ctx.beginPath(); ctx.arc(10, -103, 2.4, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(160,90,60,0.8)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(11, -95, 4.5, 0.15, Math.PI * 0.7); ctx.stroke();
  // Scarf knot over the cloak collar.
  ctx.fillStyle = '#f2a541';
  ctx.beginPath(); ctx.ellipse(2, -86, 15, 8, 0, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

// ---------------------------------------------------------------- the wind-skiff
// A sail-borne land skiff, ~190 px long: curved hull, striped sail, pennant, runner skids,
// dust streaming behind at speed. The keeper rides standing at the tiller.
export function drawSkiff(ctx, v, time, riding) {
  const speedK = Math.min(1, Math.abs(v.speed) / 620);
  shadow(ctx, v.x, v.y + 16, 96, 20, 0.34);
  ctx.save();
  ctx.translate(v.x, v.y);
  ctx.rotate(v.angle);
  // Dust and speed streaks.
  if (speedK > 0.12) {
    for (let i = 0; i < 9; i++) {
      const t = ((time * 2.2 + i / 9) % 1);
      ctx.fillStyle = `rgba(240,224,190,${0.5 * speedK * (1 - t)})`;
      ctx.beginPath();
      ctx.ellipse(-80 - t * 150, 14 + Math.sin(i * 7.3) * 16, 12 + t * 30, 6 + t * 9, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.strokeStyle = `rgba(255,255,255,${0.55 * speedK})`; ctx.lineWidth = 3; ctx.lineCap = 'round';
    for (let i = 0; i < 4; i++) {
      const yy = -46 + i * 26, off = ((time * 900 + i * 130) % 260);
      ctx.beginPath(); ctx.moveTo(60 - off, yy); ctx.lineTo(110 - off, yy); ctx.stroke();
    }
  }
  // Skids.
  ctx.strokeStyle = '#6e4f2e'; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(-84, 20); ctx.quadraticCurveTo(40, 30, 96, 8); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-84, 34); ctx.quadraticCurveTo(40, 44, 96, 22); ctx.stroke();
  ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(-46, 24); ctx.lineTo(-40, 2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(44, 26); ctx.lineTo(40, 2); ctx.stroke();
  // Hull: a crescent boat with a curled prow.
  const hull = ctx.createLinearGradient(0, -34, 0, 22);
  hull.addColorStop(0, '#c65b4a'); hull.addColorStop(1, '#93402f');
  ctx.fillStyle = hull;
  ctx.beginPath();
  ctx.moveTo(-92, -18);
  ctx.quadraticCurveTo(-40, 16, 30, 14);
  ctx.quadraticCurveTo(86, 10, 102, -38);
  ctx.quadraticCurveTo(108, -58, 92, -60);
  ctx.quadraticCurveTo(96, -34, 70, -22);
  ctx.quadraticCurveTo(0, -34, -70, -30);
  ctx.quadraticCurveTo(-92, -30, -92, -18);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#ffd97a'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(-88, -24); ctx.quadraticCurveTo(0, -38, 76, -26); ctx.stroke();
  // Cargo: parcels, a barrel, rolled charts.
  ctx.fillStyle = '#b07a45'; roundRect(ctx, -72, -46, 30, 24, 4); ctx.fill();
  ctx.strokeStyle = '#8a5a34'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(-72, -34); ctx.lineTo(-42, -34); ctx.stroke();
  ctx.fillStyle = '#8a5a34';
  ctx.beginPath(); ctx.ellipse(-28, -34, 13, 17, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#5a3a22';
  ctx.beginPath(); ctx.ellipse(-28, -34, 13, 6, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#f3e5c3';
  ctx.save(); ctx.translate(46, -34); ctx.rotate(-0.5); ctx.fillRect(-4, -20, 9, 34); ctx.restore();
  // Mast and great striped sail, bellied by the wind.
  const belly = 26 + speedK * 30 + Math.sin(time * 3.2) * 5;
  ctx.strokeStyle = '#5a4632'; ctx.lineWidth = 8;
  ctx.beginPath(); ctx.moveTo(6, -26); ctx.lineTo(6, -168); ctx.stroke();
  ctx.fillStyle = '#fdf6e0';
  ctx.beginPath();
  ctx.moveTo(10, -164);
  ctx.quadraticCurveTo(10 + belly + 66, -108, 12, -44);
  ctx.closePath(); ctx.fill();
  ctx.save();
  ctx.clip();
  ctx.fillStyle = '#e0684f';
  for (let i = 0; i < 4; i++) ctx.fillRect(6, -164 + i * 34, 130, 16);
  ctx.restore();
  ctx.strokeStyle = 'rgba(120,84,50,0.7)'; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.moveTo(10, -164); ctx.quadraticCurveTo(10 + belly + 66, -108, 12, -44); ctx.stroke();
  // Pennant.
  ctx.fillStyle = '#f2a541';
  ctx.beginPath();
  ctx.moveTo(6, -170);
  ctx.quadraticCurveTo(34, -176 + Math.sin(time * 7) * 4, 52, -166 + Math.sin(time * 7 + 1) * 5);
  ctx.quadraticCurveTo(30, -160, 6, -158);
  ctx.closePath(); ctx.fill();
  // Lantern on the prow.
  const g = ctx.createRadialGradient(94, -52, 2, 94, -52, 40);
  g.addColorStop(0, 'rgba(255,220,140,0.9)'); g.addColorStop(1, 'rgba(255,220,140,0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(94, -52, 40, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffd97a'; ctx.beginPath(); ctx.arc(94, -52, 7, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  if (riding) {
    // Keeper standing at the tiller, scarf flying — drawn upright over the hull.
    drawKeeper(ctx, { x: v.x - Math.cos(v.angle) * 34, y: v.y - Math.sin(v.angle) * 34 - 16, face: Math.cos(v.angle) >= 0 ? 1 : -1, speed: Math.abs(v.speed), stride: time * 2, lantern: false }, time);
  }
}

// ---------------------------------------------------------------- landmarks
// Each wonder has its own silhouette. Colossi are monumental: a seated stone giant
// ~300 px tall with a heart-lantern that blazes once woken, label always readable.
export function drawLandmark(ctx, lm, time, woken) {
  const { x, y } = lm;
  shadow(ctx, x, y + 14, lm.kind === 'colossus' ? 150 : 86, 22, 0.3);
  const painters = {
    colossus: () => drawColossus(ctx, lm, time, woken),
    lighthouse: () => drawLighthouse(ctx, x, y, time),
    windmill: () => drawWindmill(ctx, x, y, time),
    clocktower: () => drawClocktower(ctx, x, y, time),
    pagoda: () => drawPagoda(ctx, x, y, time),
    falls: () => drawFalls(ctx, x, y, time),
    bloom: () => drawMotherBloom(ctx, x, y, time),
    arch: () => drawTideArch(ctx, x, y, time),
    gate: () => drawAuroraGate(ctx, x, y, time),
    forge: () => drawForge(ctx, x, y, time),
    cranes: () => drawCranes(ctx, x, y, time),
    observatory: () => drawObservatory(ctx, x, y, time),
    bridge: () => drawSkyBridgeSign(ctx, x, y, time),
    lanterns: () => drawThousandLanterns(ctx, x, y, time),
    sundial: () => drawSundial(ctx, x, y, time),
    shrine: () => drawShrine(ctx, x, y, time),
  };
  (painters[lm.kind] || painters.shrine)();
  const topY = lm.kind === 'colossus' ? y - 330 : y - 252;
  label(ctx, lm.name, x, topY, lm.kind === 'colossus' ? 21 : 18, woken ? '#ffe9a8' : '#fff6dc');
  if (lm.kind === 'colossus') {
    label(ctx, woken ? '✦ AWAKE' : '◐ sleeping — hold E', x, topY + 40, 15, woken ? '#9ef2c8' : '#d8cbb2');
  }
}

function stone(ctx, x, y, w, h, tone = '#8d99a6') {
  ctx.fillStyle = tone;
  roundRect(ctx, x - w / 2, y - h, w, h, Math.min(26, w * 0.3)); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.20)';
  roundRect(ctx, x - w / 2, y - h, w * 0.42, h, Math.min(26, w * 0.3)); ctx.fill();
  ctx.fillStyle = 'rgba(40,50,60,0.18)';
  roundRect(ctx, x + w * 0.18, y - h, w * 0.32, h, Math.min(26, w * 0.3)); ctx.fill();
}

function drawColossus(ctx, lm, time, woken) {
  const { x, y } = lm;
  const breathe = Math.sin(time * 0.9 + lm.colossus) * (woken ? 3 : 1.4);
  // Plinth and crossed stone legs.
  ctx.fillStyle = '#6d7a86';
  ctx.beginPath(); ctx.ellipse(x, y + 6, 168, 34, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#7e8b97';
  ctx.beginPath(); ctx.ellipse(x, y - 4, 150, 28, 0, 0, Math.PI * 2); ctx.fill();
  stone(ctx, x - 86, y - 6, 120, 64, '#7e8b97');
  stone(ctx, x + 86, y - 6, 120, 64, '#74828e');
  // Torso, broad as a cliff.
  stone(ctx, x, y - 52 + breathe * 0.3, 176, 168, '#93a2ae');
  // Arms resting on knees, fingers like boulders.
  stone(ctx, x - 118, y - 30, 58, 150, '#8493a0');
  stone(ctx, x + 118, y - 30, 58, 150, '#7a8894');
  for (const s of [-1, 1]) {
    ctx.fillStyle = '#93a2ae';
    for (let i = 0; i < 3; i++) {
      ctx.beginPath(); ctx.ellipse(x + s * 118 + (i - 1) * 20, y - 16, 13, 17, 0, 0, Math.PI * 2); ctx.fill();
    }
  }
  // Moss, vines and a crown of region flowers — it has slept a long time.
  ctx.fillStyle = 'rgba(90,150,90,0.75)';
  for (let i = 0; i < 12; i++) {
    const mx = x - 80 + ((i * 53 + lm.colossus * 31) % 160);
    const my = y - 70 - ((i * 37) % 130);
    ctx.beginPath(); ctx.ellipse(mx, my, 16 + (i % 3) * 7, 9, 0.4, 0, Math.PI * 2); ctx.fill();
  }
  // Head: calm giant face, eyes shut in sleep or open gold when awake.
  stone(ctx, x, y - 216 + breathe, 116, 104, '#9fb0bc');
  ctx.fillStyle = '#8493a0';
  ctx.beginPath(); ctx.ellipse(x, y - 322 + breathe, 66, 20, 0, Math.PI, Math.PI * 2); ctx.fill();
  for (let i = 0; i < 7; i++) {
    const a = Math.PI + (i / 6) * Math.PI;
    ctx.fillStyle = ['#ff9ecb', '#ffd97a', '#9ef2e2'][i % 3];
    ctx.beginPath();
    ctx.arc(x + Math.cos(a) * 58, y - 322 + breathe + Math.sin(a) * 16, 8, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = '#43525e'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  if (woken) {
    ctx.fillStyle = '#ffd97a';
    for (const s of [-1, 1]) {
      const g = ctx.createRadialGradient(x + s * 30, y - 272 + breathe, 2, x + s * 30, y - 272 + breathe, 30);
      g.addColorStop(0, 'rgba(255,220,130,0.95)'); g.addColorStop(1, 'rgba(255,220,130,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x + s * 30, y - 272 + breathe, 30, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ffe9a8';
      ctx.beginPath(); ctx.arc(x + s * 30, y - 272 + breathe, 8, 0, Math.PI * 2); ctx.fill();
    }
  } else {
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.arc(x + s * 30, y - 278 + breathe, 15, Math.PI * 0.15, Math.PI * 0.85);
      ctx.stroke();
    }
    // A sleepy "Z" drifting up.
    ctx.fillStyle = 'rgba(255,246,220,0.9)';
    ctx.font = '700 26px Georgia, serif'; ctx.textAlign = 'center';
    const zt = (time * 0.35 + lm.colossus * 0.3) % 1;
    ctx.globalAlpha = 1 - zt;
    ctx.fillText('z', x + 78 + zt * 26, y - 320 - zt * 54);
    ctx.globalAlpha = 1;
  }
  ctx.beginPath(); ctx.arc(x, y - 238 + breathe, 17, Math.PI * 0.2, Math.PI * 0.8); ctx.stroke();
  // Heart-lantern in the chest: dim ember asleep, a small sun awake, beam to the sky.
  const hy = y - 150 + breathe * 0.3;
  const pulse = 0.75 + 0.25 * Math.sin(time * (woken ? 3.2 : 1.1) + lm.colossus);
  if (woken) {
    const beam = ctx.createLinearGradient(x, hy, x, hy - 460);
    beam.addColorStop(0, 'rgba(255,224,150,0.55)');
    beam.addColorStop(1, 'rgba(255,224,150,0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(x - 15, hy); ctx.lineTo(x - 44, hy - 460); ctx.lineTo(x + 44, hy - 460); ctx.lineTo(x + 15, hy);
    ctx.closePath(); ctx.fill();
  }
  const hg = ctx.createRadialGradient(x, hy, 4, x, hy, woken ? 96 : 44);
  hg.addColorStop(0, woken ? 'rgba(255,236,170,0.98)' : 'rgba(255,170,90,0.75)');
  hg.addColorStop(1, 'rgba(255,190,100,0)');
  ctx.fillStyle = hg; ctx.beginPath(); ctx.arc(x, hy, woken ? 96 : 44, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#5a4632';
  roundRect(ctx, x - 20, hy - 27, 40, 54, 9); ctx.fill();
  ctx.fillStyle = woken ? '#ffeeb8' : '#c98a4a';
  roundRect(ctx, x - 14, hy - 20, 28, 40, 7); ctx.fill();
  ctx.fillStyle = `rgba(255,255,255,${0.75 * pulse})`;
  ctx.beginPath(); ctx.arc(x, hy, woken ? 10 : 6, 0, Math.PI * 2); ctx.fill();
  // Rune ring on the plinth.
  ctx.strokeStyle = woken ? 'rgba(255,217,122,0.95)' : 'rgba(255,217,122,0.4)';
  ctx.lineWidth = 3;
  ctx.setLineDash([14, 10]); ctx.lineDashOffset = -time * 14;
  ctx.beginPath(); ctx.ellipse(x, y + 2, 158, 30, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.setLineDash([]);
}

function drawLighthouse(ctx, x, y, time) {
  for (let i = 0; i < 5; i++) {
    ctx.fillStyle = i % 2 ? '#e0684f' : '#fdf6e0';
    const w = 74 - i * 7;
    ctx.fillRect(x - w / 2, y - 46 - i * 40, w, 40);
  }
  ctx.fillStyle = '#43525e'; ctx.fillRect(x - 30, y - 252, 60, 14);
  const g = ctx.createRadialGradient(x, y - 266, 4, x, y - 266, 70);
  g.addColorStop(0, 'rgba(255,240,180,1)'); g.addColorStop(1, 'rgba(255,240,180,0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y - 266, 70, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffeeb8'; ctx.beginPath(); ctx.arc(x, y - 266, 17, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#c65b4a';
  ctx.beginPath(); ctx.moveTo(x - 34, y - 278); ctx.lineTo(x, y - 318); ctx.lineTo(x + 34, y - 278); ctx.closePath(); ctx.fill();
  // Rotating beam.
  const a = time * 0.7;
  ctx.fillStyle = 'rgba(255,240,180,0.20)';
  ctx.beginPath();
  ctx.moveTo(x, y - 266);
  ctx.lineTo(x + Math.cos(a) * 430, y - 266 + Math.sin(a) * 120 - 46);
  ctx.lineTo(x + Math.cos(a) * 430, y - 266 + Math.sin(a) * 120 + 46);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#5a4632'; roundRect(ctx, x - 13, y - 44, 26, 44, 10); ctx.fill();
}

function drawWindmill(ctx, x, y, time) {
  ctx.fillStyle = '#e8dcc0';
  ctx.beginPath();
  ctx.moveTo(x - 58, y); ctx.lineTo(x - 34, y - 208); ctx.lineTo(x + 34, y - 208); ctx.lineTo(x + 58, y);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(120,90,60,0.25)';
  ctx.beginPath(); ctx.moveTo(x + 8, y); ctx.lineTo(x + 18, y - 208); ctx.lineTo(x + 34, y - 208); ctx.lineTo(x + 58, y); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#8a5a34'; roundRect(ctx, x - 15, y - 56, 30, 56, 12); ctx.fill();
  ctx.fillStyle = '#ffe9a8'; ctx.fillRect(x - 10, y - 150, 20, 24);
  ctx.strokeStyle = '#6e4f2e'; ctx.lineWidth = 3; ctx.strokeRect(x - 10, y - 150, 20, 24);
  ctx.fillStyle = '#c65b4a';
  ctx.beginPath(); ctx.moveTo(x - 46, y - 204); ctx.lineTo(x, y - 262); ctx.lineTo(x + 46, y - 204); ctx.closePath(); ctx.fill();
  // Four great sails turning.
  ctx.save();
  ctx.translate(x, y - 216);
  ctx.rotate(time * 0.55);
  for (let i = 0; i < 4; i++) {
    ctx.rotate(Math.PI / 2);
    ctx.fillStyle = '#fdf6e0';
    ctx.beginPath();
    ctx.moveTo(0, 0); ctx.lineTo(20, -118); ctx.lineTo(52, -118); ctx.lineTo(30, 0);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#b08a5a'; ctx.lineWidth = 3; ctx.stroke();
    ctx.fillStyle = '#e0684f'; ctx.fillRect(24, -118, 28, 18);
  }
  ctx.restore();
  ctx.fillStyle = '#6e4f2e'; ctx.beginPath(); ctx.arc(x, y - 216, 13, 0, Math.PI * 2); ctx.fill();
}

function drawClocktower(ctx, x, y, time) {
  ctx.fillStyle = '#b8a888';
  ctx.fillRect(x - 52, y - 268, 104, 268);
  ctx.fillStyle = 'rgba(90,70,50,0.3)'; ctx.fillRect(x + 14, y - 268, 38, 268);
  ctx.fillStyle = '#8a7a5e';
  for (let i = 0; i < 6; i++) ctx.fillRect(x - 52, y - 44 - i * 42, 104, 5);
  ctx.fillStyle = '#5a4632'; roundRect(ctx, x - 17, y - 64, 34, 64, 14); ctx.fill();
  ctx.fillStyle = '#ffe9a8';
  ctx.fillRect(x - 34, y - 150, 20, 30); ctx.fillRect(x + 14, y - 150, 20, 30);
  ctx.fillStyle = '#7a5aa8';
  ctx.beginPath(); ctx.moveTo(x - 66, y - 264); ctx.lineTo(x, y - 352); ctx.lineTo(x + 66, y - 264); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ffd97a'; ctx.beginPath(); ctx.arc(x, y - 356, 9, 0, Math.PI * 2); ctx.fill();
  // The great clock face, hands turning with the day.
  ctx.fillStyle = '#fdf6e0'; ctx.beginPath(); ctx.arc(x, y - 222, 42, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#8a5a34'; ctx.lineWidth = 6; ctx.stroke();
  ctx.fillStyle = '#43525e';
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    ctx.beginPath(); ctx.arc(x + Math.cos(a) * 33, y - 222 + Math.sin(a) * 33, 3, 0, Math.PI * 2); ctx.fill();
  }
  ctx.strokeStyle = '#2a2018'; ctx.lineCap = 'round';
  ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(x, y - 222);
  ctx.lineTo(x + Math.cos(time * 0.12 - 1.6) * 24, y - 222 + Math.sin(time * 0.12 - 1.6) * 24); ctx.stroke();
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(x, y - 222);
  ctx.lineTo(x + Math.cos(time * 1.4 - 1.6) * 34, y - 222 + Math.sin(time * 1.4 - 1.6) * 34); ctx.stroke();
}

function drawPagoda(ctx, x, y, time) {
  for (let i = 0; i < 4; i++) {
    const w = 150 - i * 26, top = y - 52 - i * 56;
    ctx.fillStyle = i % 2 ? '#e8dcc0' : '#dcc9a4';
    ctx.fillRect(x - w / 2 + 16, top - 34, w - 32, 40);
    ctx.fillStyle = '#3f7a52';
    ctx.beginPath();
    ctx.moveTo(x - w / 2 - 14, top - 30);
    ctx.quadraticCurveTo(x, top - 66, x + w / 2 + 14, top - 30);
    ctx.quadraticCurveTo(x, top - 44, x - w / 2 - 14, top - 30);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ffd97a';
    ctx.beginPath(); ctx.arc(x - w / 2 - 8, top - 24 + Math.sin(time * 3 + i) * 2, 5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(x + w / 2 + 8, top - 24 + Math.cos(time * 3 + i) * 2, 5, 0, Math.PI * 2); ctx.fill();
  }
  ctx.strokeStyle = '#8a5a34'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(x, y - 290); ctx.lineTo(x, y - 330); ctx.stroke();
  ctx.fillStyle = '#ffd97a'; ctx.beginPath(); ctx.arc(x, y - 336, 9, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#5a4632'; roundRect(ctx, x - 15, y - 54, 30, 54, 12); ctx.fill();
}

function drawFalls(ctx, x, y, time) {
  ctx.fillStyle = '#6d7a86';
  ctx.beginPath();
  ctx.moveTo(x - 130, y); ctx.lineTo(x - 92, y - 240); ctx.lineTo(x + 92, y - 240); ctx.lineTo(x + 130, y);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(90,150,90,0.8)';
  ctx.beginPath(); ctx.ellipse(x, y - 238, 104, 24, 0, 0, Math.PI * 2); ctx.fill();
  const g = ctx.createLinearGradient(x, y - 240, x, y);
  g.addColorStop(0, '#c8f2ff'); g.addColorStop(1, '#5fa8cc');
  ctx.fillStyle = g;
  ctx.fillRect(x - 38, y - 240, 76, 236);
  ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 4;
  ctx.setLineDash([30, 26]); ctx.lineDashOffset = -time * 220;
  for (const off of [-24, 0, 24]) {
    ctx.beginPath(); ctx.moveTo(x + off, y - 238); ctx.lineTo(x + off, y - 6); ctx.stroke();
  }
  ctx.setLineDash([]);
  ctx.fillStyle = 'rgba(255,255,255,0.65)';
  for (let i = 0; i < 8; i++) {
    const t = (time * 0.9 + i / 8) % 1;
    ctx.beginPath();
    ctx.ellipse(x + Math.sin(i * 9.1) * 52, y - 6 - t * 26, 16 + t * 26, 7 + t * 6, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // A little rainbow in the mist.
  ctx.lineWidth = 7;
  ['rgba(255,120,120,0.5)', 'rgba(255,200,110,0.5)', 'rgba(140,230,170,0.5)', 'rgba(130,190,255,0.5)'].forEach((c, i) => {
    ctx.strokeStyle = c;
    ctx.beginPath(); ctx.arc(x, y - 10, 118 - i * 9, Math.PI * 1.08, Math.PI * 1.92); ctx.stroke();
  });
}

function drawMotherBloom(ctx, x, y, time) {
  ctx.strokeStyle = '#3f7a52'; ctx.lineWidth = 20; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x - 26, y - 120, x, y - 208); ctx.stroke();
  ctx.fillStyle = '#4a9a5f';
  for (const s of [-1, 1]) {
    ctx.beginPath(); ctx.ellipse(x + s * 74, y - 66, 66, 22, s * -0.5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(x + s * 56, y - 140, 48, 17, s * 0.55, 0, Math.PI * 2); ctx.fill();
  }
  const open = 0.86 + Math.sin(time * 0.8) * 0.14;
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + time * 0.05;
    ctx.save();
    ctx.translate(x, y - 232); ctx.rotate(a);
    ctx.fillStyle = i % 2 ? '#ff9ecb' : '#ffb7d9';
    ctx.beginPath(); ctx.ellipse(74 * open, 0, 74 * open, 34, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.beginPath(); ctx.ellipse(64 * open, -8, 48 * open, 15, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  const g = ctx.createRadialGradient(x, y - 232, 6, x, y - 232, 62);
  g.addColorStop(0, '#fff3b0'); g.addColorStop(1, '#f2a541');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y - 232, 46, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#c97a2a';
  for (let i = 0; i < 14; i++) {
    const a = i * 2.4, r = 8 + (i % 4) * 9;
    ctx.beginPath(); ctx.arc(x + Math.cos(a) * r, y - 232 + Math.sin(a) * r, 4, 0, Math.PI * 2); ctx.fill();
  }
}

function drawTideArch(ctx, x, y, time) {
  ctx.fillStyle = '#e8b48a';
  ctx.beginPath();
  ctx.moveTo(x - 140, y); ctx.lineTo(x - 96, y - 236); ctx.quadraticCurveTo(x, y - 306, x + 96, y - 236);
  ctx.lineTo(x + 140, y); ctx.lineTo(x + 62, y);
  ctx.quadraticCurveTo(x + 40, y - 168, x, y - 176);
  ctx.quadraticCurveTo(x - 40, y - 168, x - 62, y);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(255,140,110,0.55)';
  for (let i = 0; i < 6; i++) {
    ctx.beginPath(); ctx.ellipse(x - 110 + i * 44, y - 60 - (i % 3) * 54, 22, 13, 0.4, 0, Math.PI * 2); ctx.fill();
  }
  ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(x - 150, y - 4);
  ctx.quadraticCurveTo(x - 70, y - 18 - Math.sin(time * 2.2) * 6, x, y - 4);
  ctx.quadraticCurveTo(x + 70, y - 18 - Math.cos(time * 2.2) * 6, x + 150, y - 4);
  ctx.stroke();
}

function drawAuroraGate(ctx, x, y, time) {
  for (const s of [-1, 1]) {
    stone(ctx, x + s * 92, y, 64, 252, '#aebfcc');
    ctx.fillStyle = '#8fd8c8';
    ctx.beginPath(); ctx.moveTo(x + s * 92, y - 318); ctx.lineTo(x + s * 66, y - 248); ctx.lineTo(x + s * 118, y - 248); ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = '#93a8ba';
  roundRect(ctx, x - 150, y - 286, 300, 44, 14); ctx.fill();
  // Curtain of aurora light between the pillars.
  for (let i = 0; i < 5; i++) {
    ctx.strokeStyle = ['rgba(110,255,190,0.5)', 'rgba(120,200,255,0.45)', 'rgba(220,140,255,0.4)'][i % 3];
    ctx.lineWidth = 13;
    ctx.beginPath();
    for (let t = 0; t <= 1.001; t += 0.1) {
      const px = x - 62 + t * 124;
      const py = y - 240 + t * 226 + Math.sin(time * 2 + i * 1.6 + t * 6) * 10;
      t === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
    }
    ctx.stroke();
  }
  ctx.fillStyle = '#eafff4';
  ctx.beginPath(); ctx.arc(x, y - 264, 14, 0, Math.PI * 2); ctx.fill();
}

function drawForge(ctx, x, y, time) {
  ctx.fillStyle = '#6d5a4e';
  ctx.beginPath();
  ctx.moveTo(x - 150, y); ctx.lineTo(x - 70, y - 236); ctx.lineTo(x + 70, y - 236); ctx.lineTo(x + 150, y);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#fdf6e0';
  ctx.beginPath(); ctx.moveTo(x - 70, y - 236); ctx.lineTo(x, y - 292); ctx.lineTo(x + 70, y - 236); ctx.closePath(); ctx.fill();
  // Lava mouth with rising sparks.
  const g = ctx.createRadialGradient(x, y - 92, 8, x, y - 92, 86);
  g.addColorStop(0, '#ffd97a'); g.addColorStop(0.5, '#ff7a3c'); g.addColorStop(1, 'rgba(200,60,30,0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y - 92, 86, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#3a2a22';
  ctx.beginPath(); ctx.ellipse(x, y - 84, 52, 62, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ff9a5c';
  ctx.beginPath(); ctx.ellipse(x, y - 66, 38, 40, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffd97a';
  for (let i = 0; i < 12; i++) {
    const t = (time * 0.5 + i / 12) % 1;
    ctx.globalAlpha = 1 - t;
    ctx.beginPath(); ctx.arc(x + Math.sin(i * 7.7 + time) * 30, y - 110 - t * 150, 4 - t * 2, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
  // Chimney smoke.
  ctx.fillStyle = 'rgba(240,240,240,0.5)';
  for (let i = 0; i < 5; i++) {
    const t = (time * 0.22 + i / 5) % 1;
    ctx.beginPath(); ctx.ellipse(x + 96 + t * 60, y - 200 - t * 110, 16 + t * 30, 11 + t * 16, 0, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = '#5a4632'; ctx.fillRect(x + 84, y - 212, 24, 90);
}

function drawCranes(ctx, x, y, time) {
  for (const [off, h] of [[-110, 240], [30, 300], [150, 210]]) {
    ctx.strokeStyle = '#8a5a34'; ctx.lineWidth = 13; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x + off, y); ctx.lineTo(x + off, y - h); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + off - 96, y - h + 26); ctx.lineTo(x + off + 120, y - h - 30); ctx.stroke();
    const sway = Math.sin(time * 1.3 + off) * 14;
    ctx.strokeStyle = '#5a4632'; ctx.lineWidth = 3.4;
    ctx.beginPath(); ctx.moveTo(x + off + 104, y - h - 22); ctx.lineTo(x + off + 104 + sway, y - h + 66); ctx.stroke();
    ctx.fillStyle = '#b07a45';
    roundRect(ctx, x + off + 80 + sway, y - h + 66, 48, 40, 5); ctx.fill();
    ctx.fillStyle = '#e0684f';
    ctx.beginPath(); ctx.moveTo(x + off, y - h); ctx.lineTo(x + off + 44, y - h - 12); ctx.lineTo(x + off, y - h + 14); ctx.closePath(); ctx.fill();
  }
  // A moored sky-boat bobbing beside the cranes.
  const bob = Math.sin(time * 1.6) * 6;
  ctx.fillStyle = '#7a5aa8';
  ctx.beginPath();
  ctx.moveTo(x - 190, y - 30 + bob); ctx.quadraticCurveTo(x - 110, y + 8 + bob, x - 20, y - 30 + bob);
  ctx.quadraticCurveTo(x - 110, y - 52 + bob, x - 190, y - 30 + bob);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#fdf6e0';
  ctx.beginPath();
  ctx.moveTo(x - 104, y - 44 + bob); ctx.lineTo(x - 104, y - 140 + bob); ctx.lineTo(x - 46, y - 44 + bob);
  ctx.closePath(); ctx.fill();
}

function drawObservatory(ctx, x, y, time) {
  ctx.fillStyle = '#dcc9a4'; ctx.fillRect(x - 66, y - 150, 132, 150);
  ctx.fillStyle = 'rgba(120,90,60,0.28)'; ctx.fillRect(x + 20, y - 150, 46, 150);
  ctx.fillStyle = '#5a7a9a';
  ctx.beginPath(); ctx.arc(x, y - 150, 76, Math.PI, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#43525e'; ctx.fillRect(x - 8, y - 236, 16, 92);
  // Telescope angled at the sky.
  ctx.save();
  ctx.translate(x + 16, y - 196); ctx.rotate(-0.72);
  ctx.fillStyle = '#c9a24f'; roundRect(ctx, -14, -96, 28, 104, 9); ctx.fill();
  ctx.fillStyle = '#8a5a34'; roundRect(ctx, -18, -104, 36, 20, 7); ctx.fill();
  ctx.fillStyle = '#aee6ff'; ctx.beginPath(); ctx.arc(0, -96, 11, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  ctx.fillStyle = '#5a4632'; roundRect(ctx, x - 15, y - 58, 30, 58, 13); ctx.fill();
  ctx.fillStyle = '#ffe9a8'; ctx.fillRect(x - 46, y - 116, 22, 28); ctx.fillRect(x + 26, y - 116, 22, 28);
  ctx.fillStyle = '#ffffff';
  for (let i = 0; i < 6; i++) {
    ctx.globalAlpha = 0.4 + 0.6 * Math.abs(Math.sin(time * 2 + i * 2.1));
    ctx.beginPath(); ctx.arc(x - 90 + i * 36, y - 268 - (i % 3) * 22, 3.4, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawSkyBridgeSign(ctx, x, y, time) {
  for (const s of [-1, 1]) {
    stone(ctx, x + s * 150, y, 54, 190, '#a87c5a');
    ctx.fillStyle = '#ffd97a';
    ctx.beginPath(); ctx.arc(x + s * 150, y - 206, 11, 0, Math.PI * 2); ctx.fill();
  }
  ctx.strokeStyle = '#6e4f2e'; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(x - 150, y - 196); ctx.quadraticCurveTo(x, y - 150, x + 150, y - 196); ctx.stroke();
  for (let i = 0; i <= 8; i++) {
    const t = i / 8;
    const px = x - 150 + t * 300, py = y - 196 + Math.sin(t * Math.PI) * 34;
    ctx.fillStyle = ['#e0684f', '#ffd97a', '#2a968a', '#7a5aa8'][i % 4];
    ctx.beginPath();
    ctx.moveTo(px - 13, py); ctx.lineTo(px + 13, py); ctx.lineTo(px, py + 30 + Math.sin(time * 4 + i) * 3);
    ctx.closePath(); ctx.fill();
  }
}

function drawThousandLanterns(ctx, x, y, time) {
  ctx.strokeStyle = '#4a3a2a'; ctx.lineWidth = 5;
  for (let row = 0; row < 3; row++) {
    const baseY = y - 60 - row * 72;
    ctx.beginPath();
    ctx.moveTo(x - 190, baseY - 60);
    ctx.quadraticCurveTo(x, baseY + 6, x + 190, baseY - 60);
    ctx.stroke();
    for (let i = 0; i < 9; i++) {
      const t = (i + 0.5) / 9;
      const px = x - 190 + t * 380;
      const py = baseY - 60 + Math.sin(t * Math.PI) * 56 + Math.sin(time * 2.4 + i + row * 3) * 4;
      const g = ctx.createRadialGradient(px, py + 16, 2, px, py + 16, 34);
      g.addColorStop(0, 'rgba(255,220,140,0.9)'); g.addColorStop(1, 'rgba(255,220,140,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(px, py + 16, 34, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = ['#ffd97a', '#ff9ecb', '#9ef2e2'][i % 3];
      ctx.beginPath(); ctx.ellipse(px, py + 16, 13, 17, 0, 0, Math.PI * 2); ctx.fill();
    }
  }
  for (const s of [-1, 1]) {
    ctx.fillStyle = '#5a4632'; ctx.fillRect(x + s * 196 - 6, y - 250, 12, 250);
  }
}

function drawSundial(ctx, x, y, time) {
  ctx.fillStyle = '#e8dcc0';
  ctx.beginPath(); ctx.ellipse(x, y - 8, 150, 44, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#b08a5a'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.ellipse(x, y - 12, 132, 36, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#8a5a34';
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    ctx.beginPath();
    ctx.arc(x + Math.cos(a) * 112, y - 12 + Math.sin(a) * 29, 6, 0, Math.PI * 2);
    ctx.fill();
  }
  // The great gnomon triangle and its long shadow.
  ctx.fillStyle = 'rgba(90,70,50,0.4)';
  ctx.beginPath();
  ctx.moveTo(x, y - 14); ctx.lineTo(x + 128, y + 22); ctx.lineTo(x + 30, y + 26);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#c9a24f';
  ctx.beginPath();
  ctx.moveTo(x - 16, y - 14); ctx.lineTo(x + 16, y - 14); ctx.lineTo(x + 6, y - 238);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ffd97a'; ctx.beginPath(); ctx.arc(x + 6, y - 246, 13, 0, Math.PI * 2); ctx.fill();
  const g = ctx.createRadialGradient(x + 6, y - 246, 3, x + 6, y - 246, 54);
  g.addColorStop(0, 'rgba(255,230,160,0.9)'); g.addColorStop(1, 'rgba(255,230,160,0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x + 6, y - 246, 54, 0, Math.PI * 2); ctx.fill();
}

function drawShrine(ctx, x, y, time) {
  stone(ctx, x, y, 190, 40, '#93a8ba');
  stone(ctx, x, y - 36, 150, 36, '#a5b8c8');
  for (const s of [-1, 1]) stone(ctx, x + s * 58, y - 68, 34, 128, '#aebfcc');
  ctx.fillStyle = '#5a7a9a';
  ctx.beginPath();
  ctx.moveTo(x - 110, y - 192); ctx.quadraticCurveTo(x, y - 252, x + 110, y - 192);
  ctx.quadraticCurveTo(x, y - 214, x - 110, y - 192);
  ctx.closePath(); ctx.fill();
  // The fallen star, still glowing in its cradle.
  const g = ctx.createRadialGradient(x, y - 118, 4, x, y - 118, 84);
  g.addColorStop(0, 'rgba(190,240,255,0.95)'); g.addColorStop(1, 'rgba(190,240,255,0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y - 118, 84, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#eaffff';
  ctx.save(); ctx.translate(x, y - 118); ctx.rotate(time * 0.4);
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2, r = i % 2 ? 15 : 36;
    i === 0 ? ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r) : ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  ctx.closePath(); ctx.fill();
  ctx.restore();
}

// ---------------------------------------------------------------- props
// One painter per prop family; houses get roofs, chimneys and lit windows, trees
// sway, lamps glow, signposts carry the landmark's name in painted letters.
export function drawProp(ctx, p, time, night) {
  const s = p.s;
  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.scale(s, s);
  const sway = Math.sin(time * 1.7 + p.seed * 20) * 2.2;
  switch (p.kind) {
    case 'house': {
      shadow(ctx, 0, 6, 52, 13);
      ctx.fillStyle = ['#f3e5c3', '#eeddbe', '#f7ecd4'][p.seed * 3 | 0];
      ctx.fillRect(-38, -58, 76, 58);
      ctx.fillStyle = 'rgba(120,90,60,0.22)'; ctx.fillRect(12, -58, 26, 58);
      ctx.fillStyle = p.roof || '#c65b4a';
      ctx.beginPath();
      ctx.moveTo(-50, -54); ctx.lineTo(0, -98); ctx.lineTo(50, -54);
      ctx.quadraticCurveTo(0, -68, -50, -54);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.22)';
      ctx.beginPath(); ctx.moveTo(-50, -54); ctx.lineTo(0, -98); ctx.lineTo(-4, -66); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#8a7a6a'; ctx.fillRect(20, -92, 13, 26);
      ctx.fillStyle = 'rgba(250,250,250,0.55)';
      const t = (time * 0.3 + p.seed) % 1;
      ctx.beginPath(); ctx.ellipse(27 + t * 22, -98 - t * 42, 7 + t * 11, 5 + t * 7, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#6e4f2e'; roundRect(ctx, -11, -38, 22, 38, 9); ctx.fill();
      ctx.fillStyle = night > 0.25 ? '#ffd97a' : '#aee6ff';
      ctx.fillRect(-30, -44, 15, 17); ctx.fillRect(16, -44, 15, 17);
      ctx.strokeStyle = '#6e4f2e'; ctx.lineWidth = 2.4;
      ctx.strokeRect(-30, -44, 15, 17); ctx.strokeRect(16, -44, 15, 17);
      if (night > 0.25) {
        const g = ctx.createRadialGradient(0, -30, 4, 0, -30, 62);
        g.addColorStop(0, 'rgba(255,217,122,0.4)'); g.addColorStop(1, 'rgba(255,217,122,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, -30, 62, 0, Math.PI * 2); ctx.fill();
      }
      break;
    }
    case 'stall': {
      shadow(ctx, 0, 6, 54, 13);
      ctx.fillStyle = '#8a5a34'; ctx.fillRect(-44, -34, 88, 36);
      for (let i = 0; i < 5; i++) {
        ctx.fillStyle = i % 2 ? '#fdf6e0' : (p.roof || '#e0684f');
        ctx.beginPath();
        ctx.moveTo(-54 + i * 22, -62); ctx.lineTo(-32 + i * 22, -62); ctx.lineTo(-38 + i * 22, -34); ctx.lineTo(-48 + i * 22, -34);
        ctx.closePath(); ctx.fill();
      }
      const goods = ['#ff9a5c', '#ff6b81', '#ffd97a', '#7ac74f', '#9b7ede'];
      for (let i = 0; i < 7; i++) {
        ctx.fillStyle = goods[i % goods.length];
        ctx.beginPath(); ctx.arc(-34 + i * 12, -40 - (i % 2) * 6, 7, 0, Math.PI * 2); ctx.fill();
      }
      break;
    }
    case 'well': {
      shadow(ctx, 0, 6, 36, 11);
      ctx.fillStyle = '#93a2ae';
      ctx.beginPath(); ctx.ellipse(0, -8, 32, 15, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#3f7fa8';
      ctx.beginPath(); ctx.ellipse(0, -12, 24, 10, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#6e4f2e'; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.moveTo(-28, -10); ctx.lineTo(-28, -62); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(28, -10); ctx.lineTo(28, -62); ctx.stroke();
      ctx.fillStyle = '#c65b4a';
      ctx.beginPath(); ctx.moveTo(-40, -58); ctx.lineTo(0, -86); ctx.lineTo(40, -58); ctx.closePath(); ctx.fill();
      break;
    }
    case 'pine': {
      shadow(ctx, 0, 5, 30, 9);
      ctx.fillStyle = '#5a4632'; ctx.fillRect(-5, -34, 10, 34);
      const greens = ['#2e6b4f', '#35795a', '#3f8a64'];
      for (let i = 0; i < 3; i++) {
        ctx.fillStyle = greens[i];
        const w = 52 - i * 12, top = -118 + i * 30;
        ctx.beginPath();
        ctx.moveTo(sway * (i + 1) * 0.5, top);
        ctx.lineTo(-w / 2, top + 52); ctx.lineTo(w / 2, top + 52);
        ctx.closePath(); ctx.fill();
      }
      ctx.fillStyle = 'rgba(255,255,255,0.75)';
      ctx.beginPath(); ctx.moveTo(sway * 1.5, -118); ctx.lineTo(-11, -96); ctx.lineTo(11, -96); ctx.closePath(); ctx.fill();
      break;
    }
    case 'flower': { ctx.scale(0.62, 0.62);
      shadow(ctx, 0, 5, 26, 8);
      ctx.strokeStyle = '#3f7a52'; ctx.lineWidth = 7; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(sway * 2, -44, sway * 3, -78); ctx.stroke();
      ctx.fillStyle = '#4a9a5f';
      ctx.beginPath(); ctx.ellipse(-20, -26, 24, 9, -0.6, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(20, -44, 24, 9, 0.6, 0, Math.PI * 2); ctx.fill();
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        ctx.fillStyle = ['#ff9ecb', '#ffb7d9', '#ff8fb8'][i % 3];
        ctx.beginPath();
        ctx.ellipse(sway * 3 + Math.cos(a) * 26, -88 + Math.sin(a) * 22, 24, 15, a, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#ffd97a';
      ctx.beginPath(); ctx.arc(sway * 3, -88, 15, 0, Math.PI * 2); ctx.fill();
      break;
    }
    case 'willow': {
      shadow(ctx, 0, 6, 44, 12);
      ctx.fillStyle = '#6e4f2e';
      ctx.beginPath();
      ctx.moveTo(-12, 0); ctx.quadraticCurveTo(-6, -60, 2, -92); ctx.lineTo(14, -92);
      ctx.quadraticCurveTo(10, -44, 14, 0); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(110,190,130,0.85)'; ctx.lineWidth = 5; ctx.lineCap = 'round';
      for (let i = 0; i < 11; i++) {
        const off = -52 + i * 10;
        ctx.beginPath();
        ctx.moveTo(off * 0.4, -104);
        ctx.quadraticCurveTo(off + sway * 2, -66, off + sway * 3.4, -18 - (i % 3) * 12);
        ctx.stroke();
      }
      ctx.fillStyle = '#5da873';
      ctx.beginPath(); ctx.ellipse(sway, -108, 58, 30, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#74c48c';
      ctx.beginPath(); ctx.ellipse(sway - 18, -120, 38, 21, 0, 0, Math.PI * 2); ctx.fill();
      break;
    }
    case 'bamboo': {
      shadow(ctx, 0, 5, 30, 9);
      for (let i = 0; i < 5; i++) {
        const off = -26 + i * 13, h = 118 + (i % 3) * 26;
        ctx.strokeStyle = i % 2 ? '#4a9a5f' : '#5db873'; ctx.lineWidth = 8; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(off, 0); ctx.quadraticCurveTo(off + sway, -h / 2, off + sway * 2.4, -h); ctx.stroke();
        ctx.strokeStyle = 'rgba(240,255,220,0.7)'; ctx.lineWidth = 2.4;
        for (let j = 1; j < 4; j++) {
          ctx.beginPath(); ctx.moveTo(off + sway * j * 0.6 - 5, -h * j / 4); ctx.lineTo(off + sway * j * 0.6 + 5, -h * j / 4); ctx.stroke();
        }
        ctx.fillStyle = '#74c48c';
        ctx.beginPath(); ctx.ellipse(off + sway * 2.4 + 14, -h + 8, 20, 7, 0.6, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.ellipse(off + sway * 2.4 - 14, -h + 20, 18, 6, -0.6, 0, Math.PI * 2); ctx.fill();
      }
      break;
    }
    case 'palm': {
      shadow(ctx, 0, 5, 34, 10);
      ctx.strokeStyle = '#a87c4f'; ctx.lineWidth = 11; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(14, -58, 34 + sway, -104); ctx.stroke();
      ctx.strokeStyle = '#3f9a5f'; ctx.lineWidth = 7;
      for (let i = 0; i < 7; i++) {
        const a = -0.3 - i * 0.42;
        ctx.beginPath();
        ctx.moveTo(34 + sway, -106);
        ctx.quadraticCurveTo(34 + sway + Math.cos(a) * 46, -106 + Math.sin(a) * 40 - 22,
          34 + sway + Math.cos(a) * 76, -106 + Math.sin(a) * 62 + 16);
        ctx.stroke();
      }
      ctx.fillStyle = '#8a5a34';
      ctx.beginPath(); ctx.arc(28 + sway, -98, 8, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(42 + sway, -96, 8, 0, Math.PI * 2); ctx.fill();
      break;
    }
    case 'crystal': { ctx.scale(0.8, 0.8);
      shadow(ctx, 0, 5, 32, 10);
      const shards = [[0, -112, 26], [-30, -76, 19], [30, -84, 21], [-14, -52, 14], [16, -44, 12]];
      for (const [off, top, w] of shards) {
        const g = ctx.createLinearGradient(off, top, off, 0);
        g.addColorStop(0, '#c8fff2'); g.addColorStop(1, '#3fae9a');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.moveTo(off, top); ctx.lineTo(off + w / 2, -8); ctx.lineTo(off - w / 2, -8);
        ctx.closePath(); ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 2; ctx.stroke();
      }
      const tw = 0.5 + 0.5 * Math.sin(time * 3 + p.seed * 30);
      ctx.fillStyle = `rgba(200,255,242,${0.35 + tw * 0.5})`;
      ctx.beginPath(); ctx.arc(0, -112, 7 + tw * 6, 0, Math.PI * 2); ctx.fill();
      break;
    }
    case 'mesa': case 'rock': { ctx.scale(0.82, 0.9);
      shadow(ctx, 0, 6, 46, 12);
      ctx.fillStyle = p.kind === 'mesa' ? '#c18444' : '#8d99a6';
      ctx.beginPath();
      ctx.moveTo(-48, 0); ctx.lineTo(-34, -64); ctx.lineTo(30, -72); ctx.lineTo(48, 0);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = p.kind === 'mesa' ? '#d9a05f' : '#a5b0ba';
      ctx.beginPath(); ctx.ellipse(-2, -68, 34, 11, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(90,60,40,0.4)'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(-40, -28); ctx.lineTo(42, -34); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-36, -48); ctx.lineTo(38, -54); ctx.stroke();
      break;
    }
    case 'dune': {
      ctx.fillStyle = 'rgba(255,246,216,0.65)';
      ctx.beginPath(); ctx.ellipse(0, -6, 74, 20, 0, Math.PI, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(200,170,110,0.8)'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(-70, -8); ctx.quadraticCurveTo(0, -34, 70, -8); ctx.stroke();
      break;
    }
    case 'reed': {
      shadow(ctx, 0, 4, 28, 8, 0.2);
      ctx.strokeStyle = '#4a8a5f'; ctx.lineWidth = 4.4; ctx.lineCap = 'round';
      for (let i = 0; i < 8; i++) {
        const off = -24 + i * 7;
        ctx.beginPath(); ctx.moveTo(off, 0);
        ctx.quadraticCurveTo(off + sway, -44, off + sway * 2.6, -72 - (i % 3) * 14);
        ctx.stroke();
      }
      ctx.fillStyle = '#ffd97a';
      ctx.beginPath(); ctx.arc(sway * 2.6, -84, 5.4, 0, Math.PI * 2); ctx.fill();
      break;
    }
    case 'bush': {
      shadow(ctx, 0, 5, 30, 9);
      ctx.fillStyle = '#3f8a54';
      ctx.beginPath(); ctx.arc(-16, -16, 21, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(16, -16, 21, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(0, -30, 25, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = p.accent || '#ff9ecb';
      for (let i = 0; i < 6; i++) {
        ctx.beginPath();
        ctx.arc(-22 + ((i * 29 + p.seed * 40) % 46), -16 - ((i * 17) % 26), 4.4, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }
    case 'lamp': {
      shadow(ctx, 0, 4, 16, 6, 0.22);
      ctx.strokeStyle = '#4a3a2a'; ctx.lineWidth = 6; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -76); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, -76); ctx.quadraticCurveTo(16, -84, 24, -72); ctx.stroke();
      const glow = night > 0.15 ? 0.95 : 0.45;
      const g = ctx.createRadialGradient(24, -62, 3, 24, -62, 52);
      g.addColorStop(0, `rgba(255,224,150,${glow})`); g.addColorStop(1, 'rgba(255,224,150,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(24, -62, 52, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#5a4632'; roundRect(ctx, 16, -74, 16, 22, 4); ctx.fill();
      ctx.fillStyle = '#ffeeb8'; ctx.fillRect(19, -70, 10, 14);
      break;
    }
    case 'sign': {
      shadow(ctx, 0, 4, 26, 8, 0.24);
      ctx.fillStyle = '#6e4f2e'; ctx.fillRect(-5, -64, 10, 64);
      ctx.fillStyle = '#a87c4f';
      roundRect(ctx, -64, -98, 128, 36, 7); ctx.fill();
      ctx.strokeStyle = '#6e4f2e'; ctx.lineWidth = 3;
      roundRect(ctx, -64, -98, 128, 36, 7); ctx.stroke();
      ctx.fillStyle = '#fff6dc';
      ctx.font = '700 14.5px Georgia, serif'; ctx.textAlign = 'center';
      const text = (p.label || '').length > 17 ? (p.label || '').slice(0, 16) + '…' : (p.label || '');
      ctx.fillText(text, 0, -74);
      ctx.fillStyle = '#ffd97a';
      ctx.beginPath(); ctx.moveTo(64, -80); ctx.lineTo(82, -80); ctx.lineTo(64, -68); ctx.closePath(); ctx.fill();
      break;
    }
    default: break;
  }
  ctx.restore();
}

// ---------------------------------------------------------------- folk & beasts
const FOLK_COLORS = ['#c65b4a', '#7a5aa8', '#2a7a9a', '#e08a3c', '#4a9a5f', '#d45a8a'];

export function drawFolk(ctx, npc, time) {
  const bob = Math.abs(Math.sin(npc.stride)) * 3.4;
  shadow(ctx, npc.x, npc.y + 3, 22, 8, 0.3);
  ctx.save();
  ctx.translate(npc.x, npc.y - bob);
  ctx.scale(npc.face, 1);
  const swing = Math.sin(npc.stride) * 11;
  ctx.strokeStyle = '#5a4632'; ctx.lineWidth = 9; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-3, -30); ctx.lineTo(-4 + swing, -2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(5, -30); ctx.lineTo(6 - swing, -2); ctx.stroke();
  ctx.fillStyle = FOLK_COLORS[npc.id % FOLK_COLORS.length];
  ctx.beginPath();
  ctx.moveTo(-5, -74);
  ctx.quadraticCurveTo(-24, -40, -19, -14);
  ctx.quadraticCurveTo(0, -7, 19, -14);
  ctx.quadraticCurveTo(23, -44, 9, -74);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  ctx.beginPath(); ctx.ellipse(2, -52, 10, 17, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = FOLK_COLORS[npc.id % FOLK_COLORS.length]; ctx.lineWidth = 8;
  ctx.beginPath(); ctx.moveTo(8, -64); ctx.lineTo(17 - swing * 0.4, -40); ctx.stroke();
  ctx.fillStyle = '#f2c49b';
  ctx.beginPath(); ctx.arc(2, -86, 13.5, 0, Math.PI * 2); ctx.fill();
  // Hats: brim, hood or bun, by id.
  if (npc.id % 3 === 0) {
    ctx.fillStyle = '#e8d29a';
    ctx.beginPath(); ctx.ellipse(2, -94, 22, 6, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(2, -96, 12, Math.PI, Math.PI * 2); ctx.fill();
  } else if (npc.id % 3 === 1) {
    ctx.fillStyle = FOLK_COLORS[(npc.id + 2) % FOLK_COLORS.length];
    ctx.beginPath(); ctx.arc(0, -88, 15, Math.PI * 0.9, Math.PI * 2.1); ctx.fill();
  } else {
    ctx.fillStyle = '#4a3226';
    ctx.beginPath(); ctx.arc(-2, -92, 13, Math.PI * 0.95, Math.PI * 2.05); ctx.fill();
    ctx.beginPath(); ctx.arc(-11, -98, 7, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = '#2a2018';
  ctx.beginPath(); ctx.arc(8, -85, 2.1, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  label(ctx, npc.name, npc.x, npc.y - 118, 14.5, '#fff6dc');
  if (npc.talking) drawSpeech(ctx, npc);
}

// A speech bubble with the folk's line, wrapped to a readable width.
export function drawSpeech(ctx, npc) {
  const words = npc.line.split(' ');
  const lines = [];
  let cur = '';
  ctx.font = '600 16.5px Georgia, serif';
  for (const w of words) {
    if (ctx.measureText(cur + ' ' + w).width > 300 && cur) { lines.push(cur); cur = w; }
    else cur = cur ? cur + ' ' + w : w;
  }
  if (cur) lines.push(cur);
  const w = 336, h = 34 + lines.length * 23;
  const x = npc.x - w / 2, y = npc.y - 150 - h;
  ctx.save();
  ctx.fillStyle = 'rgba(253,246,224,0.97)';
  roundRect(ctx, x, y, w, h, 14); ctx.fill();
  ctx.strokeStyle = '#b08a5a'; ctx.lineWidth = 2.6;
  roundRect(ctx, x, y, w, h, 14); ctx.stroke();
  ctx.fillStyle = 'rgba(253,246,224,0.97)';
  ctx.beginPath();
  ctx.moveTo(npc.x - 12, y + h - 2); ctx.lineTo(npc.x + 12, y + h - 2); ctx.lineTo(npc.x, y + h + 16);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#8a5a34';
  ctx.font = '700 15px Georgia, serif'; ctx.textAlign = 'left';
  ctx.fillText(npc.name, x + 16, y + 24);
  ctx.fillStyle = '#3a2c1e';
  ctx.font = '600 16.5px Georgia, serif';
  lines.forEach((line, i) => ctx.fillText(line, x + 16, y + 50 + i * 23));
  ctx.restore();
}

export function drawAnimal(ctx, a, time) {
  shadow(ctx, a.x, a.y + 3, 26, 8, 0.26);
  ctx.save();
  ctx.translate(a.x, a.y);
  ctx.scale(a.face, 1);
  const trot = Math.sin(a.t * 9) * 8;
  const body = { deer: '#b07a55', fox: '#e07a3c', goat: '#e8e2d4', crane: '#f4f4f8' }[a.kind];
  if (a.kind === 'crane') {
    ctx.strokeStyle = '#8a8a96'; ctx.lineWidth = 3.4;
    ctx.beginPath(); ctx.moveTo(-2, -26); ctx.lineTo(-2 + trot * 0.4, 0); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(6, -26); ctx.lineTo(6 - trot * 0.4, 0); ctx.stroke();
    ctx.fillStyle = body;
    ctx.beginPath(); ctx.ellipse(0, -34, 27, 15, -0.15, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = body; ctx.lineWidth = 8; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(20, -40); ctx.quadraticCurveTo(34, -58, 42, -66); ctx.stroke();
    ctx.fillStyle = '#e0684f'; ctx.beginPath(); ctx.arc(44, -68, 5, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#f2a541'; ctx.lineWidth = 3.4;
    ctx.beginPath(); ctx.moveTo(48, -67); ctx.lineTo(64, -63); ctx.stroke();
    ctx.fillStyle = '#43525e';
    ctx.beginPath(); ctx.ellipse(-8, -38, 18, 9, -0.3, 0, Math.PI * 2); ctx.fill();
  } else {
    ctx.strokeStyle = body; ctx.lineWidth = 6.4; ctx.lineCap = 'round';
    for (const [lx, ph] of [[-16, 0], [-8, 1], [14, 1], [21, 0]]) {
      ctx.beginPath(); ctx.moveTo(lx, -24); ctx.lineTo(lx + (ph ? trot : -trot) * 0.7, 0); ctx.stroke();
    }
    ctx.fillStyle = body;
    ctx.beginPath(); ctx.ellipse(0, -34, 30, 16, 0, 0, Math.PI * 2); ctx.fill();
    if (a.kind === 'fox') {
      ctx.fillStyle = '#fdf6e0';
      ctx.beginPath(); ctx.ellipse(4, -28, 20, 9, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#e07a3c';
      ctx.beginPath(); ctx.ellipse(-38, -36, 19, 10, 0.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fdf6e0';
      ctx.beginPath(); ctx.ellipse(-50, -30, 9, 6, 0.5, 0, Math.PI * 2); ctx.fill();
    }
    if (a.kind === 'deer') {
      ctx.fillStyle = 'rgba(255,246,220,0.8)';
      for (let i = 0; i < 5; i++) {
        ctx.beginPath(); ctx.arc(-16 + i * 9, -38 + (i % 2) * 8, 3.2, 0, Math.PI * 2); ctx.fill();
      }
    }
    // Neck and head.
    ctx.strokeStyle = body; ctx.lineWidth = 11;
    ctx.beginPath(); ctx.moveTo(22, -40); ctx.lineTo(36, -58); ctx.stroke();
    ctx.fillStyle = body;
    ctx.beginPath(); ctx.ellipse(42, -60, 13, 9, 0.35, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#2a2018';
    ctx.beginPath(); ctx.arc(46, -62, 2.2, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(53, -56, 3, 0, Math.PI * 2); ctx.fill();
    if (a.kind === 'deer') {
      ctx.strokeStyle = '#8a6a4a'; ctx.lineWidth = 3.6;
      for (const s of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(36 + s * 4, -68);
        ctx.quadraticCurveTo(30 + s * 8, -88, 22 + s * 12, -96);
        ctx.stroke();
        ctx.beginPath(); ctx.moveTo(31 + s * 7, -84); ctx.lineTo(38 + s * 9, -94); ctx.stroke();
      }
    }
    if (a.kind === 'goat') {
      ctx.strokeStyle = '#b8a888'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(36, -66, 10, Math.PI * 0.6, Math.PI * 1.7); ctx.stroke();
      ctx.fillStyle = '#d8d0be';
      ctx.beginPath(); ctx.ellipse(46, -46, 5, 10, 0.2, 0, Math.PI * 2); ctx.fill();
    }
    if (a.kind === 'fox') {
      ctx.fillStyle = '#c65b2e';
      ctx.beginPath(); ctx.moveTo(34, -68); ctx.lineTo(38, -82); ctx.lineTo(44, -68); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(44, -68); ctx.lineTo(50, -80); ctx.lineTo(54, -66); ctx.closePath(); ctx.fill();
    }
  }
  ctx.restore();
}

// Collectibles: sky-crystals that hum, parcels waiting for a courier.
export function drawCrystal(ctx, c, time) {
  const bob = Math.sin(time * 2.6 + c.seed * 20) * 6;
  const g = ctx.createRadialGradient(c.x, c.y - 34 + bob, 3, c.x, c.y - 34 + bob, 52);
  g.addColorStop(0, 'rgba(160,240,255,0.85)'); g.addColorStop(1, 'rgba(160,240,255,0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(c.x, c.y - 34 + bob, 52, 0, Math.PI * 2); ctx.fill();
  ctx.save();
  ctx.translate(c.x, c.y - 34 + bob);
  ctx.rotate(Math.sin(time * 1.8 + c.seed * 9) * 0.24);
  ctx.fillStyle = '#aee6ff';
  ctx.beginPath();
  ctx.moveTo(0, -30); ctx.lineTo(15, -4); ctx.lineTo(0, 30); ctx.lineTo(-15, -4);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.beginPath(); ctx.moveTo(0, -30); ctx.lineTo(8, -4); ctx.lineTo(0, 30); ctx.lineTo(-4, -4); ctx.closePath(); ctx.fill();
  ctx.restore();
  shadow(ctx, c.x, c.y + 4, 16, 5, 0.22);
}

export function drawParcel(ctx, p, time) {
  const bob = Math.sin(time * 3 + p.id) * 3;
  shadow(ctx, p.x, p.y + 4, 24, 7, 0.26);
  ctx.fillStyle = '#c99a63';
  roundRect(ctx, p.x - 24, p.y - 36 + bob, 48, 36, 5); ctx.fill();
  ctx.strokeStyle = '#8a5a34'; ctx.lineWidth = 3;
  roundRect(ctx, p.x - 24, p.y - 36 + bob, 48, 36, 5); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(p.x, p.y - 36 + bob); ctx.lineTo(p.x, p.y + bob); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(p.x - 24, p.y - 18 + bob); ctx.lineTo(p.x + 24, p.y - 18 + bob); ctx.stroke();
  ctx.fillStyle = '#fdf6e0'; ctx.fillRect(p.x + 6, p.y - 30 + bob, 14, 10);
  ctx.fillStyle = '#e0684f';
  ctx.beginPath(); ctx.arc(p.x, p.y - 40 + bob, 6, 0, Math.PI * 2); ctx.fill();
}

// Birds overhead and region weather particles, drawn in screen space by main.
export function drawBird(ctx, x, y, t, s) {
  const flap = Math.sin(t * 9) * 7;
  ctx.strokeStyle = 'rgba(40,44,60,0.8)'; ctx.lineWidth = 2.6 * s; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x - 13 * s, y + flap * s);
  ctx.quadraticCurveTo(x - 4 * s, y - 4 * s, x, y);
  ctx.quadraticCurveTo(x + 4 * s, y - 4 * s, x + 13 * s, y + flap * s);
  ctx.stroke();
}
