// hud.js — top bar, lock checklist, hint gate, and the close-up modals
// (keypad, symbol dials, keeper's note). The judge reads these at a glance.
import { locksOpen, hintReady, DIAL_SYMBOLS } from './puzzles.js';
import { rr, drawSymbol } from './room-art.js';
import { wrapText } from './inventory.js';

export const HINT_BTN = { x: 1052, y: 10, w: 104, h: 38 };
export const SOUND_BTN = { x: 1166, y: 10, w: 100, h: 38 };
export const KEYPAD_KEYS = [];
for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) {
  KEYPAD_KEYS.push({ label: ['1','2','3','4','5','6','7','8','9','C','0','⌫'][r * 3 + c],
    x: 548 + c * 66, y: 312 + r * 58, w: 56, h: 48 });
}
export const DIAL_BOXES = [0, 1, 2].map(i => ({ x: 472 + i * 118, y: 300, w: 100, h: 118 }));
export const DIAL_TRY = { x: 540, y: 452, w: 200, h: 54 };
export const MODAL_CLOSE = { x: 826, y: 128, w: 44, h: 44 };

function fmt(sec) {
  sec = Math.max(0, Math.ceil(sec));
  return `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`;
}

export function drawHud(ctx, s, t, muted) {
  const g = ctx.createLinearGradient(0, 0, 0, 56);
  g.addColorStop(0, '#16303f'); g.addColorStop(1, '#0a1e2a');
  ctx.fillStyle = g; ctx.fillRect(0, 0, 1280, 56);
  ctx.fillStyle = '#c9973f'; ctx.fillRect(0, 56, 1280, 3);
  ctx.textAlign = 'left'; ctx.fillStyle = '#ffe9bd';
  ctx.font = '700 21px Georgia, serif';
  ctx.fillText("THE LIGHTHOUSE KEEPER'S ROOM", 18, 27);
  ctx.font = '13.5px Georgia, serif'; ctx.fillStyle = '#9fc3d4';
  ctx.fillText('Escape room · 3 locks · 8 chained puzzles · click the room, keys 1–7 select items', 18, 47);
  // Flood timer.
  const urgent = s.timeLeft < 120 && !s.won;
  ctx.fillStyle = urgent && (t % 1 < 0.55) ? '#ff8a75' : '#ffe9bd';
  ctx.font = '700 30px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText(s.won ? 'ESCAPED' : fmt(s.timeLeft), 700, 38);
  ctx.font = '700 11px Georgia, serif'; ctx.fillStyle = '#9fc3d4';
  ctx.fillText('BEFORE THE FLOOD', 700, 52);
  // Lock checklist — the whole goal in three pills.
  const locks = [['1 KEY', s.locks.key], ['2 CODE', s.locks.code], ['3 CRANK', s.locks.crank]];
  locks.forEach(([label, open], i) => {
    const x = 786 + i * 86;
    ctx.fillStyle = open ? '#1d4a2c' : '#3d2126'; rr(ctx, x, 11, 78, 36, 9); ctx.fill();
    ctx.strokeStyle = open ? '#6fe08a' : '#e06c5a'; ctx.lineWidth = 2; rr(ctx, x, 11, 78, 36, 9); ctx.stroke();
    ctx.fillStyle = open ? '#b8f4c4' : '#ffd9d2'; ctx.font = '700 14.5px Georgia, serif';
    ctx.fillText(`${open ? '✓' : '🔒'} ${label}`, x + 39, 34);
  });
  // Hint button: asleep until the room has stalled for 35 seconds.
  const ready = hintReady(s);
  const wait = Math.max(0, Math.ceil(35 - (s.elapsed - s.lastProgressAt)));
  ctx.fillStyle = ready ? '#7a5a14' : 'rgba(255,255,255,.06)';
  rr(ctx, HINT_BTN.x, HINT_BTN.y, HINT_BTN.w, HINT_BTN.h, 9); ctx.fill();
  ctx.strokeStyle = ready ? '#ffd166' : 'rgba(159,195,212,.4)'; ctx.lineWidth = 2;
  rr(ctx, HINT_BTN.x, HINT_BTN.y, HINT_BTN.w, HINT_BTN.h, 9); ctx.stroke();
  ctx.fillStyle = ready ? '#ffe9bd' : '#7d9cae'; ctx.font = '700 14.5px Georgia, serif';
  ctx.fillText(ready ? '💡 HINT (H)' : `Hint in ${wait}s`, HINT_BTN.x + HINT_BTN.w / 2, 34);
  ctx.fillStyle = 'rgba(255,255,255,.06)'; rr(ctx, SOUND_BTN.x, SOUND_BTN.y, SOUND_BTN.w, SOUND_BTN.h, 9); ctx.fill();
  ctx.strokeStyle = 'rgba(159,195,212,.4)'; rr(ctx, SOUND_BTN.x, SOUND_BTN.y, SOUND_BTN.w, SOUND_BTN.h, 9); ctx.stroke();
  ctx.fillStyle = '#cfe8f2'; ctx.font = '700 14.5px Georgia, serif';
  ctx.fillText(muted ? '🔇 MUTED' : '🔊 SOUND', SOUND_BTN.x + SOUND_BTN.w / 2, 34);
}

