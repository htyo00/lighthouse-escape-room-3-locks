// room-art.js — the painted lighthouse room, drawn fresh every frame.
// One room in a single frame: curved stone wall, storm window, hero door with
// three labelled locks, and every puzzle object readable at a glance.
import { HOTSPOTS, waterLevel, locksOpen } from './puzzles.js';

export function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
// Deterministic speckle so the painting never shimmers between frames.
function seeded(n) { const v = Math.sin(n * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); }
// Only three plaques survive: the painting clue, the keypad and the hero door.
// Everything else is read from the object itself, so the cover stays clean at
// thumbnail size instead of a scatter of unreadable minor labels.
function plaque(ctx, x, y, text) {
  ctx.font = '700 15px Georgia, serif';
  const w = ctx.measureText(text).width + 24;
  ctx.fillStyle = 'rgba(4,18,26,.9)'; rr(ctx, x - w / 2, y, w, 26, 8); ctx.fill();
  ctx.strokeStyle = '#e8b64c'; ctx.lineWidth = 1.8; rr(ctx, x - w / 2, y, w, 26, 8); ctx.stroke();
  ctx.fillStyle = '#ffe9bd'; ctx.textAlign = 'center'; ctx.fillText(text, x, y + 18.5);
}
// Progress without words: three pips that light as a mechanism turns.
function pips(ctx, cx, y, done) {
  for (let i = 0; i < 3; i++) {
    ctx.fillStyle = i < done ? '#6fe08a' : 'rgba(10,26,36,.85)';
    ctx.beginPath(); ctx.arc(cx + (i - 1) * 20, y, 6.5, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = i < done ? '#b8f4c4' : 'rgba(201,151,63,.8)'; ctx.lineWidth = 1.6; ctx.stroke();
  }
}
export function drawSymbol(ctx, sym, cx, cy, size, color) {
  ctx.save(); ctx.translate(cx, cy); ctx.strokeStyle = color; ctx.fillStyle = color;
  ctx.lineWidth = Math.max(2, size * 0.11); ctx.lineCap = 'round';
  const s = size;
  if (sym === 'wave') {
    for (const dy of [-0.32, 0.18]) {
      ctx.beginPath();
      for (let x = -s; x <= s; x += 2) ctx.lineTo(x, dy * s + Math.sin((x / s) * Math.PI * 1.6) * s * 0.22);
      ctx.stroke();
    }
  } else if (sym === 'star') {
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? s * 0.45 : s;
      ctx[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r);
    }
    ctx.closePath(); ctx.fill();
  } else if (sym === 'moon') {
    ctx.beginPath(); ctx.arc(0, 0, s * 0.85, Math.PI * 0.35, Math.PI * 1.65); ctx.stroke();
    ctx.beginPath(); ctx.arc(s * 0.42, 0, s * 0.68, Math.PI * 1.5, Math.PI * 0.5, true); ctx.stroke();
  } else if (sym === 'key') {
    ctx.beginPath(); ctx.arc(-s * 0.45, 0, s * 0.42, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-s * 0.05, 0); ctx.lineTo(s, 0); ctx.moveTo(s * 0.6, 0); ctx.lineTo(s * 0.6, s * 0.45); ctx.stroke();
  } else if (sym === 'bell') {
    ctx.beginPath(); ctx.arc(0, s * 0.1, s * 0.72, Math.PI, 0); ctx.lineTo(s * 0.85, s * 0.62); ctx.lineTo(-s * 0.85, s * 0.62); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.arc(0, s * 0.85, s * 0.2, 0, Math.PI * 2); ctx.fill();
  } else { // anchor
    ctx.beginPath(); ctx.arc(0, -s * 0.68, s * 0.26, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, -s * 0.42); ctx.lineTo(0, s * 0.8);
    ctx.moveTo(-s * 0.55, -s * 0.1); ctx.lineTo(s * 0.55, -s * 0.1);
    ctx.moveTo(-s * 0.85, s * 0.25); ctx.quadraticCurveTo(0, s * 1.05, s * 0.85, s * 0.25); ctx.stroke();
  }
  ctx.restore();
}

