// SENJA CLASH — the roster: four original archipelago brawlers with distinct
// silhouettes, reach, recovery and damage. Every move carries full frame data
// (startup / active / recovery in 60fps frames) so match-ups can be learned:
// fast keris jabs lose to long spear pokes, slow slams punish whiffed specials,
// and every fighter's unblockable throw punishes a foe who only blocks.

function move(name, kind, startup, active, recovery, range, damage, extra = {}) {
  return {
    name, kind, startup, active, recovery, range, damage,
    hitstun: extra.hitstun ?? 14,
    blockstun: extra.blockstun ?? 9,
    pushback: extra.pushback ?? 260,
    chip: extra.chip ?? Math.max(1, Math.round(damage * 0.12)),
    hitstop: extra.hitstop ?? 4,
    height: extra.height ?? 46,
    lift: extra.lift ?? 0,
    dash: extra.dash ?? 0,
    projectileSpeed: extra.projectileSpeed ?? 0,
    low: extra.low ?? false,
  };
}

export const ROSTER = [
  {
    id: 'nara',
    name: 'NARA',
    title: 'Keris Dancer',
    blurb: 'Fastest feet in the straits. Short reach, blinding recovery.',
    height: 186,
    bulk: 0.86,
    walkSpeed: 330,
    jumpVelocity: -1120,
    maxHp: 940,
    weapon: 'keris',
    hair: 'headband',
    palette: { skin: '#c98a5e', main: '#0f8f7d', accent: '#ffd23e', dark: '#0a4f45', hair: '#241722' },
    moves: {
      light: move('Keris Jab', 'strike', 5, 4, 9, 86, 42, { hitstun: 12, hitstop: 3 }),
      heavy: move('Spiral Slash', 'strike', 13, 6, 22, 104, 96, { hitstun: 20, hitstop: 6, pushback: 380 }),
      special: move('Shadow Step Slash', 'dash', 9, 8, 18, 96, 78, { dash: 520, hitstun: 18 }),
      throw: move('Keris Twist Throw', 'throw', 7, 3, 26, 74, 104, { hitstun: 26, hitstop: 7, pushback: 560 }),
      super: move('Triple Senja Cut', 'dash', 8, 16, 26, 110, 190, { dash: 640, hitstun: 30, hitstop: 9, pushback: 520 }),
    },
  },
  {
    id: 'bara',
    name: 'BARA',
    title: 'Ember Bruiser',
    blurb: 'A walking volcano. Slow, huge, and every hit hurts.',
    height: 204,
    bulk: 1.28,
    walkSpeed: 238,
    jumpVelocity: -980,
    maxHp: 1120,
    weapon: 'fists',
    hair: 'flame',
    palette: { skin: '#a96a42', main: '#c9331f', accent: '#ffb43a', dark: '#5e150c', hair: '#ff7a26' },
    moves: {
      light: move('Ember Palm', 'strike', 8, 4, 13, 92, 58, { hitstun: 15, hitstop: 4 }),
      heavy: move('Caldera Slam', 'strike', 20, 7, 30, 118, 138, { hitstun: 26, hitstop: 8, pushback: 520 }),
      special: move('Fireball', 'projectile', 16, 1, 26, 0, 84, { projectileSpeed: 560, hitstun: 18 }),
      throw: move('Magma Suplex', 'throw', 9, 3, 30, 80, 146, { hitstun: 30, hitstop: 8, pushback: 620 }),
      super: move('Eruption Uppercut', 'upper', 12, 10, 34, 96, 215, { lift: -620, hitstun: 34, hitstop: 10, pushback: 460 }),
    },
  },
  {
    id: 'lintang',
    name: 'LINTANG',
    title: 'Spear of the South Sea',
    blurb: 'Keeps you at spear length. Punishes every step forward.',
    height: 214,
    bulk: 0.94,
    walkSpeed: 282,
    jumpVelocity: -1050,
    maxHp: 980,
    weapon: 'spear',
    hair: 'topknot',
    palette: { skin: '#d9a06b', main: '#5b3bb8', accent: '#c9b8ff', dark: '#2c1c63', hair: '#171126' },
    moves: {
      light: move('Spear Poke', 'strike', 7, 4, 12, 168, 48, { hitstun: 13, hitstop: 3 }),
      heavy: move('Low Sweep', 'strike', 16, 6, 24, 176, 88, { hitstun: 20, hitstop: 6, low: true, pushback: 340 }),
      special: move('Thrown Spear', 'projectile', 15, 1, 24, 0, 76, { projectileSpeed: 760, hitstun: 16 }),
      throw: move('Shaft Trip Throw', 'throw', 8, 3, 28, 82, 116, { hitstun: 28, hitstop: 7, pushback: 580 }),
      super: move('Piercing Comet', 'dash', 10, 12, 28, 180, 175, { dash: 700, hitstun: 28, hitstop: 9 }),
    },
  },
  {
    id: 'ombak',
    name: 'OMBAK',
    title: 'Tide Grappler',
    blurb: 'Waves answer to her. Close in and the tide takes you.',
    height: 196,
    bulk: 1.12,
    walkSpeed: 264,
    jumpVelocity: -1010,
    maxHp: 1060,
    weapon: 'wavecrest',
    hair: 'crest',
    palette: { skin: '#8a5a38', main: '#1769b8', accent: '#9fe8ff', dark: '#0b2f57', hair: '#0e2a3f' },
    moves: {
      light: move('Tide Chop', 'strike', 7, 4, 12, 96, 54, { hitstun: 14, hitstop: 4 }),
      heavy: move('Shoulder Breaker', 'strike', 17, 6, 27, 112, 122, { hitstun: 24, hitstop: 7, pushback: 560 }),
      special: move('Rolling Wave', 'projectile', 15, 1, 25, 0, 80, { projectileSpeed: 500, hitstun: 17, low: true }),
      throw: move('Riptide Slam', 'throw', 8, 4, 27, 88, 138, { hitstun: 30, hitstop: 8, pushback: 600 }),
      super: move('Tidal Grasp', 'dash', 11, 12, 30, 120, 200, { dash: 560, hitstun: 32, hitstop: 10, lift: -420 }),
    },
  },
];

export function fighterById(id) {
  return ROSTER.find((f) => f.id === id) ?? ROSTER[0];
}