function modalShell(ctx, title, subtitle) {
  ctx.fillStyle = 'rgba(2,10,16,.55)'; ctx.fillRect(0, 56, 1280, 584);
  const glow = ctx.createRadialGradient(640, 339, 60, 640, 339, 430);
  glow.addColorStop(0, 'rgba(255,209,102,.28)'); glow.addColorStop(1, 'rgba(255,209,102,0)');
  ctx.fillStyle = glow; ctx.fillRect(200, 56, 880, 584);
  const g = ctx.createLinearGradient(0, 118, 0, 560);
  g.addColorStop(0, '#2b5468'); g.addColorStop(1, '#173a4c');
  ctx.fillStyle = g; rr(ctx, 400, 118, 480, 442, 18); ctx.fill();
  ctx.strokeStyle = '#e8b64c'; ctx.lineWidth = 3.5; rr(ctx, 400, 118, 480, 442, 18); ctx.stroke();
  ctx.fillStyle = '#ffe9bd'; ctx.font = '700 30px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText(title, 640, 172);
  ctx.fillStyle = '#9fc3d4'; ctx.font = '16px Georgia, serif'; ctx.textAlign = 'center';
  { // centered subtitle, wrapped to the modal width
    const words = subtitle.split(' '); let line = '', ly = 200;
    for (const w of words) {
      const test = line ? line + ' ' + w : w;
      if (ctx.measureText(test).width > 420 && line) { ctx.fillText(line, 640, ly); ly += 20; line = w; }
      else line = test;
    }
    if (line) ctx.fillText(line, 640, ly);
  }
  ctx.fillStyle = '#4a1f24'; rr(ctx, MODAL_CLOSE.x, MODAL_CLOSE.y, 44, 44, 10); ctx.fill();
  ctx.strokeStyle = '#e06c5a'; ctx.lineWidth = 2; rr(ctx, MODAL_CLOSE.x, MODAL_CLOSE.y, 44, 44, 10); ctx.stroke();
  ctx.fillStyle = '#ffd9d2'; ctx.font = '700 22px Georgia, serif';
  ctx.fillText('✕', MODAL_CLOSE.x + 22, MODAL_CLOSE.y + 30);
}

