// endings.js — win and flood endings, with a rank that rewards a clean escape.
import { rr } from './room-art.js';
import { locksOpen } from './puzzles.js';

export function rankFor(s) {
  if (!s.won) return '—';
  const score = s.timeLeft - s.hintsUsed * 45 - Math.max(0, s.clicks - 26) * 4;
  if (score >= 420) return 'S — Keeper of the Light';
  if (score >= 300) return 'A — Storm Walker';
  if (score >= 180) return 'B — Damp but Free';
  return 'C — Out by a Breath';
}
export function fmtTime(sec) {
  sec = Math.max(0, Math.round(sec));
  return `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`;
}
export const AGAIN_BTN = { x: 540, y: 486, w: 200, h: 54 };

export function drawEnding(ctx, s, t) {
  if (!s.won && !s.lost) return;
  ctx.fillStyle = s.won ? 'rgba(30,24,8,.38)' : 'rgba(4,18,30,.62)';
  ctx.fillRect(0, 56, 1280, 584);
  const g = ctx.createLinearGradient(0, 168, 0, 560);
  g.addColorStop(0, s.won ? '#2c3d2a' : '#16303f'); g.addColorStop(1, '#0d222e');
  ctx.fillStyle = g; rr(ctx, 390, 168, 500, 392, 20); ctx.fill();
  ctx.strokeStyle = s.won ? '#ffd166' : '#5e93a8'; ctx.lineWidth = 3;
  rr(ctx, 390, 168, 500, 392, 20); ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffe9bd'; ctx.font = '700 44px Georgia, serif';
  ctx.fillText(s.won ? '🌅 YOU ESCAPED' : '🌊 THE ROOM FLOODED', 640, 238);
  ctx.fillStyle = '#cfe8f2'; ctx.font = '18px Georgia, serif';
  ctx.fillText(s.won
    ? 'Dawn, wet stone, and the relief boat turning back for you.'
    : 'The water took the room. The locks keep their secrets — this time.', 640, 272);
  ctx.font = '700 21px Georgia, serif'; ctx.fillStyle = '#f3e5c3';
  const rows = [
    [`Locks opened`, `${locksOpen(s)} / 3`],
    [`Time`, s.won ? `${fmtTime(s.elapsed)} used · ${fmtTime(s.timeLeft)} to spare` : fmtTime(s.elapsed)],
    [`Clicks`, String(s.clicks)],
    [`Hints`, String(s.hintsUsed)],
  ];
  rows.forEach(([k, v], i) => {
    ctx.textAlign = 'left'; ctx.fillStyle = '#9fc3d4'; ctx.font = '17px Georgia, serif';
    ctx.fillText(k, 478, 322 + i * 34);
    ctx.textAlign = 'right'; ctx.fillStyle = '#ffe9bd'; ctx.font = '700 19px Georgia, serif';
    ctx.fillText(v, 802, 322 + i * 34);
  });
  if (s.won) {
    ctx.textAlign = 'center'; ctx.fillStyle = '#ffd166'; ctx.font = '700 25px Georgia, serif';
    ctx.fillText(`Rank ${rankFor(s)}`, 640, 468);
  }
  ctx.fillStyle = '#7a5a14'; rr(ctx, AGAIN_BTN.x, AGAIN_BTN.y, AGAIN_BTN.w, AGAIN_BTN.h, 12); ctx.fill();
  ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 2.5; rr(ctx, AGAIN_BTN.x, AGAIN_BTN.y, AGAIN_BTN.w, AGAIN_BTN.h, 12); ctx.stroke();
  ctx.fillStyle = '#ffe9bd'; ctx.font = '700 20px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText('PLAY AGAIN (R)', 640, AGAIN_BTN.y + 35);
}