function drawWallAndFloor(ctx, t) {
  const wall = ctx.createLinearGradient(0, 56, 0, 540);
  wall.addColorStop(0, '#3d6b80'); wall.addColorStop(0.55, '#2b5468'); wall.addColorStop(1, '#1d3f50');
  ctx.fillStyle = wall; ctx.fillRect(0, 56, 1280, 484);
  // Warm wash from the desk lamp side, cool wash from the storm window side.
  const warm = ctx.createRadialGradient(300, 400, 40, 300, 400, 560);
  warm.addColorStop(0, 'rgba(255,190,100,.30)'); warm.addColorStop(1, 'rgba(255,190,100,0)');
  ctx.fillStyle = warm; ctx.fillRect(0, 56, 900, 484);
  const cool = ctx.createRadialGradient(700, 250, 40, 700, 250, 480);
  cool.addColorStop(0, 'rgba(140,210,240,.18)'); cool.addColorStop(1, 'rgba(140,210,240,0)');
  ctx.fillStyle = cool; ctx.fillRect(380, 56, 900, 484);
  // Curved lighthouse stonework: offset rows that bow with the round room.
  // Each block gets a seeded shade and a lit top edge, so the wall reads as
  // painted stone instead of a flat fill.
  for (let row = 0; row < 9; row++) {
    const y = 92 + row * 52;
    for (let i = 0; i < 10; i++) {
      const bx = ((i + (row % 2) * 0.5) / 10) * 1280 - 64;
      const shade = seeded(row * 31 + i * 7);
      ctx.fillStyle = shade > 0.5 ? `rgba(255,238,200,${(shade - 0.5) * 0.16})` : `rgba(4,18,26,${(0.5 - shade) * 0.22})`;
      ctx.fillRect(bx + 3, y - 46, 122, 48);
    }
    ctx.strokeStyle = 'rgba(6,22,32,.6)'; ctx.lineWidth = 2.5;
    ctx.beginPath();
    for (let x = 0; x <= 1280; x += 32) ctx.lineTo(x, y + Math.sin((x / 1280) * Math.PI) * 10);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(190,225,240,.16)'; ctx.lineWidth = 1.4;
    ctx.beginPath();
    for (let x = 0; x <= 1280; x += 32) ctx.lineTo(x, y + 3 + Math.sin((x / 1280) * Math.PI) * 10);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(6,22,32,.55)'; ctx.lineWidth = 2;
    for (let i = 0; i < 10; i++) {
      const x = ((i + (row % 2) * 0.5) / 10) * 1280;
      ctx.beginPath(); ctx.moveTo(x, y - 42); ctx.lineTo(x, y + 8); ctx.stroke();
    }
  }
  for (let i = 0; i < 340; i++) {
    ctx.fillStyle = `rgba(255,240,200,${0.04 + seeded(i) * 0.07})`;
    ctx.fillRect(seeded(i + 900) * 1280, 60 + seeded(i + 400) * 470, 2.4, 2.4);
  }
  // Floorboards in perspective, warm enough to bounce the lamp light.
  const floor = ctx.createLinearGradient(0, 520, 0, 640);
  floor.addColorStop(0, '#6e4e2c'); floor.addColorStop(1, '#3d2817');
  ctx.fillStyle = floor;
  ctx.beginPath(); ctx.moveTo(0, 540); ctx.lineTo(1280, 540); ctx.lineTo(1280, 640); ctx.lineTo(0, 640); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(12,7,3,.65)'; ctx.lineWidth = 2;
  for (let i = 0; i <= 12; i++) {
    ctx.beginPath(); ctx.moveTo(i * 112 - 40, 640); ctx.lineTo(640 + (i - 6) * 92, 540); ctx.stroke();
  }
  for (const y of [562, 590, 618]) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(1280, y); ctx.stroke(); }
  // Wood grain streaks and a pool of lamplight on the boards.
  ctx.strokeStyle = 'rgba(255,205,140,.14)'; ctx.lineWidth = 2;
  for (let i = 0; i < 26; i++) {
    const gy = 548 + seeded(i + 55) * 86, gx = seeded(i + 91) * 1150;
    ctx.beginPath(); ctx.moveTo(gx, gy); ctx.lineTo(gx + 60 + seeded(i + 3) * 90, gy + 2); ctx.stroke();
  }
  const pool = ctx.createRadialGradient(330, 600, 20, 330, 600, 330);
  pool.addColorStop(0, 'rgba(255,190,100,.26)'); pool.addColorStop(1, 'rgba(255,190,100,0)');
  ctx.fillStyle = pool; ctx.fillRect(0, 520, 760, 120);
  ctx.fillStyle = 'rgba(232,182,76,.75)'; ctx.fillRect(0, 538, 1280, 3);
}

function drawWindow(ctx, t) {
  const x = 590, y = 108, w = 220, h = 282;
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(x, y + h); ctx.lineTo(x, y + 90); ctx.quadraticCurveTo(x + w / 2, y - 42, x + w, y + 90);
  ctx.lineTo(x + w, y + h); ctx.closePath(); ctx.clip();
  const sky = ctx.createLinearGradient(0, y, 0, y + h);
  sky.addColorStop(0, '#17405e'); sky.addColorStop(0.62, '#1d5674'); sky.addColorStop(1, '#14708a');
  ctx.fillStyle = sky; ctx.fillRect(x, y - 20, w, h + 30);
  // Moon behind torn cloud, with a halo that lifts the whole window.
  const halo = ctx.createRadialGradient(x + 158, y + 58, 8, x + 158, y + 58, 96);
  halo.addColorStop(0, 'rgba(244,234,208,.55)'); halo.addColorStop(1, 'rgba(244,234,208,0)');
  ctx.fillStyle = halo; ctx.fillRect(x + 50, y - 40, 220, 200);
  ctx.fillStyle = '#fff6da'; ctx.beginPath(); ctx.arc(x + 158, y + 58, 27, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(10,36,56,.75)';
  ctx.beginPath(); ctx.ellipse(x + 140 + Math.sin(t * 0.14) * 12, y + 52, 62, 17, 0, 0, Math.PI * 2); ctx.fill();
  // The dead lamp's rival: a distant buoy blinking.
  const blink = (t % 2.4) < 0.35;
  ctx.fillStyle = blink ? '#ffd166' : '#5c4a22';
  ctx.beginPath(); ctx.arc(x + 52, y + 196, blink ? 7 : 4.5, 0, Math.PI * 2); ctx.fill();
  if (blink) { ctx.fillStyle = 'rgba(255,209,102,.22)'; ctx.beginPath(); ctx.arc(x + 52, y + 196, 20, 0, Math.PI * 2); ctx.fill(); }
  // Waves with white teeth: a dark swell under a bright foam crest.
  for (let r = 0; r < 5; r++) {
    const waveY = px => y + 198 + r * 19 + Math.sin(px * 0.055 + t * (1.6 + r * 0.35) + r * 2) * 6;
    ctx.strokeStyle = 'rgba(10,60,86,.85)'; ctx.lineWidth = 6 - r * 0.5; ctx.beginPath();
    for (let px = 0; px <= w; px += 6) px === 0 ? ctx.moveTo(x + px, waveY(px) + 4) : ctx.lineTo(x + px, waveY(px) + 4);
    ctx.stroke();
    ctx.strokeStyle = r % 2 ? 'rgba(220,245,255,.95)' : 'rgba(120,205,235,.95)';
    ctx.lineWidth = 3.4 - r * 0.3; ctx.beginPath();
    for (let px = 0; px <= w; px += 6) px === 0 ? ctx.moveTo(x + px, waveY(px)) : ctx.lineTo(x + px, waveY(px));
    ctx.stroke();
  }
  // Rain slanting across the glass, denser and brighter.
  ctx.strokeStyle = 'rgba(205,238,252,.6)'; ctx.lineWidth = 1.7;
  for (let i = 0; i < 72; i++) {
    const rx = x + ((seeded(i + 77) * (w + 90) + t * 260) % (w + 90)) - 45;
    const ry = y + ((seeded(i + 31) * h + t * 430) % h);
    ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - 7, ry + 17); ctx.stroke();
  }
  // Glass sheen: one diagonal breath of light across the pane.
  const sheen = ctx.createLinearGradient(x, y, x + w, y + h);
  sheen.addColorStop(0, 'rgba(255,255,255,.14)'); sheen.addColorStop(0.45, 'rgba(255,255,255,0)');
  sheen.addColorStop(1, 'rgba(255,255,255,.07)');
  ctx.fillStyle = sheen; ctx.fillRect(x, y - 20, w, h + 30);
  ctx.restore();
  ctx.strokeStyle = '#0a1c28'; ctx.lineWidth = 12;
  ctx.beginPath();
  ctx.moveTo(x, y + h); ctx.lineTo(x, y + 90); ctx.quadraticCurveTo(x + w / 2, y - 42, x + w, y + 90);
  ctx.lineTo(x + w, y + h); ctx.stroke();
  ctx.strokeStyle = '#c9973f'; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.moveTo(x + w / 2, y + 26); ctx.lineTo(x + w / 2, y + h); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 4, y + 168); ctx.lineTo(x + w - 4, y + 168); ctx.stroke();
}

