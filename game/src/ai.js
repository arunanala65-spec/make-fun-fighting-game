// SENJA CLASH — the CPU opponent: a spacing-and-reaction controller that
// walks into its own best range, blocks with difficulty-based reliability,
// anti-airs jumps, throws projectiles from distance and spends a full
// super meter. It produces the same intent shape a human player's keys do.

import { STATE } from './fighter.js';

export const DIFFICULTIES = {
  easy: { label: 'EASY', reaction: 26, blockChance: 0.25, aggression: 0.45, mistake: 0.3 },
  normal: { label: 'NORMAL', reaction: 15, blockChance: 0.55, aggression: 0.7, mistake: 0.15 },
  hard: { label: 'HARD', reaction: 8, blockChance: 0.82, aggression: 0.92, mistake: 0.05 },
};

export class CPUController {
  constructor(difficultyKey = 'normal', rng = Math.random) {
    this.difficulty = DIFFICULTIES[difficultyKey] ?? DIFFICULTIES.normal;
    this.rng = rng;
    this.thinkFrames = 0;
    this.plan = 'approach';
    this.planFrames = 0;
  }

  blankIntent() {
    return { left: false, right: false, jump: false, crouch: false, light: false, heavy: false, special: false, throw: false, super: false };
  }

  /** Decide this frame's intent for `me` against `foe`. */
  intent(me, foe) {
    const intent = this.blankIntent();
    if (me.ko || me.busy) return intent;
    const d = this.difficulty;
    const distance = Math.abs(foe.x - me.x);
    const toward = foe.x > me.x ? 'right' : 'left';
    const away = foe.x > me.x ? 'left' : 'right';

    this.thinkFrames -= 1;
    if (this.thinkFrames <= 0) {
      this.thinkFrames = d.reaction;
      this.plan = this.choosePlan(me, foe, distance);
      this.planFrames = 0;
    }
    this.planFrames += 1;

    // Reactive block: an incoming active attack or projectile in range.
    const foeAttacking = foe.state === STATE.ATTACK && foe.attackPhase() === 'active';
    if ((foeAttacking && distance < 240) || foe.state === STATE.ATTACK) {
      if (this.rng() < d.blockChance) {
        intent[away] = true;
        if (foe.attack && foe.attack.move.low) intent.crouch = true;
        return intent;
      }
    }

    switch (this.plan) {
      case 'approach':
        intent[toward] = true;
        break;
      case 'retreat':
        intent[away] = true;
        break;
      case 'jumpIn':
        intent[toward] = true;
        if (this.planFrames === 1) intent.jump = true;
        break;
      case 'light':
        if (this.planFrames === 1) intent.light = true;
        break;
      case 'heavy':
        if (this.planFrames === 1) intent.heavy = true;
        break;
      case 'special':
        if (this.planFrames === 1) intent.special = true;
        break;
      case 'throw':
        if (this.planFrames === 1) intent.throw = true;
        break;
      case 'super':
        if (this.planFrames === 1) intent.super = true;
        break;
      case 'crouch':
        intent.crouch = true;
        break;
      default:
        break;
    }
    return intent;
  }

  choosePlan(me, foe, distance) {
    const d = this.difficulty;
    const moves = me.def.moves;
    if (this.rng() < d.mistake) return this.rng() < 0.5 ? 'approach' : 'retreat';
    if (me.meter >= 100 && distance < moves.super.range + 130 && this.rng() < 0.8) return 'super';
    // Throws punish a foe who only blocks: grab them when point-blank.
    if (foe.grounded && distance <= moves.throw.range + 30 && this.rng() < 0.3 * d.aggression + 0.12) return 'throw';
    if (!foe.grounded && distance < 260 && this.rng() < d.aggression) return 'heavy';
    if (distance <= moves.light.range + 46) {
      const roll = this.rng();
      if (roll < 0.45 * d.aggression + 0.2) return 'light';
      if (roll < 0.75) return 'heavy';
      return 'retreat';
    }
    if (distance <= moves.heavy.range + 60 && this.rng() < d.aggression) return 'heavy';
    if (moves.special.kind === 'projectile' && distance > 320 && this.rng() < 0.55 * d.aggression + 0.15) return 'special';
    if (moves.special.kind === 'dash' && distance > 180 && distance < 420 && this.rng() < 0.4 * d.aggression) return 'special';
    if (distance > 460 && this.rng() < 0.25) return 'jumpIn';
    if (me.hp < me.def.maxHp * 0.3 && this.rng() < 0.3) return 'retreat';
    return 'approach';
  }
}
