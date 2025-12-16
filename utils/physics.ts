import { Material, SimulationResult, SustainabilityMetrics } from '../types';
import { PHYSICS_CONSTANTS } from '../constants';

// Interpret Sustainability Score
export const getSustainabilityLabel = (value: number): string => {
  if (value < 0.3) return 'Low';
  if (value < 0.7) return 'Moderate';
  return 'High';
};

// 1. Calculate Energy Levels (Infinite Potential Well approximation)
// E_n = (n^2 * h^2) / (8 * m * L^2)
// We use lattice constant as the confinement width L to simulate quantum dot/well behavior.
export const calculateEnergyLevels = (latticeConstantNm: number): number[] => {
  const { h, m_e, eV_to_J, nm_to_m } = PHYSICS_CONSTANTS;
  const L = latticeConstantNm * nm_to_m; // Convert to meters
  
  const levels: number[] = [];
  for (let n = 1; n <= 5; n++) {
    const energyJoules = (Math.pow(n, 2) * Math.pow(h, 2)) / (8 * m_e * Math.pow(L, 2));
    const energyEv = energyJoules / eV_to_J;
    levels.push(parseFloat(energyEv.toFixed(3)));
  }
  return levels;
};

// 2. Calculate Tunneling Probability
// T = exp( -2 * width * sqrt(2m(V-E)) / h_bar )
// Assumes electron energy E is small (e.g., 0.1 eV injected) relative to barrier V.
export const calculateTunneling = (
  bandgapEv: number, 
  barrierWidthNm: number = 1.0
): { barrierHeight: number; probability: number }[] => {
  const { m_e, h_bar, eV_to_J, nm_to_m } = PHYSICS_CONSTANTS;
  const w = barrierWidthNm * nm_to_m;
  const electronEnergyEv = 0.1; // Base incident energy
  
  const data = [];
  // Sweep barrier height from 0.2 to 3.0 eV
  for (let V = 0.2; V <= 3.0; V += 0.1) {
    let probability = 1;
    
    // Effective barrier often relates to bandgap in complex heterostructures,
    // but here we simulate a standard rectangular barrier V.
    // If Barrier V > Electron Energy E, tunneling occurs.
    if (V > electronEnergyEv) {
      const V_joules = V * eV_to_J;
      const E_joules = electronEnergyEv * eV_to_J;
      
      const kappa = Math.sqrt(2 * m_e * (V_joules - E_joules)) / h_bar;
      probability = Math.exp(-2 * kappa * w);
    }
    
    data.push({
      barrierHeight: parseFloat(V.toFixed(2)),
      probability: parseFloat(probability.toFixed(6))
    });
  }
  return data;
};

// 3. Infer Sustainability (Average of materials)
export const inferSustainability = (materials: Material[]): SustainabilityMetrics => {
  if (materials.length === 0) return { toxicity: 0, waterUsage: 0, energyConsumption: 0, recyclability: 0 };
  
  const sums = materials.reduce((acc, mat) => ({
    toxicity: acc.toxicity + mat.sustainability.toxicity,
    waterUsage: acc.waterUsage + mat.sustainability.waterUsage,
    energyConsumption: acc.energyConsumption + mat.sustainability.energyConsumption,
    recyclability: acc.recyclability + mat.sustainability.recyclability,
  }), { toxicity: 0, waterUsage: 0, energyConsumption: 0, recyclability: 0 });

  const count = materials.length;
  return {
    toxicity: parseFloat((sums.toxicity / count).toFixed(2)),
    waterUsage: parseFloat((sums.waterUsage / count).toFixed(2)),
    energyConsumption: parseFloat((sums.energyConsumption / count).toFixed(2)),
    recyclability: parseFloat((sums.recyclability / count).toFixed(2)),
  };
};

export const runSimulation = (material: Material): SimulationResult => {
  const energyLevels = calculateEnergyLevels(material.latticeConstant);
  const tunnelingData = calculateTunneling(material.bandgap, 1.0); // Default 1nm width
  
  const sustainabilityLabels = {
    toxicity: getSustainabilityLabel(material.sustainability.toxicity),
    waterUsage: getSustainabilityLabel(material.sustainability.waterUsage),
    energyConsumption: getSustainabilityLabel(material.sustainability.energyConsumption),
    recyclability: getSustainabilityLabel(material.sustainability.recyclability),
  };

  return {
    energyLevels,
    tunnelingData,
    sustainabilityScore: material.sustainability,
    sustainabilityLabels,
  };
};