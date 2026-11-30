// SENJA CLASH — heads-up display and screens: angled health bars with a
// lagging damage ghost, round pips, timer, super meters, combo counter,
// announcements, title, character select, move-list help and the winner
// screen. Text is kept large so every screen reads at thumbnail size.

import { STAGES, WORLD_H, WORLD_W } from './config.js';
import { ROSTER } from './fighters.js';
import { drawFighter, drawStage } from './render.js';

function text(ctx, value, x, y, size, color, align = 'center', weight = 'bold') {
  ctx.font = `${weight} ${size}px system-ui, sans-serif`;
  ctx.textAlign = align;
  ctx.strokeStyle = '#160a1c';
  ctx.lineWidth = Math.max(3, size / 7);
  ctx.strokeText(value, x, y);
  ctx.fillStyle = color;
  ctx.fillText(value, x, y);
}

function panel(ctx, x, y, w, h, fill = 'rgba(18,8,26,.86)') {
  ctx.fillStyle = fill;
  ctx.strokeStyle = 'rgba(255,211,110,.65)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 12);
  ctx.fill();
  ctx.stroke();
}

function healthBar(ctx, fighter, x, y, w, flip) {
  const pct = Math.max(0, fighter.hp / fighter.def.maxHp);
  const ghost = Math.max(0, fighter.displayHp / fighter.def.maxHp);
  ctx.save();
  ctx.translate(x, y);
  if (flip) ctx.scale(-1, 1);
  ctx.fillStyle = '#160a1c';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(w, 0);
  ctx.lineTo(w - 16, 26);
  ctx.lineTo(0, 26);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#fff3d6';
  ctx.fillRect(4, 4, (w - 24) * ghost, 18);
  const grad = ctx.createLinearGradient(0, 0, w, 0);
  grad.addColorStop(0, pct > 0.3 ? '#ffd23e' : '#ff5a3c');
  grad.addColorStop(1, pct > 0.3 ? '#ff8a3c' : '#c9331f');
  ctx.fillStyle = grad;
  ctx.fillRect(4, 4, (w - 24) * pct, 18);
  ctx.restore();
}

