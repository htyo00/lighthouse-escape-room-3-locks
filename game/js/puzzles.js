// puzzles.js — the escape chain: state, hotspots, and what every click does.
// Three locks on the storm door, opened in an order the room itself teaches:
//   1. IRON KEY   — hidden in the symbol-dial locker (the painting reads the code)
//   2. KEYPAD     — code is the minute the light died (the stopped clock), needs power
//   3. CRANK      — bolts, once the flooded grate is drained through the oiled valve

export const DOOR_CODE = '0724';            // the clock stopped at 7:24
export const DIAL_SYMBOLS = ['wave', 'star', 'moon', 'key', 'bell', 'anchor'];
export const DIAL_ANSWER = ['wave', 'star', 'moon']; // left to right, as painted
export const TIME_LIMIT = 600;              // ten minutes before the room floods

export function createState() {
  return {
    started: true, won: false, lost: false,
    timeLeft: TIME_LIMIT, elapsed: 0, clicks: 0, hintsUsed: 0,
    lastProgressAt: 0, message: 'The storm door has three locks. The room is flooding — start searching.',
    inventory: [], selected: null,
    flags: {
      rugLifted: false, drawerOpen: false, paintingSeen: false, noteRead: false,
      lockerOpen: false, globeOpen: false, panelOpen: false, powerOn: false,
      valveOiled: false, valveTurns: 0, drained: false, crankFitted: false, crankTurns: 0,
    },
    locks: { key: false, code: false, crank: false },
    dials: ['key', 'bell', 'anchor'],
    keypadEntry: '',
    modal: null,            // 'keypad' | 'dial' | 'note' | null
    shake: 0, flash: 0, doorOpen: 0,
    log: [],
  };
}

export const HOTSPOTS = [
  { id: 'locker',   x: 62,   y: 205, w: 150, h: 330, label: 'LOCKER' },
  { id: 'painting', x: 238,  y: 104, w: 196, h: 150, label: 'PAINTING' },
  { id: 'clock',    x: 452,  y: 96,  w: 104, h: 118, label: 'CLOCK' },
  { id: 'window',   x: 574,  y: 92,  w: 252, h: 300, label: 'WINDOW' },
  { id: 'fusebox',  x: 842,  y: 150, w: 84,  h: 128, label: 'FUSE BOX' },
  { id: 'desk',     x: 228,  y: 428, w: 252, h: 158, label: 'DESK' },
  { id: 'globe',    x: 404,  y: 356, w: 84,  h: 84,  label: 'GLOBE' },
  { id: 'valve',    x: 512,  y: 438, w: 104, h: 104, label: 'VALVE' },
  { id: 'telescope',x: 648,  y: 420, w: 150, h: 150, label: 'TELESCOPE' },
  { id: 'rug',      x: 470,  y: 556, w: 340, h: 76,  label: 'RUG' },
  { id: 'grate',    x: 822,  y: 548, w: 118, h: 84,  label: 'GRATE' },
  { id: 'keypad',   x: 936,  y: 286, w: 58,  h: 150, label: 'KEYPAD' },
  { id: 'door',     x: 1004, y: 118, w: 196, h: 492, label: 'STORM DOOR' },
  { id: 'crank',    x: 1206, y: 428, w: 66,  h: 110, label: 'CRANK' },
];

export function hotspotAt(x, y) {
  for (let i = HOTSPOTS.length - 1; i >= 0; i--) {
    const h = HOTSPOTS[i];
    if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) return h;
  }
  return null;
}

const has = (s, item) => s.inventory.includes(item);
function give(s, item, say) { if (!has(s, item)) s.inventory.push(item); s.message = say; progress(s); return 'pickup'; }
function progress(s) { s.lastProgressAt = s.elapsed; }
function say(s, text, sound = 'click') { s.message = text; return sound; }

export function locksOpen(s) { return (s.locks.key ? 1 : 0) + (s.locks.code ? 1 : 0) + (s.locks.crank ? 1 : 0); }
export function waterLevel(s) {
  const base = 1 - s.timeLeft / TIME_LIMIT;
  return Math.max(0.04, Math.min(1, base * 0.9 + (s.flags.drained ? -0.18 : 0.08)));
}

