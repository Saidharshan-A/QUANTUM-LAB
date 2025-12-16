import path from 'node:path';

export const PLANCK_REDUCED = 1.054e-34; // J·s
export const ELECTRON_MASS = 9.11e-31; // kg
export const ELEMENTARY_CHARGE = 1.602176634e-19; // C
export const NM_TO_M = 1e-9;
export const DEFAULT_STATES = 5;
export const TUNNELING_BARRIERS_EV = [0.5, 1.0, 1.5, 2.0, 2.5];
export const HISTORY_FILE = path.join(process.cwd(), 'server', 'data', 'history.json');
