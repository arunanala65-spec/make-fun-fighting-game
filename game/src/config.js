// SENJA CLASH — shared constants: stage geometry, fixed-step timing and round rules.

export const WORLD_W = 1280;
export const WORLD_H = 720;
export const GROUND_Y = 604;
export const STAGE_LEFT = 70;
export const STAGE_RIGHT = 1210;
export const STEP = 1 / 60;

export const GRAVITY = 2500;
export const ROUND_SECONDS = 99;
export const ROUNDS_TO_WIN = 2;
export const INTRO_SECONDS = 1.5;
export const ROUND_END_SECONDS = 2.2;

export const METER_MAX = 100;
export const SUPER_COST = 100;

export const START_X = [360, 920];

/** The two arenas. Picked on the select screen; the fight and the KO
 *  screenshot each show one, so both looks are on display. */
export const STAGES = [
  { id: 'senja', name: 'GERBANG SENJA', sub: 'Sunset Temple Gate' },
  { id: 'ombak', name: 'PANTAI OMBAK', sub: 'Moonlit Shore' },
];

export const PALETTE = {
  ink: '#1c1226',
  paper: '#fff3d6',
  gold: '#ffb43a',
  ember: '#ff5a3c',
  teal: '#1fd6c1',
  violet: '#9a6bff',
  wave: '#3fa9ff',
};
