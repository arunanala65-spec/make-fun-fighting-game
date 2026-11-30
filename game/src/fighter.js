// SENJA CLASH — one fighter: movement, jumping, blocking, attack frame data,
// hitstun / blockstun and knockback. Pure logic (no DOM), stepped at 60fps
// by match.js, so the same code runs in the browser and in headless tests.

import { GRAVITY, GROUND_Y, STAGE_LEFT, STAGE_RIGHT } from './config.js';

export const STATE = {
  IDLE: 'idle',
  WALK: 'walk',
  JUMP: 'jump',
  CROUCH: 'crouch',
  ATTACK: 'attack',
  HITSTUN: 'hitstun',
  BLOCKSTUN: 'blockstun',
  KO: 'ko',
  WIN: 'win',
};

let nextAttackId = 1;

export class Fighter {
  constructor(def, startX, facing) {
    this.def = def;
    this.reset(startX, facing);
  }

  reset(startX, facing) {
    this.x = startX;
    this.y = GROUND_Y;
    this.vx = 0;
    this.vy = 0;
    this.facing = facing;
    this.hp = this.def.maxHp;
    this.displayHp = this.def.maxHp;
    this.meter = 0;
    this.state = STATE.IDLE;
    this.stateFrames = 0;
    this.attack = null;
    this.attackId = 0;
    this.attackConnected = false;
    this.stunFrames = 0;
    this.blocking = false;
    this.crouching = false;
    this.walkCycle = 0;
    this.comboTaken = 0;
    this.lastHitFrame = -999;
    this.juggled = false;
  }

  get grounded() {
    return this.y >= GROUND_Y - 0.5;
  }

  get busy() {
    return this.state === STATE.ATTACK || this.state === STATE.HITSTUN || this.state === STATE.BLOCKSTUN;
  }

  get ko() {
    return this.hp <= 0;
  }

  /** Body box used for pushing the two fighters apart. */
  bodyBox() {
    const half = 34 * this.def.bulk;
    return { left: this.x - half, right: this.x + half, top: this.y - this.def.height, bottom: this.y };
  }

  /** Hurtbox: where incoming attacks can land. Crouching lowers it. */
  hurtbox() {
    const half = 30 * this.def.bulk;
    const top = this.crouching && this.grounded ? this.y - this.def.height * 0.62 : this.y - this.def.height;
    return { left: this.x - half, right: this.x + half, top, bottom: this.y };
  }

  /** Active hitbox of the current attack, or null outside active frames. */
  hitbox() {
    if (this.state !== STATE.ATTACK || !this.attack) return null;
    const m = this.attack.move;
    if (this.stateFrames < m.startup || this.stateFrames >= m.startup + m.active) return null;
    if (m.kind === 'projectile') return null;
    const reach = m.range;
    const front = this.x + this.facing * reach;
    const back = this.x + this.facing * 20;
    const midY = m.low ? this.y - 34 : this.y - this.def.height * 0.58;
    return {
      left: Math.min(back, front),
      right: Math.max(back, front),
      top: midY - m.height / 2,
      bottom: midY + m.height / 2,
    };
  }

  attackPhase() {
    if (this.state !== STATE.ATTACK || !this.attack) return null;
    const m = this.attack.move;
    if (this.stateFrames < m.startup) return 'startup';
    if (this.stateFrames < m.startup + m.active) return 'active';
    return 'recovery';
  }

  startAttack(moveKey) {
    const move = this.def.moves[moveKey];
    if (!move || this.busy || this.ko) return false;
    this.state = STATE.ATTACK;
    this.stateFrames = 0;
    this.attack = { key: moveKey, move };
    this.attackId = nextAttackId++;
    this.attackConnected = false;
    if (move.kind === 'dash') this.vx = this.facing * move.dash;
    return true;
  }

  /** Holding away from the opponent while grounded and free = block. */
  updateBlocking(intent, opponent) {
    const away = opponent.x > this.x ? intent.left : intent.right;
    this.blocking = Boolean(away) && this.grounded && !this.busy && !this.ko;
    this.crouching = Boolean(intent.crouch) && this.grounded && !this.busy && !this.ko;
  }

