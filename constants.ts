import { Material } from './types';

export const PHYSICS_CONSTANTS = {
  h: 6.62607015e-34, // Planck constant (J⋅s)
  h_bar: 1.0545718e-34, // Reduced Planck constant (J⋅s)
  m_e: 9.10938356e-31, // Electron mass (kg)
  eV_to_J: 1.60217663e-19, // eV to Joules conversion
  nm_to_m: 1e-9, // nm to meters
};

export const PREDEFINED_MATERIALS: Material[] = [
  {
    id: 'graphene',
    name: 'Graphene',
    bandgap: 0, // Zero bandgap semi-metal
    latticeConstant: 0.246, // nm
    sustainability: {
      toxicity: 0.1,
      waterUsage: 0.2,
      energyConsumption: 0.6,
      recyclability: 0.95,
    },
  },
  {
    id: 'mos2',
    name: 'Molybdenum Disulfide (MoS₂)',
    bandgap: 1.8, // eV
    latticeConstant: 0.316, // nm
    sustainability: {
      toxicity: 0.35,
      waterUsage: 0.3,
      energyConsumption: 0.5,
      recyclability: 0.6,
    },
  },
  {
    id: 'hbn',
    name: 'Hexagonal Boron Nitride (h-BN)',
    bandgap: 5.9, // eV
    latticeConstant: 0.250, // nm
    sustainability: {
      toxicity: 0.15,
      waterUsage: 0.1,
      energyConsumption: 0.4,
      recyclability: 0.8,
    },
  },
  {
    id: 'ws2',
    name: 'Tungsten Disulfide (WS₂)',
    bandgap: 2.0, // eV
    latticeConstant: 0.315, // nm
    sustainability: {
      toxicity: 0.4,
      waterUsage: 0.35,
      energyConsumption: 0.55,
      recyclability: 0.5,
    },
  }
];