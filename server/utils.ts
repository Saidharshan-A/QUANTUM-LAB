import { SustainabilityLabels, SustainabilityScores, SustainabilityLevel } from './types.js';

export const clamp01 = (value: number): number => {
  if (Number.isNaN(value)) return 0;
  if (value < 0) return 0;
  if (value > 1) return 1;
  return Number(value.toFixed(6));
};

export const scoreToLabel = (value: number): SustainabilityLevel => {
  if (value < 0.33) return 'Low';
  if (value < 0.66) return 'Moderate';
  return 'High';
};

export const buildLabels = (scores: SustainabilityScores): SustainabilityLabels => ({
  toxicity: scoreToLabel(scores.toxicity),
  water_usage: scoreToLabel(scores.water_usage),
  energy_demand: scoreToLabel(scores.energy_demand),
  recyclability: scoreToLabel(scores.recyclability),
});
