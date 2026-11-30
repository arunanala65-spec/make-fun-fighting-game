// SENJA CLASH — match flow: rounds, timer, projectiles, hit resolution,
// hitstop, screen shake, combo counting and the KO / winner decision.
// Pure logic stepped at 60fps; render.js and hud.js only read this state.

import { INTRO_SECONDS, ROUND_END_SECONDS, ROUND_SECONDS, ROUNDS_TO_WIN, START_X, STEP } from './config.js';
import { Fighter, STATE, boxesOverlap } from './fighter.js';

export class Match {
  constructor(defA, defB, stageId = 'senja') {
    this.stageId = stageId;
    this.fighters = [new Fighter(defA, START_X[0], 1), new Fighter(defB, START_X[1], -1)];
    this.wins = [0, 0];
    this.round = 1;
    this.frame = 0;
    this.projectiles = [];
    this.sparks = [];
    this.floaters = [];
    this.hitstop = 0;
    this.shake = 0;
    this.slowmo = 0;
    this.events = [];
    this.startRound();
  }

  startRound() {
    this.fighters[0].reset(START_X[0], 1);
    this.fighters[1].reset(START_X[1], -1);
    this.projectiles = [];
    this.sparks = [];
    this.floaters = [];
    this.phase = 'intro';
    this.phaseTime = 0;
    this.timer = ROUND_SECONDS;
    this.winner = null;
    this.roundWinner = null;
    this.combo = [0, 0];
    this.comboTimer = [0, 0];
  }

  get over() {
    return this.phase === 'matchEnd';
  }

  spawnProjectile(fighter, move) {
    const low = move.low;
    this.projectiles.push({
      x: fighter.x + fighter.facing * 56,
      y: low ? fighter.y - 36 : fighter.y - fighter.def.height * 0.58,
      vx: fighter.facing * move.projectileSpeed,
      owner: fighter,
      move,
      life: 0,
      kind: fighter.def.id,
    });
    this.events.push({ type: 'projectileSpawn', fighter });
  }

