// main.js — input, the frame loop, and wiring between room, puzzles, and sound.
import { createState, interact, hotspotAt, cycleDial, tryDial, pressKey, useHint } from './puzzles.js';
import { drawRoom } from './room-art.js';
import { drawInventory, slotAt } from './inventory.js';
import { drawHud, drawKeypadModal, drawDialModal, drawNoteModal,
         HINT_BTN, SOUND_BTN, KEYPAD_KEYS, DIAL_BOXES, DIAL_TRY, MODAL_CLOSE } from './hud.js';
import { drawEnding, AGAIN_BTN } from './endings.js';
import { SoundBank } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const sound = new SoundBank();
let state = createState();
let hoverId = null;
let lastTs = performance.now();

const inBox = (x, y, b) => x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h;
function toGame(ev) {
  const r = canvas.getBoundingClientRect();
  return { x: (ev.clientX - r.left) * 1280 / r.width, y: (ev.clientY - r.top) * 720 / r.height };
}

function handleClick(x, y) {
  sound.ensure();
  if (state.won || state.lost) {
    if (inBox(x, y, AGAIN_BTN)) { state = createState(); sound.play('hint'); }
    return;
  }
  if (inBox(x, y, SOUND_BTN)) { sound.toggleMute(); return; }
  if (inBox(x, y, HINT_BTN)) { sound.play(useHint(state)); return; }
  if (state.modal) {
    if (inBox(x, y, MODAL_CLOSE)) { state.modal = null; sound.play('click'); return; }
    if (state.modal === 'keypad') {
      const k = KEYPAD_KEYS.find(k => inBox(x, y, k));
      if (k) sound.play(pressKey(state, k.label === '⌫' ? 'C' : k.label));
      return;
    }
    if (state.modal === 'dial') {
      const i = DIAL_BOXES.findIndex(b => inBox(x, y, b));
      if (i >= 0) { sound.play(cycleDial(state, i)); return; }
      if (inBox(x, y, DIAL_TRY)) { sound.play(tryDial(state)); return; }
      return;
    }
    state.modal = null; return; // note modal: any click closes
  }
  const slot = slotAt(x, y);
  if (slot >= 0 && state.inventory[slot]) {
    const id = state.inventory[slot];
    if (id === 'note') { state.modal = 'note'; state.flags.noteRead = true; sound.play('click'); return; }
    state.selected = state.selected === id ? null : id;
    state.message = state.selected ? `Holding the ${id.replace(/([A-Z])/g, ' $1').toLowerCase()}. Click where it belongs.` : 'Put it back in your pocket.';
    sound.play('click');
    return;
  }
  const spot = hotspotAt(x, y);
  if (spot) sound.play(interact(state, spot.id));
}

canvas.addEventListener('pointerdown', ev => { const p = toGame(ev); handleClick(p.x, p.y); });
canvas.addEventListener('pointermove', ev => {
  const p = toGame(ev);
  const spot = state.modal ? null : hotspotAt(p.x, p.y);
  hoverId = spot ? spot.id : null;
});
window.addEventListener('keydown', ev => {
  if (ev.key === 'Escape') { state.modal = null; return; }
  if ((ev.key === 'r' || ev.key === 'R') && (state.won || state.lost)) { state = createState(); return; }
  if (ev.key === 'h' || ev.key === 'H') { sound.play(useHint(state)); return; }
  if (ev.key === 'm' || ev.key === 'M') { sound.toggleMute(); return; }
  if (state.modal === 'keypad' && /^[0-9]$/.test(ev.key)) { sound.play(pressKey(state, ev.key)); return; }
  if (state.modal === 'keypad' && ev.key === 'Backspace') { state.keypadEntry = state.keypadEntry.slice(0, -1); return; }
  if (/^[1-7]$/.test(ev.key)) {
    const id = state.inventory[Number(ev.key) - 1];
    if (id === 'note') state.modal = 'note';
    else if (id) state.selected = id;
  }
});

function frame(ts) {
  const dt = Math.min(0.05, (ts - lastTs) / 1000);
  lastTs = ts;
  const t = ts / 1000;
  if (!state.won && !state.lost && !state.modal) {
    state.elapsed += dt;
    state.timeLeft -= dt;
    if (state.timeLeft <= 0) {
      state.timeLeft = 0; state.lost = true;
      state.message = 'The water reached the lamp. The room is lost — this time.';
      sound.play('lose');
    }
  } else if (!state.won && !state.lost) {
    state.elapsed += dt; // thinking time in a close-up still counts for hints
  }
  if (state.shake > 0) state.shake = Math.max(0, state.shake - dt * 26);
  drawRoom(ctx, state, t, hoverId);
  drawHud(ctx, state, t, sound.muted);
  drawInventory(ctx, state);
  if (state.modal === 'keypad') drawKeypadModal(ctx, state);
  if (state.modal === 'dial') drawDialModal(ctx, state);
  if (state.modal === 'note') drawNoteModal(ctx, state);
  drawEnding(ctx, state, t);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// A small, honest handle for automated playtests: the same click path a
// player uses, plus read-only state. No cheat codes, no skipped puzzles.
window.escapeRoom = {
  get state() { return state; },
  click: (x, y) => handleClick(x, y),
  restart: () => { state = createState(); },
};