// One click on a hotspot. Returns a sound name for the audio bank.
export function interact(s, id) {
  if (s.won || s.lost) return 'click';
  s.clicks++;
  const f = s.flags;
  switch (id) {
    case 'rug':
      if (!f.rugLifted) { f.rugLifted = true; return give(s, 'brassKey', 'Under the rug: a small BRASS KEY, still warm from the floorboards.'); }
      return say(s, 'Nothing else under the rug but damp wool and sand.');
    case 'desk':
      if (!f.drawerOpen) {
        if (!has(s, 'brassKey')) { s.shake = 6; return say(s, 'The desk drawer is locked. A small brass keyhole waits.', 'locked'); }
        f.drawerOpen = true; s.inventory = s.inventory.filter(i => i !== 'brassKey');
        give(s, 'screwdriver', 'The brass key turns. Inside: a SCREWDRIVER and the keeper\'s torn log note. Click the note to read it.');
        if (!has(s, 'note')) s.inventory.push('note');
        return 'unlock';
      }
      return say(s, 'The drawer holds charts of a coastline that no longer matches the window.');
    case 'painting':
      f.paintingSeen = true; progress(s);
      return say(s, 'A painted triptych: WAVE, then STAR, then MOON — left to right, like reading. Someone varnished it twice.');
    case 'clock':
      return say(s, 'The clock stopped at 7:24 — the minute the light died. Its second hand still twitches, trying.');
    case 'window':
      return say(s, 'Black water, white teeth. A buoy blinks far out, patient as a metronome.');
    case 'telescope':
      return say(s, 'Through the telescope: the relief boat, turning away. You have to open that door yourself.');
    case 'globe':
      if (!f.globeOpen) { f.globeOpen = true; return give(s, 'fuse', 'The globe splits along the equator. A spare FUSE was hidden inside the hollow earth.'); }
      return say(s, 'The hollow globe ticks faintly, like a cooling kettle.');
    case 'locker':
      if (f.lockerOpen) return say(s, 'The locker stands open, smelling of oil and old wool.');
      s.modal = 'dial'; return 'click';
    case 'fusebox':
      if (!f.panelOpen) {
        if (!has(s, 'screwdriver')) { s.shake = 6; return say(s, 'Four screws hold the fuse panel. You need a screwdriver.', 'locked'); }
        f.panelOpen = true; progress(s);
        return say(s, 'Screws out. One fuse socket is empty and blackened. It wants a fuse.', 'unlock');
      }
      if (!f.powerOn) {
        if (!has(s, 'fuse')) return say(s, 'The empty socket waits. A fuse must be hidden somewhere in this room.');
        f.powerOn = true; s.inventory = s.inventory.filter(i => i !== 'fuse'); s.flash = 1; progress(s);
        return say(s, 'The fuse seats with a click — the keypad wakes, green and patient. POWER ON.', 'power');
      }
      return say(s, 'The fuse hums. The keypad by the door is alive.');
    case 'valve':
      if (!f.valveOiled) {
        if (!has(s, 'oilCan')) { s.shake = 6; return say(s, 'The valve wheel is rusted solid. It needs oil before it will turn.', 'locked'); }
        f.valveOiled = true; s.inventory = s.inventory.filter(i => i !== 'oilCan'); progress(s);
        return say(s, 'Oil seeps into the rust. Now turn the valve — click it three times.', 'unlock');
      }
      if (f.valveTurns < 3) {
        f.valveTurns++; progress(s);
        if (f.valveTurns >= 3) { f.drained = true; return say(s, 'The pipe groans, then the flooded grate drains with a long sigh. Something iron glints down there.', 'drain'); }
        return say(s, `The valve turns a quarter. ${3 - f.valveTurns} more turn${3 - f.valveTurns === 1 ? '' : 's'}.`, 'creak');
      }
      return say(s, 'The valve is fully open. The floor is merely wet now, not drowning.');
    case 'grate':
      if (!f.drained) return say(s, 'Black water fills the grate. Something heavy rests below the surface, out of reach.');
      if (!has(s, 'crankHandle') && !f.crankFitted) return give(s, 'crankHandle', 'From the drained grate: a heavy CRANK HANDLE, made for the socket by the door.');
      return say(s, 'The grate drips, empty.');
    case 'keypad':
      if (s.locks.code) return say(s, 'The keypad glows steady green. That lock is done.');
      if (!f.powerOn) { s.shake = 6; return say(s, 'The keypad is dark. No power — check the fuse box.', 'locked'); }
      s.modal = 'keypad'; s.keypadEntry = ''; return 'click';
    case 'door':
      if (locksOpen(s) >= 3) { s.won = true; s.doorOpen = 1; progress(s); s.message = 'The storm door swings wide. Dawn, wet stone, and freedom.'; return 'win'; }
      if (!s.locks.key) {
        if (!has(s, 'ironKey')) { s.shake = 8; return say(s, 'Three locks: an iron keyhole, a keypad, and crank bolts. The iron key is not in your hand.', 'locked'); }
        s.locks.key = true; s.inventory = s.inventory.filter(i => i !== 'ironKey'); progress(s);
        return say(s, 'The IRON KEY turns like it remembers you. Lock 1 of 3 — open.', 'unlock');
      }
      s.shake = 6;
      return say(s, `Lock 1 is open. Still shut: ${!s.locks.code ? 'the keypad code' : ''}${!s.locks.code && !s.locks.crank ? ' and ' : ''}${!s.locks.crank ? 'the crank bolts' : ''}.`, 'locked');
    case 'crank':
      if (s.locks.crank) return say(s, 'The bolts are drawn. That lock is done.');
      if (!f.crankFitted) {
        if (!has(s, 'crankHandle')) { s.shake = 6; return say(s, 'An empty crank socket. The handle must be somewhere — perhaps under water.', 'locked'); }
        f.crankFitted = true; s.inventory = s.inventory.filter(i => i !== 'crankHandle'); progress(s);
        return say(s, 'The crank handle seats into the socket. Turn it — click three times.', 'unlock');
      }
      f.crankTurns++; progress(s);
      if (f.crankTurns >= 3) { s.locks.crank = true; return say(s, 'Bolts slide back one by one. Lock 3 of 3 — open. Now the door itself.', 'unlock'); }
      return say(s, `The crank grinds. Bolts move a finger's width. ${3 - f.crankTurns} more turn${3 - f.crankTurns === 1 ? '' : 's'}.`, 'creak');
    default:
      return say(s, 'Nothing answers there.');
  }
}