function drawPaintingAndClock(ctx, t, s) {
  // Painting: the clue hidden in plain sight — WAVE, STAR, MOON.
  const pGlow = ctx.createRadialGradient(336, 179, 30, 336, 179, 190);
  pGlow.addColorStop(0, 'rgba(255,209,102,.34)'); pGlow.addColorStop(1, 'rgba(255,209,102,0)');
  ctx.fillStyle = pGlow; ctx.fillRect(140, 0, 400, 360);
  ctx.fillStyle = 'rgba(4,16,24,.45)'; rr(ctx, 246, 112, 196, 150, 6); ctx.fill(); // drop shadow
  ctx.fillStyle = '#8a5f24'; rr(ctx, 238, 104, 196, 150, 6); ctx.fill();
  ctx.fillStyle = '#e8b64c'; rr(ctx, 246, 112, 180, 134, 4); ctx.fill();
  const sea = ctx.createLinearGradient(0, 118, 0, 240);
  sea.addColorStop(0, '#25607f'); sea.addColorStop(1, '#123a52');
  ctx.fillStyle = sea; ctx.fillRect(254, 120, 164, 118);
  ctx.strokeStyle = 'rgba(201,151,63,.65)'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(309, 120); ctx.lineTo(309, 238); ctx.moveTo(364, 120); ctx.lineTo(364, 238); ctx.stroke();
  drawSymbol(ctx, 'wave', 281, 174, 24, '#aee6fa');
  drawSymbol(ctx, 'star', 336, 170, 26, '#ffd166');
  drawSymbol(ctx, 'moon', 391, 172, 24, '#fff6da');
  ctx.fillStyle = '#fff3d6'; ctx.font = '700 13.5px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText('WAVE', 281, 228); ctx.fillText('STAR', 336, 228); ctx.fillText('MOON', 391, 228);
  plaque(ctx, 336, 260, 'PAINTING — READ IT');
  // Clock stopped at 7:24, second hand twitching. No label: the face is the clue.
  const cx = 504, cy = 156;
  ctx.fillStyle = 'rgba(4,16,24,.45)'; ctx.beginPath(); ctx.arc(cx + 5, cy + 6, 54, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#7a551f'; ctx.beginPath(); ctx.arc(cx, cy, 54, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#e8b64c'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(cx, cy, 52, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#fff6da'; ctx.beginPath(); ctx.arc(cx, cy, 46, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#3a2c14'; ctx.lineWidth = 2;
  for (let i = 0; i < 12; i++) {
    const a = i * Math.PI / 6;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * 38, cy + Math.sin(a) * 38);
    ctx.lineTo(cx + Math.cos(a) * 44, cy + Math.sin(a) * 44); ctx.stroke();
  }
  const hourA = ((7 + 24 / 60) / 12) * Math.PI * 2 - Math.PI / 2;
  const minA = (24 / 60) * Math.PI * 2 - Math.PI / 2;
  ctx.lineCap = 'round';
  ctx.strokeStyle = '#20303a'; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(hourA) * 25, cy + Math.sin(hourA) * 25); ctx.stroke();
  ctx.lineWidth = 4.5;
  ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(minA) * 38, cy + Math.sin(minA) * 38); ctx.stroke();
  ctx.strokeStyle = '#c0392b'; ctx.lineWidth = 2;
  const secA = -Math.PI / 2 + Math.sin(t * 7) * 0.05;
  ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(secA) * 40, cy + Math.sin(secA) * 40); ctx.stroke();
  ctx.fillStyle = '#c9973f'; ctx.beginPath(); ctx.arc(cx, cy, 5, 0, Math.PI * 2); ctx.fill();
}

