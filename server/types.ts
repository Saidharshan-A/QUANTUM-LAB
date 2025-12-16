export interface SimulationInput {
  name: string;
  bandgap: number; // eV
  lattice: number; // nm
  barrier: number; // eV
  width: number; // nm
}

export interface SustainabilityScores {
  toxicity: number;
  water_usage: number;
  energy_demand: number;
  recyclability: number;
}

export interface SustainabilityLabels {
  toxicity: SustainabilityLevel;
  water_usage: SustainabilityLevel;
  energy_demand: SustainabilityLevel;
  recyclability: SustainabilityLevel;
}

export type SustainabilityLevel = 'Low' | 'Moderate' | 'High';

export interface SimulationPayload extends SimulationInput {
  energy_levels: number[];
  tunneling_curve: number[];
  tunneling_barriers: number[];
  sustainability: SustainabilityScores;
  sustainability_labels: SustainabilityLabels;
  explanation: string;
  source: 'local' | 'ai';
  timestamp: string;
}

export interface HybridMaterialPayload {
  name: string;
  bandgap: number;
  lattice: number;
  barrier: number;
  width: number;
  sustainability: SustainabilityScores;
  sustainability_labels: SustainabilityLabels;
  explanation: string;
}

export interface AiStudioSimulationResponse {
  energy_levels?: number[];
  tunneling_curve?: number[];
  tunneling_barriers?: number[];
  sustainability?: SustainabilityScores;
  sustainability_labels?: SustainabilityLabels;
  explanation?: string;
}

export interface AiStudioHybridResponse {
  name?: string;
  bandgap?: number;
  lattice?: number;
  barrier?: number;
  width?: number;
  sustainability?: SustainabilityScores;
  sustainability_labels?: SustainabilityLabels;
  explanation?: string;
}
