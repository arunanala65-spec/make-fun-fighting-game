// SENJA CLASH — entry point: wires input, match, CPU, sound and rendering
// into the fixed-step loop, and owns the screen flow (title -> character
// select -> fight -> winner). With ?shot=<name> it instead stages one
// deterministic screenshot scene and freezes on it.

import { CPUController } from './ai.js';
import { SoundBank } from './audio.js';
import { STAGES, STEP, WORLD_H, WORLD_W } from './config.js';
import { Fighter } from './fighter.js';
import { ROSTER } from './fighters.js';
import { drawAnnouncement, drawEndScreen, drawHUD, drawHelpPanel, drawSelectScreen, drawTitleScreen } from './hud.js';
import { InputController, P1_KEYS, P2_KEYS } from './input.js';
import { Match } from './match.js';
import { drawFighter, drawFloaters, drawProjectile, drawSparks, drawStage } from './render.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(window.location.search);
const seed = Number(params.get('seed') || 7);
const shotName = params.get('shot');

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');
const sound = new SoundBank();
const input = new InputController(canvas);

let screen = 'title';
let mode = 'ai';
let difficulty = 'normal';
let picks = [null, null];
let selectCursor = [0, 1];
let stagePick = 0;
let match = null;
let cpu = null;
let helpOpen = false;
let time = 0;
let accumulator = 0;
let lastStamp = performance.now();

const demoFighters = ROSTER.map((def, i) => new Fighter(def, 0, i % 2 === 0 ? 1 : -1));

const titleButtons = [
  { id: 'ai', label: 'VS CPU', x: 440, y: 330, w: 400, h: 62 },
  { id: '2p', label: '2P LOCAL — SAME KEYBOARD', x: 440, y: 408, w: 400, h: 62, size: 22 },
  { id: 'diff', label: 'CPU: NORMAL', x: 440, y: 486, w: 400, h: 52, size: 20 },
];

const endButtons = [
  { id: 'rematch', label: 'REMATCH', x: 440, y: 400, w: 400, h: 60 },
  { id: 'reselect', label: 'CHANGE FIGHTERS', x: 440, y: 476, w: 400, h: 60, size: 22 },
  { id: 'title', label: 'TITLE SCREEN', x: 440, y: 552, w: 400, h: 52, size: 20 },
];

function fitCanvas() {
  const scale = Math.min(window.innerWidth / WORLD_W, window.innerHeight / WORLD_H);
  canvas.style.width = `${Math.floor(WORLD_W * scale)}px`;
  canvas.style.height = `${Math.floor(WORLD_H * scale)}px`;
}
fitCanvas();
window.addEventListener('resize', fitCanvas);

function hoveredButton(buttons) {
  const m = input.mouse;
  const btn = buttons.find((b) => m.x >= b.x && m.x <= b.x + b.w && m.y >= b.y && m.y <= b.y + b.h);
  return btn ? btn.id : null;
}

function startMatch() {
  const defA = ROSTER[picks[0] ?? 0];
  const defB = mode === 'ai'
    ? ROSTER[(picks[0] + 1 + Math.floor(Math.random() * 3)) % ROSTER.length]
    : ROSTER[picks[1] ?? 1];
  match = new Match(defA, defB, STAGES[stagePick].id);
  cpu = mode === 'ai' ? new CPUController(difficulty) : null;
  screen = 'fight';
  helpOpen = false;
  statusEl.textContent = `Fight: ${defA.name} versus ${defB.name} at ${STAGES[stagePick].name}`;
  sound.announce();
}

function playEvents() {
  if (!match) return;
  for (const e of match.events) {
    if (e.type === 'hit') sound.hit(e.damage >= 90);
    else if (e.type === 'throw') sound.throwHit();
    else if (e.type === 'block') sound.block();
    else if (e.type === 'jump') sound.jump();
    else if (e.type === 'projectileSpawn') sound.projectile();
    else if (e.type === 'super') sound.superMove();
    else if (e.type === 'ko') sound.ko();
    else if (e.type === 'fightStart') sound.announce();
    else if (e.type === 'matchEnd') statusEl.textContent = `${e.winner.def.name} wins the match`;
  }
}

function updateTitle() {
  const hover = hoveredButton(titleButtons);
  if (input.mouse.clicked && hover) {
    sound.ensure();
    sound.select();
    if (hover === 'ai') { mode = 'ai'; picks = [null, null]; screen = 'select'; }
    if (hover === '2p') { mode = '2p'; picks = [null, null]; screen = 'select'; }
    if (hover === 'diff') {
      difficulty = difficulty === 'easy' ? 'normal' : difficulty === 'normal' ? 'hard' : 'easy';
      titleButtons[2].label = `CPU: ${difficulty.toUpperCase()}`;
    }
  }
  if (input.anyPressed(['Enter', 'Space'])) {
    sound.ensure();
    mode = 'ai';
    picks = [null, null];
    screen = 'select';
  }
}

