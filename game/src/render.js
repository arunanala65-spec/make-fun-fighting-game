// SENJA CLASH — drawing the stages and the fighters. Everything is canvas
// shapes: two layered archipelago arenas (a sunset temple gate and a moonlit
// shore with lighthouse and palms) that stay darker than the sprites, and
// four fighters told apart by silhouette, weapon and colour, posed
// procedurally for idle, walk, jump, crouch, attacks, throws, block and KO.

import { GROUND_Y, WORLD_H, WORLD_W } from './config.js';
import { STATE } from './fighter.js';

function roundedRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawTempleStage(ctx, t) {
  const sky = ctx.createLinearGradient(0, 0, 0, WORLD_H);
  sky.addColorStop(0, '#2b1b4d');
  sky.addColorStop(0.42, '#7a2d63');
  sky.addColorStop(0.68, '#e05a3a');
  sky.addColorStop(0.82, '#ffb43a');
  sky.addColorStop(1, '#3a1f33');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, WORLD_W, WORLD_H);

  // Sun low over the sea.
  ctx.fillStyle = '#ffd98a';
  ctx.beginPath();
  ctx.arc(640, 468, 74, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,180,58,.35)';
  ctx.beginPath();
  ctx.arc(640, 468, 104, 0, Math.PI * 2);
  ctx.fill();

  // Volcano and island silhouettes.
  ctx.fillStyle = '#4a2450';
  ctx.beginPath();
  ctx.moveTo(60, 500);
  ctx.lineTo(300, 300);
  ctx.lineTo(352, 336);
  ctx.lineTo(560, 500);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#5d2c56';
  ctx.beginPath();
  ctx.moveTo(760, 500);
  ctx.lineTo(980, 356);
  ctx.lineTo(1180, 500);
  ctx.closePath();
  ctx.fill();

  // Sea band with light.
  ctx.fillStyle = '#7a3560';
  ctx.fillRect(0, 492, WORLD_W, 34);
  ctx.fillStyle = 'rgba(255,217,138,.55)';
  for (let i = 0; i < 9; i++) {
    const w = 60 - i * 5;
    ctx.fillRect(640 - w / 2 + Math.sin(t * 1.3 + i) * 6, 496 + i * 3.4, w, 2);
  }

  // Temple gate silhouette framing the arena.
  ctx.fillStyle = '#241226';
  ctx.fillRect(96, 250, 26, 290);
  ctx.fillRect(1158, 250, 26, 290);
  ctx.fillRect(70, 226, 1140, 24);
  ctx.fillRect(110, 262, 1060, 14);
  ctx.beginPath();
  ctx.moveTo(52, 226);
  ctx.lineTo(640, 176);
  ctx.lineTo(1228, 226);
  ctx.lineTo(1228, 242);
  ctx.lineTo(640, 196);
  ctx.lineTo(52, 242);
  ctx.closePath();
  ctx.fill();

  // Hanging lanterns, swaying gently.
  for (let i = 0; i < 7; i++) {
    const x = 190 + i * 150;
    const sway = Math.sin(t * 1.1 + i * 1.7) * 5;
    ctx.strokeStyle = 'rgba(20,8,20,.8)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x, 276);
    ctx.lineTo(x + sway, 300);
    ctx.stroke();
    const glow = ctx.createRadialGradient(x + sway, 312, 2, x + sway, 312, 26);
    glow.addColorStop(0, 'rgba(255,190,80,.9)');
    glow.addColorStop(1, 'rgba(255,140,40,0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(x + sway, 312, 26, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ff9a3c';
    roundedRect(ctx, x + sway - 9, 300, 18, 24, 6);
    ctx.fill();
  }

  // Wooden fighting platform.
  ctx.fillStyle = '#4a2a1e';
  ctx.fillRect(0, GROUND_Y, WORLD_W, WORLD_H - GROUND_Y);
  ctx.fillStyle = '#6b4030';
  ctx.fillRect(0, GROUND_Y, WORLD_W, 14);
  ctx.fillStyle = 'rgba(0,0,0,.28)';
  for (let x = 0; x < WORLD_W; x += 86) ctx.fillRect(x, GROUND_Y, 3, WORLD_H - GROUND_Y);
  ctx.fillStyle = 'rgba(255,180,58,.5)';
  ctx.fillRect(0, GROUND_Y - 2, WORLD_W, 3);
  // Arena ring mark.
  ctx.strokeStyle = 'rgba(255,211,110,.4)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.ellipse(640, GROUND_Y + 58, 330, 30, 0, 0, Math.PI * 2);
  ctx.stroke();

  // Drifting petals / embers.
  ctx.fillStyle = 'rgba(255,170,90,.75)';
  for (let i = 0; i < 22; i++) {
    const x = ((i * 173 + t * 34 * (1 + (i % 3) * 0.3)) % (WORLD_W + 40)) - 20;
    const y = 120 + ((i * 97 + Math.sin(t + i) * 22) % 420);
    ctx.fillRect(x, y, 4, 3);
  }

  // Birds crossing the sunset.
  ctx.strokeStyle = 'rgba(28,10,28,.9)';
  ctx.lineWidth = 4;
  for (let i = 0; i < 5; i++) {
    const bx = ((i * 331 + t * 46) % (WORLD_W + 160)) - 80;
    const by = 120 + i * 26 + Math.sin(t * 2 + i * 2.1) * 8;
    const flap = Math.sin(t * 7 + i * 1.9) * 7;
    ctx.beginPath();
    ctx.moveTo(bx - 19, by + flap);
    ctx.lineTo(bx, by - 4);
    ctx.lineTo(bx + 19, by + flap);
    ctx.stroke();
  }

  // Vines hanging from the gate beam and grass tufts at the platform edge:
  // foreground depth so the arena does not read as one flat backdrop.
  ctx.strokeStyle = 'rgba(16,40,24,.9)';
  ctx.lineWidth = 4;
  for (let i = 0; i < 6; i++) {
    const x = 150 + i * 190;
    const len = 44 + (i % 3) * 18;
    const sway = Math.sin(t * 0.9 + i * 1.4) * 6;
    ctx.beginPath();
    ctx.moveTo(x, 250);
    ctx.quadraticCurveTo(x + sway, 250 + len * 0.6, x + sway * 1.6, 250 + len);
    ctx.stroke();
    ctx.fillStyle = 'rgba(24,64,36,.9)';
    ctx.beginPath();
    ctx.ellipse(x + sway * 1.6, 252 + len, 9, 5, 0.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = 'rgba(12,30,18,.95)';
  ctx.lineWidth = 3;
  for (let i = 0; i < 26; i++) {
    const x = (i * 53) % WORLD_W;
    const hgt = 14 + (i % 4) * 5;
    const sway = Math.sin(t * 1.6 + i) * 3;
    ctx.beginPath();
    ctx.moveTo(x, GROUND_Y + 4);
    ctx.lineTo(x + sway, GROUND_Y + 4 - hgt);
    ctx.moveTo(x + 6, GROUND_Y + 4);
    ctx.lineTo(x + 6 - sway, GROUND_Y + 4 - hgt * 0.7);
    ctx.stroke();
  }
}

function drawShoreStage(ctx, t) {
  const sky = ctx.createLinearGradient(0, 0, 0, WORLD_H);
  sky.addColorStop(0, '#071a33');
  sky.addColorStop(0.45, '#0d3358');
  sky.addColorStop(0.72, '#1769b8');
  sky.addColorStop(0.88, '#3fa9ff');
  sky.addColorStop(1, '#0a2547');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, WORLD_W, WORLD_H);

  // Stars.
  ctx.fillStyle = 'rgba(255,243,214,.85)';
  for (let i = 0; i < 46; i++) {
    const x = (i * 197) % WORLD_W;
    const y = (i * 89) % 300;
    const tw = 0.5 + 0.5 * Math.sin(t * 2 + i);
    ctx.globalAlpha = 0.35 + tw * 0.55;
    ctx.fillRect(x, y, 3, 3);
  }
  ctx.globalAlpha = 1;

  // Full moon with halo.
  const halo = ctx.createRadialGradient(1010, 150, 10, 1010, 150, 130);
  halo.addColorStop(0, 'rgba(220,240,255,.5)');
  halo.addColorStop(1, 'rgba(220,240,255,0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(1010, 150, 130, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#eef6ff';
  ctx.beginPath();
  ctx.arc(1010, 150, 58, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(160,190,220,.5)';
  ctx.beginPath();
  ctx.arc(990, 136, 10, 0, Math.PI * 2);
  ctx.arc(1030, 166, 7, 0, Math.PI * 2);
  ctx.fill();

  // Distant headland and a lighthouse beam sweeping the water.
  ctx.fillStyle = '#0a2c4d';
  ctx.beginPath();
  ctx.moveTo(0, 500);
  ctx.lineTo(240, 392);
  ctx.lineTo(430, 500);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#0d3a63';
  ctx.fillRect(196, 316, 26, 92);
  ctx.fillStyle = '#ffd23e';
  ctx.fillRect(196, 316, 26, 10);
  const beamAngle = Math.sin(t * 0.6) * 0.5 + 0.25;
  ctx.save();
  ctx.translate(209, 322);
  ctx.rotate(beamAngle);
  const beam = ctx.createLinearGradient(0, 0, 520, 0);
  beam.addColorStop(0, 'rgba(255,230,160,.4)');
  beam.addColorStop(1, 'rgba(255,230,160,0)');
  ctx.fillStyle = beam;
  ctx.beginPath();
  ctx.moveTo(0, -6);
  ctx.lineTo(520, -34);
  ctx.lineTo(520, 34);
  ctx.lineTo(0, 6);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Sea with moon glitter and rolling wave crests.
  ctx.fillStyle = '#0e4a7d';
  ctx.fillRect(0, 492, WORLD_W, 40);
  ctx.fillStyle = 'rgba(238,246,255,.6)';
  for (let i = 0; i < 10; i++) {
    const w = 84 - i * 6;
    ctx.fillRect(1010 - w / 2 + Math.sin(t * 1.6 + i * 1.3) * 8, 496 + i * 3.6, w, 2);
  }
  ctx.strokeStyle = 'rgba(159,232,255,.75)';
  ctx.lineWidth = 3;
  for (let row = 0; row < 2; row++) {
    ctx.beginPath();
    for (let x = 0; x <= WORLD_W; x += 32) {
      const y = 512 + row * 16 + Math.sin(x * 0.02 + t * 2.2 + row * 1.7) * 4;
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }

  // Palm silhouettes framing the arena.
  const palm = (x, flip) => {
    ctx.strokeStyle = '#06182c';
    ctx.lineWidth = 15;
    ctx.beginPath();
    ctx.moveTo(x, GROUND_Y);
    ctx.quadraticCurveTo(x + flip * 26, 430, x + flip * 66, 318);
    ctx.stroke();
    ctx.lineWidth = 7;
    for (let i = 0; i < 6; i++) {
      const a = -0.4 + i * 0.42;
      const sway = Math.sin(t * 1.3 + i) * 6;
      ctx.beginPath();
      ctx.moveTo(x + flip * 66, 318);
      ctx.quadraticCurveTo(
        x + flip * 66 + Math.cos(a) * flip * 70,
        318 + Math.sin(a) * 40 - 26,
        x + flip * 66 + Math.cos(a) * flip * 128,
        318 + Math.sin(a) * 66 + 18 + sway,
      );
      ctx.stroke();
    }
  };
  palm(64, 1);
  palm(1216, -1);

  // Sand fighting platform with a woven mat ring.
  ctx.fillStyle = '#8a6b42';
  ctx.fillRect(0, GROUND_Y, WORLD_W, WORLD_H - GROUND_Y);
  ctx.fillStyle = '#a8875a';
  ctx.fillRect(0, GROUND_Y, WORLD_W, 14);
  ctx.fillStyle = 'rgba(20,40,60,.22)';
  for (let x = 0; x < WORLD_W; x += 72) ctx.fillRect(x, GROUND_Y, 3, WORLD_H - GROUND_Y);
  ctx.fillStyle = 'rgba(159,232,255,.55)';
  ctx.fillRect(0, GROUND_Y - 2, WORLD_W, 3);
  ctx.strokeStyle = 'rgba(255,243,214,.45)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.ellipse(640, GROUND_Y + 58, 330, 30, 0, 0, Math.PI * 2);
  ctx.stroke();

  // Fireflies.
  for (let i = 0; i < 16; i++) {
    const x = ((i * 211 + Math.sin(t * 0.7 + i * 2.4) * 60 + WORLD_W) % WORLD_W);
    const y = 360 + ((i * 67 + Math.cos(t * 0.9 + i) * 30) % 200);
    ctx.fillStyle = `rgba(255,240,150,${0.35 + 0.4 * (0.5 + 0.5 * Math.sin(t * 3 + i * 1.7))})`;
    ctx.beginPath();
    ctx.arc(x, y, 3, 0, Math.PI * 2);
    ctx.fill();
  }

  // A fishing boat silhouette riding the swell, and rocks in the shallows.
  const boatY = 500 + Math.sin(t * 1.4) * 3;
  ctx.fillStyle = '#06182c';
  ctx.beginPath();
  ctx.moveTo(560, boatY);
  ctx.lineTo(700, boatY);
  ctx.lineTo(676, boatY + 18);
  ctx.lineTo(584, boatY + 18);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(626, boatY - 44, 4, 44);
  ctx.beginPath();
  ctx.moveTo(630, boatY - 44);
  ctx.lineTo(630, boatY - 4);
  ctx.lineTo(662, boatY - 4);
  ctx.closePath();
  ctx.fillStyle = 'rgba(220,235,250,.85)';
  ctx.fill();
  ctx.fillStyle = '#0a2547';
  for (const [rx, rw] of [[120, 70], [1060, 90], [420, 44]]) {
    ctx.beginPath();
    ctx.ellipse(rx, GROUND_Y - 2, rw / 2, 12, 0, Math.PI, Math.PI * 2);
    ctx.fill();
  }
}

/** Draw the chosen arena: 'senja' temple gate at sunset, 'ombak' moonlit shore. */
export function drawStage(ctx, t, stageId = 'senja') {
  if (stageId === 'ombak') drawShoreStage(ctx, t);
  else drawTempleStage(ctx, t);
}

function drawWeapon(ctx, fighter, handX, handY, pose) {
  const f = fighter.facing;
  const pal = fighter.def.palette;
  ctx.save();
  ctx.translate(handX, handY);
  if (fighter.def.weapon === 'keris') {
    ctx.rotate(f * pose.weaponAngle);
    ctx.fillStyle = '#d9d9e6';
    ctx.beginPath();
    ctx.moveTo(0, -4);
    ctx.lineTo(f * 30, -7);
    ctx.lineTo(f * 44, 0);
    ctx.lineTo(f * 30, 7);
    ctx.lineTo(0, 4);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = pal.accent;
    ctx.fillRect(f > 0 ? -8 : 0, -3, 8, 6);
  } else if (fighter.def.weapon === 'spear') {
    ctx.rotate(f * pose.weaponAngle);
    ctx.strokeStyle = '#8a5a30';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(-f * 44, 0);
    ctx.lineTo(f * 118, 0);
    ctx.stroke();
    ctx.fillStyle = '#e6e6f2';
    ctx.beginPath();
    ctx.moveTo(f * 118, -7);
    ctx.lineTo(f * 150, 0);
    ctx.lineTo(f * 118, 7);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = pal.accent;
    ctx.fillRect(f > 0 ? 100 : -112, -8, 12, 16);
  } else if (fighter.def.weapon === 'fists') {
    ctx.fillStyle = pal.accent;
    ctx.beginPath();
    ctx.arc(0, 0, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = pal.dark;
    ctx.lineWidth = 3;
    ctx.stroke();
  } else if (fighter.def.weapon === 'wavecrest') {
    ctx.strokeStyle = pal.accent;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(f * 6, -2, 14, Math.PI * 0.9, Math.PI * 2.05);
    ctx.stroke();
  }
  ctx.restore();
}

/** Pose numbers for the current state: limb angles, lean, weapon angle. */
function poseFor(fighter, t) {
  const pose = { lean: 0, armFront: -0.5, armBack: 0.4, legFront: 0.25, legBack: -0.25, crouch: 0, weaponAngle: -0.15, armExtend: 0 };
  const phase = fighter.attackPhase();
  if (fighter.state === STATE.IDLE) {
    const bob = Math.sin(t * 4 + fighter.x * 0.01) * 0.06;
    pose.armFront = -0.55 + bob;
    pose.armBack = 0.45 - bob;
  } else if (fighter.state === STATE.WALK) {
    const s = Math.sin(fighter.walkCycle);
    pose.legFront = s * 0.55;
    pose.legBack = -s * 0.55;
    pose.armFront = -0.5 - s * 0.3;
    pose.armBack = 0.45 + s * 0.3;
  } else if (fighter.state === STATE.JUMP || !fighter.grounded) {
    pose.legFront = 0.7;
    pose.legBack = -0.5;
    pose.armFront = -1.1;
    pose.armBack = 0.9;
  } else if (fighter.state === STATE.CROUCH) {
    pose.crouch = 1;
    pose.legFront = 0.9;
    pose.legBack = -0.7;
  } else if (fighter.state === STATE.HITSTUN) {
    pose.lean = -0.28;
    pose.armFront = 0.7;
    pose.armBack = 1.0;
  } else if (fighter.state === STATE.BLOCKSTUN || fighter.blocking) {
    pose.armFront = -1.25;
    pose.armBack = -1.05;
    pose.lean = -0.08;
  } else if (fighter.state === STATE.ATTACK && fighter.attack) {
    const m = fighter.attack.move;
    const p = phase === 'startup' ? 0.25 : phase === 'active' ? 1 : 0.45;
    pose.armExtend = p;
    if (m.kind === 'throw') {
      // Both arms reach out to grab: reads as a throw, not a strike.
      pose.armFront = -1.3 * p - 0.2;
      pose.armBack = -1.15 * p - 0.2;
      pose.lean = 0.26 * p;
    } else if (m.low) {
      pose.crouch = 0.75;
      pose.legFront = 1.25 * p + 0.2;
      pose.lean = 0.18;
    } else if (m.kind === 'upper') {
      pose.armFront = -2.2 * p;
      pose.lean = 0.12;
    } else if (m.kind === 'projectile') {
      pose.armFront = -1.35;
      pose.armBack = -1.2;
    } else {
      pose.armFront = -1.45 * p - 0.2;
      pose.lean = 0.2 * p;
    }
    pose.weaponAngle = m.low ? 0.35 : -0.1 - 0.5 * p;
  } else if (fighter.state === STATE.WIN) {
    pose.armFront = -2.6;
    pose.armBack = -2.4;
  }
  return pose;
}

export function drawFighter(ctx, fighter, t, scaleMul = 1) {
  const def = fighter.def;
  const pal = def.palette;
  const f = fighter.facing;
  const h = def.height;
  const bulk = def.bulk;
  const pose = poseFor(fighter, t);
  const crouchDrop = pose.crouch * h * 0.3;
  const ko = fighter.state === STATE.KO;

  // Ground shadow.
  const airH = Math.max(0, 604 - fighter.y);
  ctx.fillStyle = 'rgba(10,4,14,.42)';
  ctx.beginPath();
  ctx.ellipse(fighter.x, 610, 52 * bulk * (1 - Math.min(0.5, airH / 700)), 10, 0, 0, Math.PI * 2);
  ctx.fill();

  const SCALE = 1.26 * scaleMul;
  ctx.save();
  ctx.translate(fighter.x, fighter.y);
  if (ko) {
    ctx.rotate(f * -1.35);
    ctx.translate(0, -14);
  }
  ctx.scale(f * SCALE, SCALE);
  ctx.rotate(pose.lean * 0.4);

  const hipY = -h * 0.46 + crouchDrop;
  const shoulderY = -h * 0.78 + crouchDrop;
  const headY = -h * 0.92 + crouchDrop;

  const limb = (x1, y1, x2, y2, width, color) => {
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
  };

  // Back leg + back arm (darker, behind the torso).
  const legLen = h * 0.46 - crouchDrop * 0.7;
  const backFoot = { x: -6 + Math.sin(pose.legBack) * legLen, y: hipY + Math.cos(pose.legBack) * legLen };
  limb(-6, hipY, backFoot.x, backFoot.y, 24 * bulk, pal.dark);
  ctx.fillStyle = pal.accent;
  ctx.fillRect(backFoot.x - 4, backFoot.y - 3, 16, 7);
  const armLen = h * 0.34;
  const backHand = { x: -8 + Math.sin(pose.armBack) * armLen * -1, y: shoulderY + Math.cos(pose.armBack) * armLen };
  limb(-10 * bulk, shoulderY + 6, backHand.x, backHand.y, 17 * bulk, pal.dark);

  // Torso: shaded main colour with a dark outline and a rim-light edge so
  // the fighter reads as a solid body, not a stick figure, at thumbnail size.
  const torsoGrad = ctx.createLinearGradient(-28 * bulk, shoulderY, 28 * bulk, hipY);
  torsoGrad.addColorStop(0, pal.main);
  torsoGrad.addColorStop(1, pal.dark);
  ctx.fillStyle = torsoGrad;
  ctx.strokeStyle = '#160a1c';
  ctx.lineWidth = 4;
  roundedRect(ctx, -28 * bulk, shoulderY, 56 * bulk, hipY - shoulderY + 14, 12);
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,.55)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-24 * bulk, shoulderY + 4);
  ctx.lineTo(20 * bulk, shoulderY + 4);
  ctx.stroke();
  // Sash / belt in accent colour.
  ctx.fillStyle = pal.accent;
  ctx.fillRect(-28 * bulk, hipY - 4, 56 * bulk, 10);
  ctx.fillRect(6 * bulk, hipY + 4, 9, 22);
  // Chest trim + front shoulder pad: costume detail that survives thumbnails.
  ctx.fillRect(-28 * bulk, shoulderY + 8, 56 * bulk, 6);
  ctx.beginPath();
  ctx.arc(16 * bulk, shoulderY + 8, 11 * bulk, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#160a1c';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Front leg.
  const frontFoot = { x: 7 + Math.sin(pose.legFront) * legLen, y: hipY + Math.cos(pose.legFront) * legLen };
  limb(7, hipY, frontFoot.x, frontFoot.y, 25 * bulk, pal.dark);
  ctx.fillStyle = pal.accent;
  ctx.fillRect(frontFoot.x - 4, frontFoot.y - 3, 17, 7);
  // Front arm, extended on attacks.
  const reach = armLen * (1 + pose.armExtend * 0.42);
  const frontHand = { x: 14 * bulk + Math.sin(-pose.armFront) * reach * 0.82 + pose.armExtend * 12, y: shoulderY + Math.cos(pose.armFront) * reach * 0.72 };
  limb(14 * bulk, shoulderY + 6, frontHand.x, frontHand.y, 17 * bulk, pal.skin);
  ctx.fillStyle = pal.skin;
  ctx.beginPath();
  ctx.arc(frontHand.x, frontHand.y, 9 * bulk, 0, Math.PI * 2);
  ctx.fill();

  // Head with hair / headgear per fighter.
  ctx.fillStyle = pal.skin;
  ctx.strokeStyle = '#160a1c';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(2, headY, 20 * Math.min(1.15, bulk), 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  // Eye, brow and mouth: a face, not a blank oval.
  ctx.fillStyle = '#160a1c';
  ctx.fillRect(9, headY - 3, 5, 4);
  ctx.fillRect(7, headY - 9, 9, 3);
  ctx.fillRect(10, headY + 7, 7, 3);
  if (def.hair === 'headband') {
    ctx.fillStyle = pal.accent;
    ctx.fillRect(-15, headY - 13, 34, 8);
    ctx.fillRect(-24, headY - 10, 10, 26);
    ctx.fillRect(-20, headY - 8, 8, 20);
  } else if (def.hair === 'flame') {
    ctx.fillStyle = pal.hair;
    for (let i = 0; i < 5; i++) {
      ctx.beginPath();
      const x = -14 + i * 7;
      ctx.moveTo(x, headY - 10);
      ctx.lineTo(x + 3, headY - 26 - (i % 2) * 7);
      ctx.lineTo(x + 7, headY - 10);
      ctx.closePath();
      ctx.fill();
    }
  } else if (def.hair === 'topknot') {
    ctx.fillStyle = pal.hair;
    ctx.beginPath();
    ctx.arc(0, headY - 19, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(-16, headY - 12, 34, 6);
  } else if (def.hair === 'crest') {
    ctx.strokeStyle = pal.accent;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(0, headY - 8, 19, Math.PI * 1.05, Math.PI * 1.95);
    ctx.stroke();
    ctx.fillStyle = pal.hair;
    ctx.fillRect(-16, headY - 14, 34, 7);
  }

  ctx.restore();

  // Weapon drawn un-flipped at the front hand's world position.
  const worldHandX = fighter.x + f * frontHand.x * SCALE;
  const worldHandY = fighter.y + frontHand.y * SCALE;
  if (!ko) drawWeapon(ctx, fighter, worldHandX, worldHandY, pose);

  // Attack swoosh: a bright arc on active frames so a strike reads in a
  // still screenshot, not only in motion.
  if (!ko && fighter.state === STATE.ATTACK && fighter.attack && fighter.attackPhase() === 'active') {
    const m = fighter.attack.move;
    const reachPx = (m.range || 90) * SCALE * 0.92;
    const cy = fighter.y - h * 0.58;
    ctx.strokeStyle = m.kind === 'throw' ? 'rgba(159,232,255,.8)' : 'rgba(255,243,214,.75)';
    ctx.lineWidth = 11;
    ctx.lineCap = 'round';
    ctx.beginPath();
    if (f > 0) ctx.arc(fighter.x, cy, reachPx, -0.85, 0.75);
    else ctx.arc(fighter.x, cy, reachPx, Math.PI - 0.75, Math.PI + 0.85);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,.45)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    if (f > 0) ctx.arc(fighter.x, cy, reachPx + 12, -0.6, 0.5);
    else ctx.arc(fighter.x, cy, reachPx + 12, Math.PI - 0.5, Math.PI + 0.6);
    ctx.stroke();
  }

  // Block shield: a bright arc that reads instantly at thumbnail size.
  if (fighter.blocking || fighter.state === STATE.BLOCKSTUN) {
    ctx.strokeStyle = 'rgba(159,232,255,.95)';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.arc(fighter.x + f * 30, fighter.y - h * 0.55, 62, f > 0 ? -1.15 : Math.PI - 1.15, f > 0 ? 1.15 : Math.PI + 1.15);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,.5)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(fighter.x + f * 30, fighter.y - h * 0.55, 70, f > 0 ? -0.9 : Math.PI - 0.9, f > 0 ? 0.9 : Math.PI + 0.9);
    ctx.stroke();
  }

  // Super aura while a super move is active.
  if (fighter.state === STATE.ATTACK && fighter.attack && fighter.attack.key === 'super') {
    ctx.strokeStyle = 'rgba(255,180,58,.8)';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.ellipse(fighter.x, fighter.y - h * 0.5, 58 * bulk, h * 0.56, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
}

export function drawProjectile(ctx, p, t) {
  ctx.save();
  ctx.translate(p.x, p.y);
  if (p.kind === 'bara') {
    const r = 24 + Math.sin(t * 22) * 4;
    const grad = ctx.createRadialGradient(0, 0, 2, 0, 0, r);
    grad.addColorStop(0, '#fff3b0');
    grad.addColorStop(0.55, '#ff8a3c');
    grad.addColorStop(1, 'rgba(255,60,20,0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fill();
  } else if (p.kind === 'lintang') {
    const dir = Math.sign(p.vx) || 1;
    ctx.scale(dir, 1);
    ctx.strokeStyle = '#8a5a30';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(-70, 0);
    ctx.lineTo(52, 0);
    ctx.stroke();
    ctx.fillStyle = '#e6e6f2';
    ctx.beginPath();
    ctx.moveTo(52, -8);
    ctx.lineTo(86, 0);
    ctx.lineTo(52, 8);
    ctx.closePath();
    ctx.fill();
  } else if (p.kind === 'ombak') {
    ctx.strokeStyle = '#9fe8ff';
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.arc(0, 6, 26, Math.PI * 1.05, Math.PI * 1.95);
    ctx.stroke();
    ctx.strokeStyle = '#3fa9ff';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(0, 10, 18, Math.PI * 1.1, Math.PI * 1.9);
    ctx.stroke();
  } else {
    ctx.fillStyle = '#1fd6c1';
    ctx.beginPath();
    ctx.arc(0, 0, 18, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function drawSparks(ctx, sparks) {
  // Streaks along each spark's velocity: impact energy, not confetti squares.
  ctx.lineCap = 'round';
  for (const s of sparks) {
    const alpha = 1 - s.life / s.maxLife;
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = s.color;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(s.x - s.vx * 0.03, s.y - s.vy * 0.03);
    ctx.lineTo(s.x, s.y);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
}

export function drawFloaters(ctx, floaters) {
  ctx.font = 'bold 26px system-ui, sans-serif';
  ctx.textAlign = 'center';
  for (const f of floaters) {
    ctx.globalAlpha = 1 - f.life / 0.9;
    ctx.strokeStyle = '#160a1c';
    ctx.lineWidth = 5;
    ctx.strokeText(f.text, f.x, f.y);
    ctx.fillStyle = f.color;
    ctx.fillText(f.text, f.x, f.y);
  }
  ctx.globalAlpha = 1;
}