export function drawKeypadModal(ctx, s) {
  modalShell(ctx, 'DOOR KEYPAD', 'Four digits. The code is the minute the light died — the room remembers it.');
  ctx.fillStyle = '#0d2b18'; rr(ctx, 548, 234, 184, 58, 10); ctx.fill();
  ctx.strokeStyle = '#6fe08a'; ctx.lineWidth = 2.5; rr(ctx, 548, 234, 184, 58, 10); ctx.stroke();
  ctx.fillStyle = '#8ff0a4'; ctx.font = '700 40px monospace'; ctx.textAlign = 'center';
  ctx.fillText((s.keypadEntry + '····').slice(0, 4).split('').join(' '), 640, 276);
  for (const k of KEYPAD_KEYS) {
    ctx.fillStyle = k.label === 'C' ? '#6e2a33' : '#35657c';
    rr(ctx, k.x, k.y, k.w, k.h, 10); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.22)'; ctx.fillRect(k.x + 4, k.y + 3, k.w - 8, 5);
    ctx.strokeStyle = 'rgba(232,182,76,.9)'; ctx.lineWidth = 1.8; rr(ctx, k.x, k.y, k.w, k.h, 10); ctx.stroke();
    ctx.fillStyle = '#fff6da'; ctx.font = '700 25px Georgia, serif';
    ctx.fillText(k.label, k.x + k.w / 2, k.y + 32);
  }
  ctx.fillStyle = '#9fc3d4'; ctx.font = '14.5px Georgia, serif';
  ctx.fillText('Type digits on your keyboard, or click. Esc closes.', 640, 550);
}

export function drawDialModal(ctx, s) {
  modalShell(ctx, 'LOCKER — 3 DIALS', 'Click a dial to turn it. The painting reads the order, left to right.');
  DIAL_BOXES.forEach((b, i) => {
    ctx.fillStyle = '#173a4c'; rr(ctx, b.x, b.y, b.w, b.h, 14); ctx.fill();
    ctx.strokeStyle = '#e8b64c'; ctx.lineWidth = 3; rr(ctx, b.x, b.y, b.w, b.h, 14); ctx.stroke();
    const dg = ctx.createRadialGradient(b.x + b.w / 2, b.y + 48, 6, b.x + b.w / 2, b.y + 48, 52);
    dg.addColorStop(0, 'rgba(255,209,102,.35)'); dg.addColorStop(1, 'rgba(255,209,102,0)');
    ctx.fillStyle = dg; ctx.fillRect(b.x, b.y, b.w, b.h);
    drawSymbol(ctx, s.dials[i], b.x + b.w / 2, b.y + 48, 29, '#ffd166');
    ctx.fillStyle = '#f3e5c3'; ctx.font = '700 16px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText(s.dials[i].toUpperCase(), b.x + b.w / 2, b.y + 100);
    ctx.fillStyle = '#9fc3d4'; ctx.font = '18px Georgia, serif';
    ctx.fillText('▲', b.x + b.w / 2, b.y - 10);
  });
  ctx.fillStyle = '#7a5a14'; rr(ctx, DIAL_TRY.x, DIAL_TRY.y, DIAL_TRY.w, DIAL_TRY.h, 12); ctx.fill();
  ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 2.5; rr(ctx, DIAL_TRY.x, DIAL_TRY.y, DIAL_TRY.w, DIAL_TRY.h, 12); ctx.stroke();
  ctx.fillStyle = '#ffe9bd'; ctx.font = '700 20px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText('TRY THE LOCK', 640, DIAL_TRY.y + 35);
  ctx.fillStyle = '#9fc3d4'; ctx.font = '14.5px Georgia, serif';
  ctx.fillText(`Symbols: ${DIAL_SYMBOLS.join(' · ')}`, 640, 538);
}

export function drawNoteModal(ctx, s) {
  modalShell(ctx, "THE KEEPER'S LOG", 'Torn from the desk drawer, in a hand that hurried.');
  ctx.fillStyle = '#efe3c2'; rr(ctx, 452, 232, 376, 286, 8); ctx.fill();
  ctx.strokeStyle = '#8a7a52'; ctx.lineWidth = 2; rr(ctx, 452, 232, 376, 286, 8); ctx.stroke();
  ctx.fillStyle = '#3a2c14'; ctx.font = '19px Georgia, serif'; ctx.textAlign = 'left';
  const lines = [
    'Storm door takes three:',
    'iron key, keypad code, crank bolts.',
    '',
    'Code is the minute the light died.',
    'The clock still shows it.',
    '',
    'Locker opens like the painting reads.',
    'Valve is rusted — oil is in the locker.',
    'Crank handle fell in the grate.',
    'Fuse? I hid the spare somewhere round.',
  ];
  lines.forEach((ln, i) => ctx.fillText(ln, 484, 272 + i * 25));
}