function drawLockerDeskGlobe(ctx, t, s) {
  const f = s.flags;
  // Locker with symbol dial padlock.
  ctx.fillStyle = 'rgba(4,16,24,.4)'; ctx.beginPath(); ctx.ellipse(140, 542, 92, 13, 0, 0, Math.PI * 2); ctx.fill();
  const lg = ctx.createLinearGradient(62, 0, 212, 0);
  lg.addColorStop(0, '#40707e'); lg.addColorStop(0.5, '#57909e'); lg.addColorStop(1, '#2f5763');
  ctx.fillStyle = lg; rr(ctx, 62, 205, 150, 330, 8); ctx.fill();
  ctx.strokeStyle = '#0d242e'; ctx.lineWidth = 3; rr(ctx, 62, 205, 150, 330, 8); ctx.stroke();
  ctx.strokeStyle = 'rgba(220,245,255,.5)'; ctx.lineWidth = 2.5; // rim light, lamp side
  ctx.beginPath(); ctx.moveTo(214, 214); ctx.lineTo(214, 526); ctx.stroke();
  ctx.strokeStyle = 'rgba(10,30,40,.6)'; ctx.lineWidth = 2;
  for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(84, 238 + i * 16); ctx.lineTo(190, 238 + i * 16); ctx.stroke(); }
  if (f.lockerOpen) {
    ctx.fillStyle = '#0a1e28'; rr(ctx, 78, 318, 118, 196, 6); ctx.fill();
    ctx.strokeStyle = '#3d7180'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(84, 392); ctx.lineTo(190, 392); ctx.moveTo(84, 452); ctx.lineTo(190, 452); ctx.stroke();
    ctx.fillStyle = '#5a4632'; // keeper's coat still hanging inside
    ctx.beginPath(); ctx.moveTo(112, 404); ctx.lineTo(138, 396); ctx.lineTo(164, 404); ctx.lineTo(158, 446); ctx.lineTo(118, 446); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#b8f4c4'; ctx.font = '700 17px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText('✓ OPEN', 137, 356);
    ctx.strokeStyle = '#b9c4cc'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(196, 330); ctx.lineTo(232, 368); ctx.stroke(); // swung door edge
  } else {
    ctx.fillStyle = '#152e3a'; rr(ctx, 92, 330, 90, 104, 10); ctx.fill();
    ctx.strokeStyle = '#c9973f'; ctx.lineWidth = 2.5; rr(ctx, 92, 330, 90, 104, 10); ctx.stroke();
    ctx.strokeStyle = '#d7dee2'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.arc(137, 330, 24, Math.PI, 0); ctx.stroke();
    s.dials.forEach((sym, i) => drawSymbol(ctx, sym, 112 + i * 25, 384, 11.5, '#ffd166'));
  }
  // Desk with drawer, lamp, charts.
  ctx.fillStyle = 'rgba(4,16,24,.4)'; ctx.beginPath(); ctx.ellipse(354, 592, 150, 13, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#4a3018'; ctx.fillRect(238, 500, 18, 86); ctx.fillRect(446, 500, 18, 86);
  const dg = ctx.createLinearGradient(0, 428, 0, 520);
  dg.addColorStop(0, '#8a6136'); dg.addColorStop(1, '#5f4020');
  ctx.fillStyle = dg; rr(ctx, 228, 462, 252, 52, 5); ctx.fill();
  ctx.fillStyle = '#a3743f'; rr(ctx, 220, 446, 268, 20, 4); ctx.fill();
  ctx.fillStyle = 'rgba(255,220,160,.55)'; ctx.fillRect(220, 446, 268, 3);
  ctx.strokeStyle = '#241708'; ctx.lineWidth = 2.5; rr(ctx, 244, 470, 220, 36, 4); ctx.stroke();
  if (f.drawerOpen) {
    ctx.fillStyle = '#1d1207'; rr(ctx, 250, 476, 208, 24, 3); ctx.fill();
    ctx.fillStyle = '#efe3c2'; ctx.font = '700 12px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText('DRAWER OPEN', 354, 492);
  } else {
    ctx.fillStyle = '#e8b64c'; ctx.beginPath(); ctx.arc(354, 488, 7, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#241708'; ctx.fillRect(352, 488, 4, 9);
  }
  // Oil lamp, flickering — the room's warm heart, now with a wide halo.
  const flick = 0.85 + Math.sin(t * 11) * 0.06 + Math.sin(t * 23 + 1) * 0.05;
  const halo2 = ctx.createRadialGradient(282, 404, 10, 282, 404, 330 * flick);
  halo2.addColorStop(0, 'rgba(255,180,80,.34)'); halo2.addColorStop(1, 'rgba(255,180,80,0)');
  ctx.fillStyle = halo2; ctx.fillRect(-40, 70, 680, 580);
  const glow = ctx.createRadialGradient(282, 404, 6, 282, 404, 190 * flick);
  glow.addColorStop(0, 'rgba(255,214,130,.65)'); glow.addColorStop(1, 'rgba(255,196,92,0)');
  ctx.fillStyle = glow; ctx.fillRect(70, 200, 430, 420);
  ctx.fillStyle = '#8a6d1f'; ctx.fillRect(262, 430, 40, 16);
  ctx.fillStyle = '#ffb347';
  ctx.beginPath(); ctx.ellipse(282, 408, 11 * flick, 24 * flick, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffe9bd';
  ctx.beginPath(); ctx.ellipse(282, 414, 5.5, 13 * flick, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(240,220,170,.65)'; ctx.lineWidth = 2;
  rr(ctx, 264, 378, 36, 54, 14); ctx.stroke();
  // Charts on the desk.
  ctx.fillStyle = '#e9dcba'; ctx.save(); ctx.translate(352, 440); ctx.rotate(-0.05);
  ctx.fillRect(-52, -8, 104, 18);
  ctx.strokeStyle = '#7a6a44'; ctx.lineWidth = 1.4;
  ctx.beginPath(); ctx.moveTo(-46, 4); ctx.quadraticCurveTo(-10, -6, 20, 3); ctx.quadraticCurveTo(36, 8, 46, 0); ctx.stroke();
  ctx.restore();
  // Hollow globe on a stand.
  ctx.strokeStyle = '#8a6d1f'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(446, 446); ctx.lineTo(446, 404); ctx.stroke();
  ctx.beginPath(); ctx.arc(446, 398, 40, 0.25, Math.PI - 0.25); ctx.stroke();
  const gg = ctx.createRadialGradient(430, 380, 6, 446, 398, 46);
  gg.addColorStop(0, '#a8d8ea'); gg.addColorStop(0.55, '#4d92b0'); gg.addColorStop(1, '#24586e');
  ctx.fillStyle = gg; ctx.beginPath(); ctx.arc(446, 398, 38, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#93c47d';
  ctx.beginPath(); ctx.ellipse(432, 386, 15, 10, 0.6, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(462, 412, 12, 8, -0.4, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,.75)'; // specular kiss from the lamp
  ctx.beginPath(); ctx.ellipse(428, 376, 9, 5.5, -0.6, 0, Math.PI * 2); ctx.fill();
  if (f.globeOpen) {
    ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.moveTo(408, 398); ctx.lineTo(484, 398); ctx.stroke();
  }
}

function drawValveFuseTelescope(ctx, t, s) {
  const f = s.flags;
  // Fuse box.
  if (f.powerOn) {
    const pg = ctx.createRadialGradient(884, 214, 10, 884, 214, 130);
    pg.addColorStop(0, 'rgba(255,209,102,.4)'); pg.addColorStop(1, 'rgba(255,209,102,0)');
    ctx.fillStyle = pg; ctx.fillRect(750, 80, 270, 270);
  }
  ctx.fillStyle = '#425c68'; rr(ctx, 842, 150, 84, 128, 7); ctx.fill();
  ctx.strokeStyle = '#101e26'; ctx.lineWidth = 3; rr(ctx, 842, 150, 84, 128, 7); ctx.stroke();
  ctx.strokeStyle = 'rgba(220,245,255,.45)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(846, 154); ctx.lineTo(846, 274); ctx.stroke();
  if (f.panelOpen) {
    ctx.fillStyle = '#0c1a22'; rr(ctx, 854, 164, 60, 88, 5); ctx.fill();
    ctx.fillStyle = f.powerOn ? '#ffd166' : '#4a3a20'; rr(ctx, 866, 196, 36, 16, 4); ctx.fill();
    if (f.powerOn) {
      ctx.fillStyle = 'rgba(255,209,102,.4)'; ctx.beginPath(); ctx.arc(884, 204, 34, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#b8f4c4'; ctx.font = '700 13.5px Georgia, serif'; ctx.textAlign = 'center';
      ctx.fillText('⚡ POWER', 884, 242);
    } else {
      ctx.fillStyle = '#ffb3ab'; ctx.font = '700 14px Georgia, serif'; ctx.textAlign = 'center';
      ctx.fillText('NO FUSE', 884, 242);
    }
  } else {
    ctx.fillStyle = '#ffd166'; ctx.font = '700 34px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText('⚡', 884, 228);
    ctx.fillStyle = '#d7dee2';
    for (const [sx, sy] of [[854, 162], [914, 162], [854, 266], [914, 266]]) {
      ctx.beginPath(); ctx.arc(sx, sy, 4.5, 0, Math.PI * 2); ctx.fill();
    }
  }
  // Pipe and valve wheel.
  ctx.fillStyle = '#527684'; ctx.fillRect(500, 520, 128, 26);
  ctx.fillStyle = '#7fa5b2'; ctx.fillRect(500, 520, 128, 7);
  ctx.fillStyle = '#6b8f9c'; ctx.fillRect(552, 470, 24, 56);
  const va = f.valveTurns * (Math.PI / 2) + (f.valveOiled ? Math.sin(t * 2) * 0.01 : 0);
  ctx.save(); ctx.translate(564, 490); ctx.rotate(va);
  ctx.strokeStyle = f.valveOiled ? '#e0473a' : '#9a5f4a'; ctx.lineWidth = 10;
  ctx.beginPath(); ctx.arc(0, 0, 42, 0, Math.PI * 2); ctx.stroke();
  ctx.lineWidth = 7;
  for (let i = 0; i < 3; i++) {
    const a = i * Math.PI * 2 / 3;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * 42, Math.sin(a) * 42); ctx.stroke();
  }
  ctx.restore();
  ctx.fillStyle = '#d7dee2'; ctx.beginPath(); ctx.arc(564, 490, 9, 0, Math.PI * 2); ctx.fill();
  if (f.drained) { // steam sigh
    ctx.fillStyle = 'rgba(220,240,248,.35)';
    for (let i = 0; i < 5; i++) {
      const ph = (t * 0.5 + i * 0.2) % 1;
      ctx.beginPath(); ctx.arc(620 + ph * 26, 520 - ph * 44, 6 + ph * 13, 0, Math.PI * 2); ctx.fill();
    }
  }
  if (f.valveOiled) pips(ctx, 564, 428, f.valveTurns);
  // Telescope on tripod.
  ctx.strokeStyle = '#5a3d17'; ctx.lineWidth = 6; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(712, 500); ctx.lineTo(676, 580); ctx.moveTo(712, 500); ctx.lineTo(750, 580); ctx.moveTo(712, 500); ctx.lineTo(712, 582); ctx.stroke();
  ctx.save(); ctx.translate(712, 486); ctx.rotate(-0.62);
  const tg = ctx.createLinearGradient(0, -15, 0, 15);
  tg.addColorStop(0, '#f0c35e'); tg.addColorStop(0.45, '#c9973f'); tg.addColorStop(1, '#7a5a14');
  ctx.fillStyle = tg; rr(ctx, -78, -14, 142, 28, 9); ctx.fill();
  ctx.fillStyle = 'rgba(255,246,218,.8)'; ctx.fillRect(-74, -12, 134, 4); // brass highlight
  ctx.fillStyle = '#20303a'; rr(ctx, 52, -17, 20, 34, 5); ctx.fill();
  ctx.fillStyle = '#c8f0ff'; ctx.beginPath(); ctx.ellipse(72, 0, 5, 13, 0, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function drawFloorProps(ctx, t, s) {
  const f = s.flags;
  // Rug, lifted corner once searched.
  ctx.save(); ctx.translate(640, 594);
  const rugG = ctx.createLinearGradient(0, -34, 0, 40);
  rugG.addColorStop(0, '#93303f'); rugG.addColorStop(1, '#6e2430');
  ctx.fillStyle = rugG;
  ctx.beginPath(); ctx.moveTo(-170, -34); ctx.lineTo(170, -34); ctx.lineTo(196, 40); ctx.lineTo(-196, 40); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#e8b64c'; ctx.lineWidth = 3.5;
  ctx.beginPath(); ctx.moveTo(-152, -24); ctx.lineTo(152, -24); ctx.lineTo(172, 30); ctx.lineTo(-172, 30); ctx.closePath(); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,233,189,.55)'; ctx.lineWidth = 2;
  for (let i = -3; i <= 3; i++) { // woven diamonds
    ctx.beginPath();
    ctx.moveTo(i * 44, -16); ctx.lineTo(i * 44 + 16, 3); ctx.lineTo(i * 44, 22); ctx.lineTo(i * 44 - 16, 3);
    ctx.closePath(); ctx.stroke();
  }
  if (f.rugLifted) {
    ctx.fillStyle = '#8c3242';
    ctx.beginPath(); ctx.moveTo(-196, 40); ctx.lineTo(-120, 40); ctx.lineTo(-168, -6); ctx.closePath(); ctx.fill();
  } else {
    const glint = 0.55 + Math.sin(t * 3.2) * 0.45;
    ctx.fillStyle = `rgba(255,209,102,${glint})`;
    ctx.beginPath(); ctx.arc(-138, 22, 4.5, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
  // Flooded grate.
  ctx.fillStyle = '#1d333f'; rr(ctx, 822, 556, 118, 68, 8); ctx.fill();
  ctx.strokeStyle = '#7fa5b2'; ctx.lineWidth = 3.5; rr(ctx, 822, 556, 118, 68, 8); ctx.stroke();
  if (!f.drained) {
    const wg = ctx.createLinearGradient(0, 564, 0, 616);
    wg.addColorStop(0, 'rgba(64,160,195,.95)'); wg.addColorStop(1, 'rgba(24,90,125,.95)');
    ctx.fillStyle = wg; rr(ctx, 830, 564, 102, 52, 6); ctx.fill();
    ctx.strokeStyle = 'rgba(225,248,255,.95)'; ctx.lineWidth = 2.4;
    for (let r = 0; r < 3; r++) {
      ctx.beginPath();
      for (let x = 0; x <= 96; x += 6) ctx.lineTo(834 + x, 578 + r * 15 + Math.sin(x * 0.12 + t * 3 + r) * 2.5);
      ctx.stroke();
    }
  } else {
    ctx.strokeStyle = '#3d5a66'; ctx.lineWidth = 5;
    for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.moveTo(838 + i * 22, 562); ctx.lineTo(838 + i * 22, 618); ctx.stroke(); }
    if (!s.inventory.includes('crankHandle') && !f.crankFitted) {
      ctx.strokeStyle = '#e09a5a'; ctx.lineWidth = 6; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(862, 600); ctx.lineTo(896, 600); ctx.lineTo(896, 578); ctx.stroke();
      ctx.fillStyle = '#ffd166'; ctx.beginPath(); ctx.arc(896, 574, 5, 0, Math.PI * 2); ctx.fill();
    }
  }
}

function lockPlate(ctx, x, y, label, open, t) {
  if (open) { // lit from inside: the one green the eye lands on first
    const og = ctx.createRadialGradient(x + 74, y + 22, 8, x + 74, y + 22, 110);
    og.addColorStop(0, 'rgba(111,224,138,.4)'); og.addColorStop(1, 'rgba(111,224,138,0)');
    ctx.fillStyle = og; ctx.fillRect(x - 40, y - 50, 228, 144);
  }
  ctx.fillStyle = open ? '#256b3a' : '#5c262e'; rr(ctx, x, y, 148, 44, 9); ctx.fill();
  ctx.strokeStyle = open ? '#8ff0a4' : '#ff8a75'; ctx.lineWidth = 3; rr(ctx, x, y, 148, 44, 9); ctx.stroke();
  ctx.fillStyle = open ? '#dcffe2' : '#ffe3dd'; ctx.font = '700 15.5px Georgia, serif'; ctx.textAlign = 'left';
  ctx.fillText(label, x + 11, y + 29);
  ctx.font = '700 15px Georgia, serif'; ctx.textAlign = 'right';
  ctx.fillText(open ? '✓ OPEN' : '🔒', x + 138, y + 30);
}

function drawDoor(ctx, t, s) {
  const f = s.flags, open = locksOpen(s);
  // Keypad on the wall beside the door — lit like a small altar when powered.
  if (f.powerOn) {
    const kg = ctx.createRadialGradient(965, 361, 12, 965, 361, 150);
    kg.addColorStop(0, 'rgba(111,224,138,.42)'); kg.addColorStop(1, 'rgba(111,224,138,0)');
    ctx.fillStyle = kg; ctx.fillRect(810, 206, 310, 310);
  }
  ctx.fillStyle = '#16262f'; rr(ctx, 936, 286, 58, 150, 9); ctx.fill();
  ctx.strokeStyle = f.powerOn ? '#8ff0a4' : '#527684'; ctx.lineWidth = 3.5; rr(ctx, 936, 286, 58, 150, 9); ctx.stroke();
  ctx.fillStyle = f.powerOn ? '#0d2b18' : '#0a141a'; rr(ctx, 944, 296, 42, 30, 4); ctx.fill();
  if (f.powerOn) { ctx.strokeStyle = 'rgba(143,240,164,.8)'; ctx.lineWidth = 1.6; rr(ctx, 944, 296, 42, 30, 4); ctx.stroke(); }
  ctx.fillStyle = f.powerOn ? '#b8ffc6' : '#527684'; ctx.font = '700 17px monospace'; ctx.textAlign = 'center';
  ctx.fillText(s.locks.code ? 'OPEN' : (f.powerOn ? '----' : '····'), 965, 318);
  for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) {
    ctx.fillStyle = f.powerOn ? '#35657c' : '#243b47';
    rr(ctx, 945 + c * 15, 334 + r * 23, 12, 17, 3); ctx.fill();
    ctx.fillStyle = f.powerOn ? 'rgba(255,255,255,.35)' : 'rgba(255,255,255,.12)';
    ctx.fillRect(946 + c * 15, 335 + r * 23, 10, 3);
    ctx.fillStyle = f.powerOn ? '#ffffff' : '#6b8f9c'; ctx.font = '700 10.5px monospace';
    ctx.fillText(['1','2','3','4','5','6','7','8','9','C','0','⌫'][r * 3 + c], 951 + c * 15, 347 + r * 23);
  }
  plaque(ctx, 955, 444, 'KEYPAD');
  // The hero storm door: a cool halo and a gold rim pull the eye here first.
  const dx = 1004, dy = 118, dw = 196, dh = 492;
  const dg2 = ctx.createRadialGradient(dx + dw / 2, dy + dh / 2, 60, dx + dw / 2, dy + dh / 2, 380);
  dg2.addColorStop(0, 'rgba(150,220,245,.30)'); dg2.addColorStop(1, 'rgba(150,220,245,0)');
  ctx.fillStyle = dg2; ctx.fillRect(dx - 190, dy - 70, dw + 300, dh + 140);
  ctx.fillStyle = 'rgba(4,16,24,.45)'; ctx.beginPath(); ctx.ellipse(dx + dw / 2, dy + dh + 8, 118, 14, 0, 0, Math.PI * 2); ctx.fill();
  if (s.won) { // dawn beyond
    const dawn = ctx.createLinearGradient(dx, dy, dx, dy + dh);
    dawn.addColorStop(0, '#ffe9bd'); dawn.addColorStop(0.55, '#ffb37a'); dawn.addColorStop(1, '#5e93a8');
    ctx.fillStyle = dawn; rr(ctx, dx, dy, dw, dh, 14); ctx.fill();
    ctx.fillStyle = '#fff6da'; ctx.beginPath(); ctx.arc(dx + dw / 2, dy + 190, 44, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineWidth = 3;
    for (let r = 0; r < 4; r++) {
      ctx.beginPath();
      for (let x = 0; x <= dw - 24; x += 8) ctx.lineTo(dx + 12 + x, dy + 330 + r * 34 + Math.sin(x * 0.09 + t * 2 + r) * 4);
      ctx.stroke();
    }
    ctx.fillStyle = 'rgba(20,40,54,.9)';
    ctx.beginPath(); ctx.moveTo(dx + dw, dy); ctx.lineTo(dx + dw + 34, dy + 30); ctx.lineTo(dx + dw + 34, dy + dh); ctx.lineTo(dx + dw, dy + dh); ctx.closePath(); ctx.fill();
  } else {
    const dg = ctx.createLinearGradient(dx, 0, dx + dw, 0);
    dg.addColorStop(0, '#4a7582'); dg.addColorStop(0.42, '#6b99a6'); dg.addColorStop(0.62, '#527684'); dg.addColorStop(1, '#33555f');
    ctx.fillStyle = dg; rr(ctx, dx, dy, dw, dh, 14); ctx.fill();
    // Brushed-steel streaks running down the plate.
    ctx.strokeStyle = 'rgba(255,255,255,.07)'; ctx.lineWidth = 3;
    for (let i = 0; i < 16; i++) {
      const sx = dx + 14 + seeded(i + 41) * (dw - 28);
      ctx.beginPath(); ctx.moveTo(sx, dy + 18); ctx.lineTo(sx, dy + dh - 18); ctx.stroke();
    }
    ctx.strokeStyle = '#0d242e'; ctx.lineWidth = 5; rr(ctx, dx, dy, dw, dh, 14); ctx.stroke();
    ctx.strokeStyle = '#e8b64c'; ctx.lineWidth = 3; // gold rim-light on the lamp side
    ctx.beginPath(); ctx.moveTo(dx + 2, dy + 16); ctx.lineTo(dx + 2, dy + dh - 16); ctx.stroke();
    ctx.strokeStyle = 'rgba(200,240,255,.75)'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(dx + dw - 2, dy + 16); ctx.lineTo(dx + dw - 2, dy + dh - 16); ctx.stroke();
    ctx.strokeStyle = 'rgba(13,36,46,.65)'; ctx.lineWidth = 3;
    rr(ctx, dx + 16, dy + 16, dw - 32, dh - 32, 10); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,.22)'; ctx.lineWidth = 1.6;
    rr(ctx, dx + 19, dy + 19, dw - 38, dh - 38, 9); ctx.stroke();
    for (let i = 0; i < 7; i++) for (const rx of [dx + 24, dx + dw - 24]) {
      ctx.fillStyle = '#16262f';
      ctx.beginPath(); ctx.arc(rx, dy + 34 + i * 70, 5.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.65)';
      ctx.beginPath(); ctx.arc(rx - 1.6, dy + 32.4 + i * 70, 1.8, 0, Math.PI * 2); ctx.fill();
    }
    // Porthole with storm light.
    const port = ctx.createRadialGradient(dx + dw / 2 - 12, dy + 70, 6, dx + dw / 2, dy + 84, 42);
    port.addColorStop(0, '#2b6a8c'); port.addColorStop(1, '#0a2438');
    ctx.fillStyle = port; ctx.beginPath(); ctx.arc(dx + dw / 2, dy + 84, 40, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#e8b64c'; ctx.lineWidth = 7; ctx.beginPath(); ctx.arc(dx + dw / 2, dy + 84, 40, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = 'rgba(190,225,240,.65)'; ctx.lineWidth = 2;
    for (let i = 0; i < 8; i++) {
      const rx = dx + dw / 2 - 32 + ((seeded(i + 5) * 70 + t * 130) % 70);
      const ry = dy + 52 + ((seeded(i + 9) * 64 + t * 210) % 64);
      ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - 4, ry + 11); ctx.stroke();
    }
    // Wheel handle.
    ctx.save(); ctx.translate(dx + dw / 2, dy + 392); ctx.rotate(open * 0.5);
    ctx.strokeStyle = '#eef6fa'; ctx.lineWidth = 9;
    ctx.beginPath(); ctx.arc(0, 0, 34, 0, Math.PI * 2); ctx.stroke();
    ctx.lineWidth = 6;
    for (let i = 0; i < 4; i++) {
      const a = i * Math.PI / 2;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * 34, Math.sin(a) * 34); ctx.stroke();
    }
    ctx.restore();
  }
  lockPlate(ctx, dx + 24, dy + 140, '1 · KEY', s.locks.key, t);
  lockPlate(ctx, dx + 24, dy + 192, '2 · CODE', s.locks.code, t);
  lockPlate(ctx, dx + 24, dy + 244, '3 · CRANK', s.locks.crank, t);
  plaque(ctx, dx + dw / 2, dy - 34, `STORM DOOR — ${open}/3 LOCKS OPEN`);
  // Crank socket on the right wall.
  ctx.fillStyle = '#16262f'; ctx.beginPath(); ctx.arc(1238, 482, 30, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#c9973f'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(1238, 482, 30, 0, Math.PI * 2); ctx.stroke();
  if (f.crankFitted) {
    const a = -0.6 + f.crankTurns * 1.05;
    ctx.strokeStyle = '#e09a5a'; ctx.lineWidth = 9; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(1238, 482); ctx.lineTo(1238 + Math.cos(a) * 44, 482 + Math.sin(a) * 44); ctx.stroke();
    ctx.fillStyle = '#6b4a28';
    ctx.beginPath(); ctx.arc(1238 + Math.cos(a) * 50, 482 + Math.sin(a) * 50, 11, 0, Math.PI * 2); ctx.fill();
  } else {
    ctx.fillStyle = '#0a141a'; ctx.fillRect(1228, 472, 20, 20);
  }
  if (f.crankFitted) pips(ctx, 1238, 532, f.crankTurns);
}

export function drawRoom(ctx, s, t, hoverId) {
  ctx.save();
  if (s.shake > 0) ctx.translate((Math.random() - 0.5) * s.shake, (Math.random() - 0.5) * s.shake * 0.6);
  drawWallAndFloor(ctx, t);
  drawWindow(ctx, t);
  drawPaintingAndClock(ctx, t, s);
  drawLockerDeskGlobe(ctx, t, s);
  drawValveFuseTelescope(ctx, t, s);
  drawFloorProps(ctx, t, s);
  drawDoor(ctx, t, s);
  // Rising floodwater across the floorboards.
  const wl = waterLevel(s);
  const wy = 640 - wl * 74;
  ctx.fillStyle = 'rgba(38,125,165,.36)';
  ctx.beginPath(); ctx.moveTo(0, 640); ctx.lineTo(0, wy);
  for (let x = 0; x <= 1280; x += 16) ctx.lineTo(x, wy + Math.sin(x * 0.03 + t * 2.6) * 3.5);
  ctx.lineTo(1280, 640); ctx.closePath(); ctx.fill();
  // Reflections shimmering on the flood: lamp gold, window blue, keypad green.
  ctx.lineCap = 'round';
  for (const [rx, rw, col] of [[282, 90, '255,190,100'], [700, 130, '150,220,245'], [965, 44, '111,224,138'], [1102, 110, '200,240,255']]) {
    for (let i = 0; i < 7; i++) {
      const ry = wy + 8 + i * ((638 - wy) / 7);
      if (ry > 636) break;
      const wob = Math.sin(t * 3 + i * 1.7 + rx) * 9;
      ctx.strokeStyle = `rgba(${col},${0.34 - i * 0.035})`; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(rx - rw / 2 + wob, ry); ctx.lineTo(rx + rw / 2 + wob, ry); ctx.stroke();
    }
  }
  ctx.strokeStyle = 'rgba(200,240,255,.8)'; ctx.lineWidth = 2.4;
  ctx.beginPath();
  for (let x = 0; x <= 1280; x += 16) ctx.lineTo(x, wy + Math.sin(x * 0.03 + t * 2.6) * 3.5);
  ctx.stroke();
  // Hover: the room shows what can be touched.
  const hov = HOTSPOTS.find(h => h.id === hoverId);
  if (hov && !s.modal && !s.won) {
    ctx.strokeStyle = 'rgba(255,209,102,.95)'; ctx.lineWidth = 3; ctx.setLineDash([9, 6]);
    rr(ctx, hov.x - 3, hov.y - 3, hov.w + 6, hov.h + 6, 12); ctx.stroke(); ctx.setLineDash([]);
  }
  // Unease vignette, kept light enough that the room survives thumbnail size.
  const vg = ctx.createRadialGradient(640, 350, 380, 640, 360, 860);
  vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(2,10,16,.34)');
  ctx.fillStyle = vg; ctx.fillRect(0, 56, 1280, 584);
  ctx.restore();
}
