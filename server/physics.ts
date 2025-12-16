import {
  PLANCK_REDUCED,
  ELECTRON_MASS,
  ELEMENTARY_CHARGE,
  NM_TO_M,
  DEFAULT_STATES,
  TUNNELING_BARRIERS_EV,
} from './constants.js';
import { SimulationInput } from './types.js';

const formatNumber = (value: number): number => Number(value.toFixed(6));

export const calculateEnergyLevels = (latticeConstantNm: number, states = DEFAULT_STATES): number[] => {
  const latticeMeters = Math.max(latticeConstantNm, 1e-6) * NM_TO_M;
  const levels: number[] = [];

  for (let n = 1; n <= states; n += 1) {
    const numerator = n ** 2 * Math.PI ** 2 * PLANCK_REDUCED ** 2;
    const denominator = 2 * ELECTRON_MASS * latticeMeters ** 2;
    const energyJoules = numerator / denominator;
    const energyEv = energyJoules / ELEMENTARY_CHARGE;
    levels.push(formatNumber(energyEv));
  }

  return levels;
};

export const calculateTunnelingCurve = (
  bandgapEv: number,
  widthNm: number,
  barriersEv: number[] = TUNNELING_BARRIERS_EV,
): number[] => {
  const widthMeters = Math.max(widthNm, 1e-6) * NM_TO_M;
  const energyJ = Math.max(bandgapEv, 0) * ELEMENTARY_CHARGE;

  return barriersEv.map((barrierEv) => {
    const barrierJ = Math.max(barrierEv, 0) * ELEMENTARY_CHARGE;
    const delta = Math.max(barrierJ - energyJ, 0);
    if (delta === 0) return 1;

    const kappa = Math.sqrt(2 * ELECTRON_MASS * delta) / PLANCK_REDUCED;
    const probability = Math.exp(-2 * kappa * widthMeters);
    return formatNumber(probability);
  });
};

export const describeLocalSimulation = (input: SimulationInput): string => {
  return [
    `Simulated ${input.name} with bandgap ${input.bandgap.toFixed(2)} eV and lattice ${input.lattice.toFixed(2)} nm.`,
    'Energy levels derive from the one-dimensional particle-in-a-box model.',
    'Tunneling curve applies the barrier penetration approximation across the requested field strengths.',
  ].join(' ');
};
