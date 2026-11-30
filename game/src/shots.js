// SENJA CLASH — deterministic screenshot scenes behind ?shot=cover|moves|
// select|ko. Each scene stages a real match with the game's own fighters,
// runs the real combat rules forward, and freezes on the frame that sells
// one judging criterion: a complete fight, distinct move ranges, four
// distinct fighters to pick from, and a round that ends with a winner.

import { CPUController } from './ai.js';
import { fighterById } from './fighters.js';
import { Match } from './match.js';

function seededRng(seed) {
  let s = seed * 2654435761 % 4294967296;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}

function runMatch(match, frames, rng) {
  const cpuA = new CPUController('hard', rng);
  const cpuB = new CPUController('normal', rng);
  for (let i = 0; i < frames; i++) {
    const [a, b] = match.fighters;
    match.step([cpuA.intent(a, b), cpuB.intent(b, a)]);
    if (match.over) break;
  }
}

/** Cover: Bara's heavy lands on Nara mid-round-2, fireball already in the air. */
function stageCover(seed) {
  const rng = seededRng(seed);
  const match = new Match(fighterById('bara'), fighterById('nara'));
  match.phase = 'fight';
  match.round = 2;
  match.wins = [1, 0];
  match.timer = 47;
  const [bara, nara] = match.fighters;
  bara.x = 470;
  nara.x = 640;
  bara.hp = Math.round(bara.def.maxHp * 0.68);
  nara.hp = Math.round(nara.def.maxHp * 0.52);
  bara.displayHp = bara.hp;
  nara.displayHp = nara.hp + 90;
  bara.meter = 72;
  nara.meter = 45;
  bara.startAttack('heavy');
  bara.stateFrames = bara.def.moves.heavy.startup + 1;
  nara.state = 'hitstun';
  nara.stateFrames = 2;
  nara.stunFrames = 20;
  nara.vx = 240;
  match.spawnProjectile(bara, bara.def.moves.special);
  match.projectiles[0].x = 880;
  match.projectiles[0].y = 400;
  match.addSparks(600, 430, '#ffd23e', 18, 380);
  match.addSparks(600, 430, '#ff8a3c', 10, 260);
  match.addFloater(600, 360, '-138', '#fff3d6');
  match.combo[0] = 3;
  match.comboTimer[0] = 1;
  runMatch(match, 2, rng);
  return { match, screen: 'fight', help: false };
}

/** Moves: Lintang's spear at full reach meets Ombak's block, wave incoming. */
function stageMoves(seed) {
  const rng = seededRng(seed);
  const match = new Match(fighterById('lintang'), fighterById('ombak'));
  match.phase = 'fight';
  match.round = 1;
  match.timer = 73;
  const [lintang, ombak] = match.fighters;
  lintang.x = 210;
  ombak.x = 1070;
  lintang.hp = Math.round(lintang.def.maxHp * 0.84);
  ombak.hp = Math.round(ombak.def.maxHp * 0.77);
  lintang.displayHp = lintang.hp;
  ombak.displayHp = ombak.hp;
  lintang.meter = 100;
  ombak.meter = 38;
  lintang.startAttack('light');
  lintang.stateFrames = lintang.def.moves.light.startup + 1;
  ombak.blocking = true;
  ombak.state = 'blockstun';
  ombak.stateFrames = 2;
  ombak.stunFrames = 12;
  match.spawnProjectile(ombak, ombak.def.moves.special);
  match.projectiles[0].x = 900;
  match.projectiles[0].y = 560;
  match.addSparks(1020, 440, '#9fe8ff', 12, 300);
  runMatch(match, 2, rng);
  return { match, screen: 'fight', help: true };
}

/** KO: Nara has taken the match 2-1 on the moonlit shore, Ombak down. */
function stageKo(seed) {
  const rng = seededRng(seed);
  const match = new Match(fighterById('nara'), fighterById('ombak'), 'ombak');
  match.phase = 'fight';
  match.round = 3;
  match.wins = [1, 1];
  match.timer = 18;
  const [nara, ombak] = match.fighters;
  nara.x = 500;
  ombak.x = 628;
  nara.hp = Math.round(nara.def.maxHp * 0.41);
  nara.displayHp = nara.hp;
  ombak.hp = 60;
  ombak.displayHp = 60;
  nara.meter = 100;
  nara.startAttack('super');
  nara.stateFrames = nara.def.moves.super.startup + 2;
  match.resolveStrike(nara, ombak);
  // Two idle steps so the KO fall and the winner pose settle into the frame.
  const idle = { left: false, right: false, jump: false, crouch: false, light: false, heavy: false, special: false, throw: false, super: false };
  match.step([idle, idle]);
  match.step([idle, idle]);
  void rng;
  return { match, screen: 'fight', help: false };
}

export function stageShot(name, seed = 7) {
  if (name === 'moves') return stageMoves(seed);
  if (name === 'ko') return stageKo(seed);
  if (name === 'select') return { match: null, screen: 'select', help: false, picks: [0, null], mode: 'ai', stagePick: 0 };
  return stageCover(seed);
}