function updateSelect() {
  const pickingPlayer = picks[0] === null ? 0 : 1;
  if (mode === 'ai' && picks[0] !== null) return;
  // Stage chips: click one, or press T, to switch arena before picking.
  if (input.anyPressed(['KeyT'])) {
    stagePick = (stagePick + 1) % STAGES.length;
    sound.ensure();
    sound.select();
  }
  const cardW = 268;
  const gap = 22;
  const startX = (WORLD_W - (cardW * 4 + gap * 3)) / 2;
  if (input.mouse.clicked) {
    for (let i = 0; i < STAGES.length; i++) {
      const chipW = 300;
      const chipX = WORLD_W / 2 - chipW - 10 + i * (chipW + 20);
      if (input.mouse.x >= chipX && input.mouse.x <= chipX + chipW && input.mouse.y >= 634 && input.mouse.y <= 686) {
        stagePick = i;
        sound.ensure();
        sound.select();
        return;
      }
    }
    for (let i = 0; i < 4; i++) {
      const x = startX + i * (cardW + gap);
      if (input.mouse.x >= x && input.mouse.x <= x + cardW && input.mouse.y >= 160 && input.mouse.y <= 560) {
        picks[pickingPlayer] = i;
        sound.ensure();
        sound.select();
        break;
      }
    }
  }
  const moveKeys = pickingPlayer === 0 ? ['KeyA', 'KeyD', 'KeyF'] : ['ArrowLeft', 'ArrowRight', 'Comma'];
  if (input.anyPressed([moveKeys[0]])) selectCursor[pickingPlayer] = (selectCursor[pickingPlayer] + 3) % 4;
  if (input.anyPressed([moveKeys[1]])) selectCursor[pickingPlayer] = (selectCursor[pickingPlayer] + 1) % 4;
  if (input.anyPressed([moveKeys[2]])) {
    picks[pickingPlayer] = selectCursor[pickingPlayer];
    sound.ensure();
    sound.select();
  }
  if (mode === 'ai' && picks[0] !== null) startMatch();
  else if (mode === '2p' && picks[0] !== null && picks[1] !== null) startMatch();
}

function updateFight() {
  if (!match) return;
  if (input.helpToggled) helpOpen = !helpOpen;
  if (helpOpen) return;
  const intentA = input.intentFor(P1_KEYS);
  const intentB = mode === 'ai'
    ? cpu.intent(match.fighters[1], match.fighters[0])
    : input.intentFor(P2_KEYS);
  match.step([intentA, intentB]);
  playEvents();
  sound.music(STEP, match.phase === 'fight');
  if (match.over) screen = 'end';
}

function updateEnd() {
  const hover = hoveredButton(endButtons);
  if (!input.mouse.clicked || !hover) return;
  sound.select();
  if (hover === 'rematch') {
    match = new Match(match.fighters[0].def, match.fighters[1].def, match.stageId);
    if (mode === 'ai') cpu = new CPUController(difficulty);
    screen = 'fight';
  } else if (hover === 'reselect') {
    picks = [null, null];
    screen = 'select';
  } else if (hover === 'title') {
    screen = 'title';
  }
}

function drawFight() {
  ctx.save();
  if (match.shake > 0) {
    const s = match.shake;
    ctx.translate((Math.sin(time * 91) * s) / 2, (Math.cos(time * 83) * s) / 2);
  }
  drawStage(ctx, time, match.stageId);
  drawFighter(ctx, match.fighters[0], time);
  drawFighter(ctx, match.fighters[1], time);
  for (const p of match.projectiles) drawProjectile(ctx, p, time);
  drawSparks(ctx, match.sparks);
  drawFloaters(ctx, match.floaters);
  ctx.restore();
  drawHUD(ctx, match, mode === 'ai' ? `VS CPU · ${difficulty.toUpperCase()}` : '2P LOCAL');
  drawAnnouncement(ctx, match);
  if (helpOpen) drawHelpPanel(ctx, match);
}

function frame(stamp) {
  const elapsed = Math.min(0.1, (stamp - lastStamp) / 1000);
  lastStamp = stamp;
  accumulator += elapsed;
  time += elapsed;

  if (screen === 'title') updateTitle();
  else if (screen === 'select') updateSelect();
  else if (screen === 'end') updateEnd();

  while (accumulator >= STEP) {
    accumulator -= STEP;
    if (screen === 'fight') updateFight();
  }

  if (screen === 'title') drawTitleScreen(ctx, time, titleButtons, hoveredButton(titleButtons));
  else if (screen === 'select') drawSelectScreen(ctx, time, picks, mode, demoFighters, stagePick);
  else if (screen === 'fight' || screen === 'end') {
    drawFight();
    if (screen === 'end') drawEndScreen(ctx, match, endButtons, hoveredButton(endButtons));
  }
  input.endFrame();
  requestAnimationFrame(frame);
}

if (shotName) {
  const staged = stageShot(shotName, seed);
  time = 3.25;
  if (staged.screen === 'select') {
    drawSelectScreen(ctx, time, staged.picks, staged.mode, demoFighters, staged.stagePick ?? 0);
  } else {
    match = staged.match;
    mode = 'ai';
    difficulty = 'normal';
    helpOpen = staged.help;
    drawFight();
  }
  statusEl.textContent = `Screenshot scene ${shotName}`;
} else {
  requestAnimationFrame(frame);
}