function roundPips(ctx, wins, x, y, flip) {
  for (let i = 0; i < 2; i++) {
    const px = flip ? x - i * 26 : x + i * 26;
    ctx.fillStyle = i < wins ? '#ffd23e' : 'rgba(255,243,214,.25)';
    ctx.strokeStyle = '#160a1c';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(px, y, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
}

function superMeter(ctx, fighter, x, y, w, flip) {
  const pct = fighter.meter / 100;
  ctx.save();
  ctx.translate(x, y);
  if (flip) ctx.scale(-1, 1);
  ctx.fillStyle = 'rgba(10,4,16,.8)';
  ctx.fillRect(0, 0, w, 14);
  ctx.fillStyle = pct >= 1 ? '#ffd23e' : '#3fa9ff';
  ctx.fillRect(2, 2, (w - 4) * pct, 10);
  ctx.restore();
  if (pct >= 1) text(ctx, 'SUPER READY', flip ? x - w / 2 : x + w / 2, y - 6, 15, '#ffd23e');
}

export function drawHUD(ctx, match, modeLabel) {
  const [a, b] = match.fighters;
  healthBar(ctx, a, 36, 30, 470, false);
  healthBar(ctx, b, WORLD_W - 36, 30, 470, true);
  text(ctx, a.def.name, 44, 88, 30, '#fff3d6', 'left');
  text(ctx, b.def.name, WORLD_W - 44, 88, 30, '#fff3d6', 'right');
  roundPips(ctx, match.wins[0], 52, 108, false);
  roundPips(ctx, match.wins[1], WORLD_W - 52, 108, true);
  superMeter(ctx, a, 36, WORLD_H - 34, 300, false);
  superMeter(ctx, b, WORLD_W - 36, WORLD_H - 34, 300, true);

  // Timer medallion.
  ctx.fillStyle = '#160a1c';
  ctx.strokeStyle = '#ffd23e';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(WORLD_W / 2, 52, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  text(ctx, String(Math.max(0, Math.ceil(match.timer))), WORLD_W / 2, 66, 34, match.timer <= 10 ? '#ff5a3c' : '#fff3d6');
  text(ctx, `ROUND ${match.round}`, WORLD_W / 2, 104, 17, '#ffd23e');
  text(ctx, modeLabel, WORLD_W / 2, 128, 14, 'rgba(255,243,214,.85)');
  const stage = STAGES.find((s) => s.id === match.stageId) ?? STAGES[0];
  text(ctx, stage.name, WORLD_W / 2, 150, 14, 'rgba(159,232,255,.9)');

  // Combo counters.
  for (let i = 0; i < 2; i++) {
    if (match.combo[i] >= 2) {
      const x = i === 0 ? 190 : WORLD_W - 190;
      text(ctx, `${match.combo[i]} HIT!`, x, 210, 44, '#ffd23e');
      text(ctx, 'COMBO', x, 240, 20, '#fff3d6');
    }
  }
}

export function drawAnnouncement(ctx, match) {
  if (match.phase === 'intro') {
    const label = match.phaseTime < 0.95 ? `ROUND ${match.round}` : 'FIGHT!';
    text(ctx, label, WORLD_W / 2, 330, 92, label === 'FIGHT!' ? '#ffd23e' : '#fff3d6');
  } else if (match.phase === 'roundEnd') {
    text(ctx, 'K.O.!', WORLD_W / 2, 300, 120, '#ff5a3c');
    if (match.roundWinner) text(ctx, `${match.roundWinner.def.name} WINS THE ROUND`, WORLD_W / 2, 362, 34, '#fff3d6');
  }
}

export function drawTitleScreen(ctx, t, buttons, hover) {
  drawStage(ctx, t);
  text(ctx, 'SENJA CLASH', WORLD_W / 2, 190, 104, '#ffd23e');
  text(ctx, 'ARCHIPELAGO BRAWLERS', WORLD_W / 2, 238, 34, '#fff3d6');
  text(ctx, 'Two fighters. One sunset. Best of three rounds.', WORLD_W / 2, 282, 22, 'rgba(255,243,214,.9)');
  for (const btn of buttons) drawButton(ctx, btn, hover === btn.id);
  text(ctx, 'P1: A/D move · W jump · S crouch · away = BLOCK · F light · G heavy · H special · T throw · R super', WORLD_W / 2, 668, 18, '#fff3d6');
  text(ctx, 'P2: Arrows · , light · . heavy · / special · Right Shift throw · Enter super · P/Esc move list', WORLD_W / 2, 694, 18, 'rgba(255,243,214,.85)');
}

export function drawButton(ctx, btn, isHover) {
  ctx.fillStyle = isHover ? '#ffb43a' : 'rgba(18,8,26,.88)';
  ctx.strokeStyle = '#ffd23e';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(btn.x, btn.y, btn.w, btn.h, 12);
  ctx.fill();
  ctx.stroke();
  text(ctx, btn.label, btn.x + btn.w / 2, btn.y + btn.h / 2 + 9, btn.size ?? 26, isHover ? '#2b1408' : '#fff3d6');
}

export function drawSelectScreen(ctx, t, picks, mode, demoFighters, stagePick = 0) {
  drawStage(ctx, t, STAGES[stagePick].id);
  text(ctx, 'CHOOSE YOUR FIGHTER', WORLD_W / 2, 92, 54, '#ffd23e');
  text(ctx, mode === '2p' ? '2P LOCAL — P1 picks first, then P2' : 'VS CPU — pick your fighter', WORLD_W / 2, 128, 22, '#fff3d6');
  const cardW = 268;
  const gap = 22;
  const startX = (WORLD_W - (cardW * 4 + gap * 3)) / 2;
  ROSTER.forEach((def, i) => {
    const x = startX + i * (cardW + gap);
    const y = 160;
    const pickedBy = picks[0] === i ? 'P1' : picks[1] === i ? 'P2' : null;
    panel(ctx, x, y, cardW, 424, pickedBy ? 'rgba(60,32,8,.92)' : 'rgba(18,8,26,.86)');
    if (pickedBy) text(ctx, pickedBy, x + cardW - 34, y + 42, 30, '#ffd23e');
    // Accent backdrop disc so each fighter pops off the card.
    const disc = ctx.createRadialGradient(x + cardW / 2, y + 150, 10, x + cardW / 2, y + 150, 118);
    disc.addColorStop(0, def.palette.accent);
    disc.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.globalAlpha = 0.5;
    ctx.fillStyle = disc;
    ctx.beginPath();
    ctx.arc(x + cardW / 2, y + 150, 118, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
    const demo = demoFighters[i];
    demo.x = x + cardW / 2;
    demo.y = y + 302;
    drawFighter(ctx, demo, t, 1.0);
    text(ctx, def.name, x + cardW / 2, y + 330, 34, '#fff3d6');
    text(ctx, def.title, x + cardW / 2, y + 356, 17, '#ffd23e');
    // Reach / speed / power bars: the match-up at a glance.
    const stats = [
      ['REACH', def.moves.light.range / 180],
      ['SPEED', (def.walkSpeed - 220) / 130],
      ['POWER', def.moves.heavy.damage / 150],
    ];
    stats.forEach(([label, value], s) => {
      const sy = y + 366 + s * 16;
      text(ctx, label, x + 18, sy + 12, 12, 'rgba(255,243,214,.8)', 'left');
      ctx.fillStyle = 'rgba(255,243,214,.2)';
      ctx.fillRect(x + 82, sy + 2, 150, 8);
      ctx.fillStyle = '#ffd23e';
      ctx.fillRect(x + 82, sy + 2, 150 * Math.min(1, Math.max(0.08, value)), 8);
    });
  });
  text(ctx, 'Click a fighter, or P1: A/D + F · P2: Arrows + ,', WORLD_W / 2, 616, 20, '#fff3d6');
  // Stage picker: two arenas, click a chip or press T to switch.
  STAGES.forEach((stage, i) => {
    const chipW = 300;
    const chipX = WORLD_W / 2 - chipW - 10 + i * (chipW + 20);
    const chipY = 634;
    const active = i === stagePick;
    ctx.fillStyle = active ? '#ffb43a' : 'rgba(18,8,26,.88)';
    ctx.strokeStyle = '#ffd23e';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(chipX, chipY, chipW, 52, 10);
    ctx.fill();
    ctx.stroke();
    // Plain fill (no outline) so the active chip's dark text stays crisp.
    ctx.textAlign = 'center';
    ctx.font = 'bold 20px system-ui, sans-serif';
    ctx.fillStyle = active ? '#2b1408' : '#fff3d6';
    ctx.fillText(stage.name, chipX + chipW / 2, chipY + 24);
    ctx.font = 'bold 13px system-ui, sans-serif';
    ctx.fillStyle = active ? '#5e3a10' : 'rgba(255,243,214,.75)';
    ctx.fillText(stage.sub, chipX + chipW / 2, chipY + 44);
  });
  text(ctx, 'STAGE — click a chip or press T · four fighters: speed, power, reach, tide', WORLD_W / 2, 706, 16, 'rgba(255,243,214,.85)');
}

export function drawHelpPanel(ctx, match) {
  panel(ctx, 240, 118, 800, 502);
  text(ctx, 'MOVE LIST — distinct reach & recovery', WORLD_W / 2, 166, 30, '#ffd23e');
  const rows = match ? match.fighters.map((f) => f.def) : ROSTER.slice(0, 2);
  rows.forEach((def, side) => {
    const x = side === 0 ? 280 : 680;
    text(ctx, def.name, x + 150, 210, 26, '#fff3d6');
    const keys = side === 0 ? ['F', 'G', 'H', 'T', 'R'] : [',', '.', '/', 'Shift', 'Enter'];
    ['light', 'heavy', 'special', 'throw', 'super'].forEach((key, i) => {
      const m = def.moves[key];
      const y = 242 + i * 54;
      text(ctx, `${keys[i]}  ${m.name}`, x, y, 19, '#fff3d6', 'left');
      const rangeLabel = m.kind === 'throw' ? 'grab' : m.range || 'projectile';
      text(ctx, `range ${rangeLabel} · dmg ${m.damage} · ${m.startup + m.active + m.recovery}f`, x, y + 22, 15, 'rgba(255,243,214,.75)', 'left');
      // Reach bar.
      ctx.fillStyle = 'rgba(255,243,214,.18)';
      ctx.fillRect(x, y + 28, 300, 7);
      ctx.fillStyle = m.kind === 'throw' ? '#9fe8ff' : '#ffd23e';
      ctx.fillRect(x, y + 28, 300 * Math.min(1, (m.range || 180) / 190), 7);
    });
  });
  text(ctx, 'Hold AWAY to block (chip only) · crouch-block stops lows · THROWS beat block up close', WORLD_W / 2, 552, 17, '#9fe8ff');
  text(ctx, 'Launched foes can be juggled once · Super needs a full meter — it builds as you fight.', WORLD_W / 2, 580, 17, 'rgba(255,243,214,.85)');
}

export function drawEndScreen(ctx, match, buttons, hover) {
  if (!match.winner) return;
  text(ctx, `${match.winner.def.name} WINS!`, WORLD_W / 2, 250, 84, '#ffd23e');
  text(ctx, `${match.winner.def.title} takes the sunset crown`, WORLD_W / 2, 300, 26, '#fff3d6');
  text(ctx, `Rounds  ${match.wins[0]} — ${match.wins[1]}`, WORLD_W / 2, 348, 30, '#fff3d6');
  for (const btn of buttons) drawButton(ctx, btn, hover === btn.id);
}
