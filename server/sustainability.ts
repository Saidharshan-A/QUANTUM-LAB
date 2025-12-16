import { clamp01, buildLabels } from './utils.js';
import { SimulationInput, SustainabilityScores, SustainabilityLabels } from './types.js';

export const buildSustainabilityScores = (input: SimulationInput): SustainabilityScores => {
  const latticeFactor = input.lattice / 2;
  const widthFactor = input.width / 4;

  const toxicity = clamp01(0.2 + 0.25 * (input.bandgap / 5) - 0.15 * latticeFactor);
  const waterUsage = clamp01(0.35 + 0.1 * widthFactor + 0.05 * (input.barrier / 3));
  const energyDemand = clamp01(0.4 + 0.3 * (input.bandgap / 5) + 0.1 * (input.barrier / 5) - 0.05 * latticeFactor);
  const recyclability = clamp01(0.6 - 0.3 * toxicity + 0.1 * (1 - waterUsage));

  return {
    toxicity,
    water_usage: waterUsage,
    energy_demand: energyDemand,
    recyclability,
  };
};

export const buildSustainabilityLabels = (scores: SustainabilityScores): SustainabilityLabels => buildLabels(scores);