  addSparks(x, y, color, count, speed = 320) {
    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2 + (this.frame % 7) * 0.13;
      const v = speed * (0.45 + ((i * 37) % 10) / 16);
      this.sparks.push({ x, y, vx: Math.cos(angle) * v, vy: Math.sin(angle) * v - 60, life: 0, maxLife: 0.32, color });
    }
  }

  addFloater(x, y, text, color) {
    this.floaters.push({ x, y, text, color, life: 0 });
  }

  resolveStrike(attacker, defender) {
    const box = attacker.hitbox();
    if (!box || attacker.attackConnected) return;
    const move = attacker.attack.move;
    // Throws only grab a grounded foe, and a juggled foe can be hit once more.
    if (move.kind === 'throw' && !defender.grounded) return;
    if (!defender.grounded && defender.juggled) return;
    if (!boxesOverlap(box, defender.hurtbox())) return;
    attacker.attackConnected = true;
    const hitX = (Math.max(box.left, defender.hurtbox().left) + Math.min(box.right, defender.hurtbox().right)) / 2;
    const hitY = (box.top + box.bottom) / 2;
    const result = defender.takeHit(move, attacker, this.frame);
    this.hitstop = Math.max(this.hitstop, move.hitstop);
    this.shake = Math.max(this.shake, result.blocked ? 4 : 7);
    this.addSparks(hitX, hitY, result.blocked ? '#9fe8ff' : '#ffd23e', result.blocked ? 10 : 16);
    const ai = this.fighters.indexOf(attacker);
    if (!result.blocked) {
      this.combo[ai] = defender.comboTaken;
      this.comboTimer[ai] = 1.1;
      this.addFloater(hitX, hitY - 54, `-${result.damage}`, '#fff3d6');
      if (move.kind === 'throw') this.addFloater(hitX, hitY - 96, 'THROW!', '#9fe8ff');
    }
    this.events.push({ type: result.blocked ? 'block' : move.kind === 'throw' ? 'throw' : 'hit', attacker, defender, move, damage: result.damage });
    if (result.ko) this.finishRound(attacker);
  }

  resolveProjectiles(dt) {
    for (const p of this.projectiles) {
      p.life += dt;
      p.x += p.vx * dt;
      const defender = this.fighters[0] === p.owner ? this.fighters[1] : this.fighters[0];
      const box = { left: p.x - 26, right: p.x + 26, top: p.y - 22, bottom: p.y + 22 };
      if (boxesOverlap(box, defender.hurtbox()) && !defender.ko && (defender.grounded || !defender.juggled)) {
        const result = defender.takeHit(p.move, p.owner, this.frame);
        this.hitstop = Math.max(this.hitstop, 5);
        this.shake = Math.max(this.shake, 6);
        this.addSparks(p.x, p.y, result.blocked ? '#9fe8ff' : '#ff9a3c', 18);
        const ai = this.fighters.indexOf(p.owner);
        if (!result.blocked) {
          this.combo[ai] = defender.comboTaken;
          this.comboTimer[ai] = 1.1;
          this.addFloater(p.x, p.y - 54, `-${result.damage}`, '#fff3d6');
        }
        this.events.push({ type: result.blocked ? 'block' : 'hit', attacker: p.owner, defender, move: p.move, damage: result.damage });
        p.life = 99;
        if (result.ko) this.finishRound(p.owner);
      }
    }
    // Opposing projectiles cancel each other out.
    for (let i = 0; i < this.projectiles.length; i++) {
      for (let j = i + 1; j < this.projectiles.length; j++) {
        const a = this.projectiles[i];
        const b = this.projectiles[j];
        if (a.owner !== b.owner && Math.abs(a.x - b.x) < 44 && Math.abs(a.y - b.y) < 44) {
          this.addSparks((a.x + b.x) / 2, a.y, '#ffffff', 14);
          a.life = 99;
          b.life = 99;
        }
      }
    }
    this.projectiles = this.projectiles.filter((p) => p.life < 2.4 && p.x > -80 && p.x < 1360);
  }

  pushApart() {
    const [a, b] = this.fighters;
    if (a.ko || b.ko) return;
    const overlap = a.bodyBox().right - b.bodyBox().left;
    const overlapB = b.bodyBox().right - a.bodyBox().left;
    const min = Math.min(overlap, overlapB);
    if (min > 0 && Math.abs(a.y - b.y) < 120) {
      const push = min / 2 + 0.5;
      if (a.x < b.x) { a.x -= push; b.x += push; } else { a.x += push; b.x -= push; }
    }
  }

  finishRound(winnerFighter) {
    if (this.phase !== 'fight') return;
    this.phase = 'roundEnd';
    this.phaseTime = 0;
    this.roundWinner = winnerFighter;
    const idx = this.fighters.indexOf(winnerFighter);
    this.wins[idx] += 1;
    this.slowmo = 0.55;
    this.shake = 12;
    if (!winnerFighter.ko) winnerFighter.state = STATE.WIN;
    this.events.push({ type: 'ko', winner: winnerFighter });
    if (this.wins[idx] >= ROUNDS_TO_WIN) this.winner = winnerFighter;
  }

  /** One fixed 60fps step. intents: [intentP1, intentP2]. */
  step(intents) {
    this.events = [];
    if (this.hitstop > 0) {
      this.hitstop -= 1;
      return;
    }
    const dt = this.slowmo > 0 ? STEP * 0.35 : STEP;
    if (this.slowmo > 0) this.slowmo -= STEP;
    this.frame += 1;
    this.phaseTime += STEP;
    this.shake = Math.max(0, this.shake - STEP * 26);

    for (const s of this.sparks) {
      s.life += STEP;
      s.x += s.vx * STEP;
      s.y += s.vy * STEP;
      s.vy += 900 * STEP;
    }
    this.sparks = this.sparks.filter((s) => s.life < s.maxLife);
    for (const f of this.floaters) { f.life += STEP; f.y -= STEP * 46; }
    this.floaters = this.floaters.filter((f) => f.life < 0.9);
    for (let i = 0; i < 2; i++) {
      this.comboTimer[i] -= STEP;
      if (this.comboTimer[i] <= 0) this.combo[i] = 0;
    }

    if (this.phase === 'intro') {
      if (this.phaseTime >= INTRO_SECONDS) {
        this.phase = 'fight';
        this.phaseTime = 0;
        this.events.push({ type: 'fightStart' });
      }
      return;
    }

    if (this.phase === 'roundEnd') {
      for (const f of this.fighters) f.applyPhysics(dt);
      this.resolveProjectiles(dt);
      if (this.phaseTime >= ROUND_END_SECONDS) {
        if (this.winner) {
          this.phase = 'matchEnd';
          this.phaseTime = 0;
          this.events.push({ type: 'matchEnd', winner: this.winner });
        } else {
          this.round += 1;
          this.startRound();
        }
      }
      return;
    }

    if (this.phase !== 'fight') return;

    this.timer -= STEP;
    const [a, b] = this.fighters;
    a.faceOpponent(b);
    b.faceOpponent(a);
    const stepEvents = [];
    a.step(intents[0], b, dt, stepEvents);
    b.step(intents[1], a, dt, stepEvents);
    for (const e of stepEvents) {
      if (e.type === 'projectile') this.spawnProjectile(e.fighter, e.move);
      else this.events.push(e);
    }
    this.pushApart();
    this.resolveStrike(a, b);
    if (this.phase === 'fight') this.resolveStrike(b, a);
    this.resolveProjectiles(dt);

    if (this.phase === 'fight' && this.timer <= 0) {
      this.timer = 0;
      const winnerFighter = a.hp === b.hp ? a : a.hp > b.hp ? a : b;
      const loser = winnerFighter === a ? b : a;
      loser.hp = Math.min(loser.hp, winnerFighter.hp - 1);
      this.finishRound(winnerFighter);
      this.events.push({ type: 'timeout', winner: winnerFighter });
    }
  }
}