  takeHit(move, attacker, frameNow) {
    // Throws beat block outright: holding away is not a defence up close.
    const blocked = move.kind !== 'throw' && this.blocking && (!move.low || this.crouching);
    let damage = blocked ? move.chip : move.damage;
    // Juggle: one extra hit may land on an airborne fighter already in
    // hitstun, at reduced damage, before they touch the ground again.
    const juggleHit = !blocked && !this.grounded && this.state === STATE.HITSTUN;
    if (juggleHit) {
      damage = Math.round(damage * 0.6);
      this.juggled = true;
      this.vy = -340;
    }
    this.hp = Math.max(0, this.hp - damage);
    this.vx = attacker.facing * move.pushback * (blocked ? 0.55 : 1);
    if (move.kind === 'throw' && !blocked) this.vy = -420;
    if (move.lift && !blocked) this.vy = move.lift;
    this.attack = null;
    if (this.ko) {
      this.state = STATE.KO;
      this.stateFrames = 0;
      this.vy = Math.min(this.vy, -260);
    } else {
      this.state = blocked ? STATE.BLOCKSTUN : STATE.HITSTUN;
      this.stunFrames = blocked ? move.blockstun : move.hitstun;
      this.stateFrames = 0;
    }
    if (!blocked) {
      this.comboTaken = frameNow - this.lastHitFrame < 70 ? this.comboTaken + 1 : 1;
      this.lastHitFrame = frameNow;
    }
    this.meter = Math.min(100, this.meter + damage * 0.09);
    attacker.meter = Math.min(100, attacker.meter + damage * 0.14);
    return { blocked, damage, ko: this.ko };
  }

  /** Advance one fixed step. intent: {left,right,jump,crouch,light,heavy,special,super} */
  step(intent, opponent, dt, events) {
    this.stateFrames += 1;
    if (this.displayHp > this.hp) this.displayHp = Math.max(this.hp, this.displayHp - dt * 260);

    if (this.state === STATE.KO || this.state === STATE.WIN) {
      this.applyPhysics(dt);
      return;
    }

    if (this.state === STATE.HITSTUN || this.state === STATE.BLOCKSTUN) {
      if (this.stateFrames >= this.stunFrames) {
        this.state = STATE.IDLE;
        this.stateFrames = 0;
      }
      this.applyPhysics(dt);
      return;
    }

    if (this.state === STATE.ATTACK) {
      const m = this.attack.move;
      const total = m.startup + m.active + m.recovery;
      if (m.kind === 'projectile' && this.stateFrames === m.startup) {
        events.push({ type: 'projectile', fighter: this, move: m });
      }
      if (m.kind === 'dash' && this.stateFrames >= m.startup + m.active) {
        this.vx *= 0.8;
      }
      if (this.stateFrames >= total) {
        this.state = STATE.IDLE;
        this.stateFrames = 0;
        this.attack = null;
      }
      this.applyPhysics(dt);
      return;
    }

    this.updateBlocking(intent, opponent);

    if (intent.super && this.meter >= 100) {
      this.meter = 0;
      this.startAttack('super');
      events.push({ type: 'super', fighter: this });
    } else if (intent.throw) this.startAttack('throw');
    else if (intent.special) this.startAttack('special');
    else if (intent.heavy) this.startAttack('heavy');
    else if (intent.light) this.startAttack('light');

    if (this.state !== STATE.ATTACK) {
      const dir = (intent.right ? 1 : 0) - (intent.left ? 1 : 0);
      if (this.grounded && intent.jump && !this.crouching) {
        this.vy = this.def.jumpVelocity;
        this.vx = dir * this.def.walkSpeed * 0.9;
        this.state = STATE.JUMP;
        events.push({ type: 'jump', fighter: this });
      } else if (this.grounded) {
        this.vx = this.crouching || this.blocking ? 0 : dir * this.def.walkSpeed;
        this.state = this.crouching ? STATE.CROUCH : dir !== 0 ? STATE.WALK : STATE.IDLE;
        if (dir !== 0) this.walkCycle += dt * 9;
      }
    }
    this.applyPhysics(dt);
  }

  applyPhysics(dt) {
    if (!this.grounded || this.vy < 0) {
      this.vy += GRAVITY * dt;
      this.y += this.vy * dt;
      if (this.y >= GROUND_Y) {
        this.y = GROUND_Y;
        this.vy = 0;
        this.juggled = false;
        if (this.state === STATE.JUMP) this.state = STATE.IDLE;
      }
    }
    this.x += this.vx * dt;
    if (this.grounded && this.state !== STATE.ATTACK) this.vx *= 0.72;
    if (this.grounded && (this.state === STATE.HITSTUN || this.state === STATE.BLOCKSTUN)) this.vx *= 0.82;
    this.x = Math.min(STAGE_RIGHT, Math.max(STAGE_LEFT, this.x));
  }

  faceOpponent(opponent) {
    if (this.state === STATE.ATTACK || this.state === STATE.KO) return;
    if (opponent.x > this.x + 4) this.facing = 1;
    else if (opponent.x < this.x - 4) this.facing = -1;
  }
}

export function boxesOverlap(a, b) {
  return a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
}
