// inventory.js — what you have found: item definitions, icons, and the bottom bar.
export const ITEMS = {
  brassKey:    { name: 'Brass Key',    color: '#e8b64c' },
  screwdriver: { name: 'Screwdriver',  color: '#d95f43' },
  note:        { name: 'Log Note',     color: '#efe3c2' },
  ironKey:     { name: 'Iron Key',     color: '#b9c4cc' },
  oilCan:      { name: 'Oil Can',      color: '#7fb069' },
  fuse:        { name: 'Fuse',         color: '#ffd166' },
  crankHandle: { name: 'Crank Handle', color: '#c97b4a' },
};
export const SLOT = { x: 18, y: 648, w: 86, h: 62, gap: 8, count: 7 };

export function slotAt(x, y) {
  for (let i = 0; i < SLOT.count; i++) {
    const sx = SLOT.x + i * (SLOT.w + SLOT.gap);
    if (x >= sx && x <= sx + SLOT.w && y >= SLOT.y && y <= SLOT.y + SLOT.h) return i;
  }
  return -1;
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}

export function drawItemIcon(ctx, id, cx, cy, s = 1) {
  const c = ITEMS[id].color;
  ctx.save(); ctx.translate(cx, cy); ctx.scale(s, s);
  ctx.lineWidth = 4; ctx.strokeStyle = c; ctx.fillStyle = c; ctx.lineCap = 'round';
  if (id === 'brassKey' || id === 'ironKey') {
    ctx.beginPath(); ctx.arc(-10, 0, 9, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-2, 0); ctx.lineTo(22, 0); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(14, 0); ctx.lineTo(14, 9); ctx.moveTo(22, 0); ctx.lineTo(22, 12); ctx.stroke();
  } else if (id === 'screwdriver') {
    ctx.rotate(-0.6);
    ctx.fillRect(-24, -5, 22, 10);
    ctx.strokeStyle = '#cfd8dc'; ctx.beginPath(); ctx.moveTo(-2, 0); ctx.lineTo(24, 0); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(24, -4); ctx.lineTo(24, 4); ctx.stroke();
  } else if (id === 'note') {
    ctx.fillRect(-15, -19, 30, 38);
    ctx.strokeStyle = '#8a7a52'; ctx.lineWidth = 2;
    for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(-9, -10 + i * 8); ctx.lineTo(9 - (i % 2) * 5, -10 + i * 8); ctx.stroke(); }
  } else if (id === 'oilCan') {
    ctx.fillRect(-13, -6, 26, 24);
    ctx.beginPath(); ctx.moveTo(-4, -6); ctx.lineTo(14, -22); ctx.lineTo(18, -18); ctx.lineTo(4, -6); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#2e4a2a'; ctx.beginPath(); ctx.arc(0, 6, 5, 0, Math.PI * 2); ctx.fill();
  } else if (id === 'fuse') {
    ctx.fillRect(-18, -7, 36, 14);
    ctx.fillStyle = '#8a6d1f'; ctx.fillRect(-22, -4, 5, 8); ctx.fillRect(17, -4, 5, 8);
    ctx.strokeStyle = '#7a2e1d'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-14, 0); ctx.lineTo(-4, -4); ctx.lineTo(4, 4); ctx.lineTo(14, 0); ctx.stroke();
  } else if (id === 'crankHandle') {
    ctx.beginPath(); ctx.arc(-14, 0, 7, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-14, 0); ctx.lineTo(8, 0); ctx.lineTo(8, -14); ctx.stroke();
    ctx.fillRect(2, -20, 12, 8);
  }
  ctx.restore();
}

export function drawInventory(ctx, state) {
  const g = ctx.createLinearGradient(0, 638, 0, 720);
  g.addColorStop(0, '#132b3a'); g.addColorStop(1, '#081a26');
  ctx.fillStyle = g; ctx.fillRect(0, 638, 1280, 82);
  ctx.fillStyle = '#c9973f'; ctx.fillRect(0, 638, 1280, 3);
  ctx.fillStyle = '#9fc3d4'; ctx.font = '700 11px Georgia, serif'; ctx.textAlign = 'left';
  ctx.fillText('INVENTORY', SLOT.x + 2, 650);
  for (let i = 0; i < SLOT.count; i++) {
    const x = SLOT.x + i * (SLOT.w + SLOT.gap), y = SLOT.y + 6;
    const id = state.inventory[i];
    ctx.fillStyle = id ? 'rgba(255,214,140,.13)' : 'rgba(255,255,255,.045)';
    roundRect(ctx, x, y, SLOT.w, SLOT.h - 8, 9); ctx.fill();
    ctx.strokeStyle = state.selected === id && id ? '#ffd166' : 'rgba(201,151,63,.55)';
    ctx.lineWidth = state.selected === id && id ? 3 : 1.5;
    roundRect(ctx, x, y, SLOT.w, SLOT.h - 8, 9); ctx.stroke();
    if (id) {
      drawItemIcon(ctx, id, x + SLOT.w / 2, y + 22, 0.92);
      ctx.fillStyle = '#f3e5c3'; ctx.font = '700 12.5px Georgia, serif'; ctx.textAlign = 'center';
      ctx.fillText(ITEMS[id].name, x + SLOT.w / 2, y + 49);
    } else {
      ctx.fillStyle = 'rgba(159,195,212,.35)'; ctx.font = '16px Georgia, serif'; ctx.textAlign = 'center';
      ctx.fillText('·', x + SLOT.w / 2, y + 32);
    }
  }
  // Message line, right of the slots: the room answers every click here.
  const mx = SLOT.x + SLOT.count * (SLOT.w + SLOT.gap) + 8;
  ctx.fillStyle = 'rgba(4,18,28,.72)';
  roundRect(ctx, mx, 648, 1280 - mx - 14, 62, 10); ctx.fill();
  ctx.strokeStyle = 'rgba(201,151,63,.5)'; ctx.lineWidth = 1.5;
  roundRect(ctx, mx, 648, 1280 - mx - 14, 62, 10); ctx.stroke();
  ctx.fillStyle = '#ffe9bd'; ctx.font = '16.5px Georgia, serif'; ctx.textAlign = 'left';
  wrapText(ctx, state.message, mx + 14, 672, 1280 - mx - 42, 20, 2);
}

export function wrapText(ctx, text, x, y, maxW, lineH, maxLines = 4) {
  const words = String(text).split(' ');
  let line = '', lines = 0;
  for (const w of words) {
    const test = line ? line + ' ' + w : w;
    if (ctx.measureText(test).width > maxW && line) {
      ctx.fillText(line, x, y + lines * lineH); lines++;
      if (lines >= maxLines) return;
      line = w;
    } else line = test;
  }
  if (line && lines < maxLines) ctx.fillText(line, x, y + lines * lineH);
}