// Dial locker: cycle one dial, then test the combination.
export function cycleDial(s, i) {
  const cur = DIAL_SYMBOLS.indexOf(s.dials[i]);
  s.dials[i] = DIAL_SYMBOLS[(cur + 1) % DIAL_SYMBOLS.length];
  s.clicks++;
  return 'dial';
}
export function tryDial(s) {
  s.clicks++;
  if (s.dials.join() === DIAL_ANSWER.join()) {
    s.flags.lockerOpen = true; s.modal = null; progress(s);
    if (!has(s, 'ironKey')) s.inventory.push('ironKey');
    if (!has(s, 'oilCan')) s.inventory.push('oilCan');
    s.message = 'WAVE–STAR–MOON. The locker opens: an IRON KEY and a can of OIL.';
    return 'unlock';
  }
  s.shake = 8; s.message = 'The padlock refuses. The painting knows the order — read it left to right.';
  return 'error';
}

// Keypad: digits accumulate; the fourth digit judges.
export function pressKey(s, digit) {
  s.clicks++;
  if (digit === 'C') { s.keypadEntry = ''; return 'click'; }
  if (s.keypadEntry.length >= 4) return 'click';
  s.keypadEntry += digit;
  if (s.keypadEntry.length === 4) {
    if (s.keypadEntry === DOOR_CODE) {
      s.locks.code = true; s.modal = null; progress(s);
      s.message = '0-7-2-4 — the minute the light died. Lock 2 of 3 — open.';
      return 'unlock';
    }
    s.shake = 8; s.keypadEntry = '';
    s.message = 'The keypad buzzes red. The code is a time this room remembers.';
    return 'error';
  }
  return 'beep';
}

// A hint only once the room has stalled: 35 seconds without progress.
export function hintReady(s) { return !s.won && !s.lost && (s.elapsed - s.lastProgressAt) >= 35; }
export function nextHint(s) {
  const f = s.flags;
  if (!f.rugLifted) return 'Search low. Keepers hide small keys where feet pass every day — try the rug.';
  if (!f.drawerOpen) return 'The brass key fits the desk drawer.';
  if (!f.lockerOpen) return 'Read the painting left to right, then set the locker dials to match.';
  if (!f.globeOpen) return 'Something in this room is hollow. The globe splits along its equator.';
  if (!f.powerOn) return 'Screwdriver opens the fuse panel; the fuse wakes the keypad.';
  if (!f.valveOiled) return 'The oil can is for the rusted valve wheel.';
  if (!f.drained) return 'Keep turning the oiled valve until the grate drains.';
  if (!has(s, 'crankHandle') && !f.crankFitted) return 'Look in the drained grate.';
  if (!s.locks.key) return 'The iron key belongs in the storm door itself.';
  if (!s.locks.code) return 'The keypad code is the time on the stopped clock, four digits.';
  if (!s.locks.crank) return 'Fit the crank handle by the door and turn it three times.';
  return 'All three locks are open. Click the door and walk out.';
}
export function useHint(s) {
  if (!hintReady(s)) return 'locked';
  s.hintsUsed++; s.lastProgressAt = s.elapsed;
  s.message = 'Hint: ' + nextHint(s);
  return 'hint';
}
