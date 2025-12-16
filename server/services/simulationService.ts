import { TUNNELING_BARRIERS_EV } from '../constants.js';
import { calculateEnergyLevels, calculateTunnelingCurve, describeLocalSimulation } from '../physics.js';
import { buildSustainabilityScores, buildSustainabilityLabels } from '../sustainability.js';
import {
  SimulationInput,
  SimulationPayload,
  AiStudioSimulationResponse,
  HybridMaterialPayload,
  AiStudioHybridResponse,
} from '../types.js';
import { AiStudioClient } from './aiStudioClient.js';

export class SimulationService {
  constructor(private readonly aiClient?: AiStudioClient) {}

  async runSimulation(input: SimulationInput): Promise<SimulationPayload> {
    const baseline = this.buildLocalSimulation(input);

    if (!this.aiClient?.isConfigured()) return baseline;

    try {
      const aiResponse = await this.aiClient.generateSimulationInsights(input);
      return this.mergeSimulation(baseline, aiResponse);
    } catch (error) {
      console.warn('[AI Studio] Falling back to local physics:', (error as Error).message);
      return baseline;
    }
  }

  async generateHybridMaterial(): Promise<HybridMaterialPayload> {
    const fallback = this.buildHybridFallback();

    if (!this.aiClient?.isConfigured()) return fallback;

    try {
      const aiHybrid = await this.aiClient.generateHybridMaterial();
      return this.mergeHybrid(fallback, aiHybrid);
    } catch (error) {
      console.warn('[AI Studio] Hybrid material fallback triggered:', (error as Error).message);
      return fallback;
    }
  }

  private buildLocalSimulation(input: SimulationInput): SimulationPayload {
    const energy_levels = calculateEnergyLevels(input.lattice);
    const tunneling_curve = calculateTunnelingCurve(input.bandgap, input.width);
    const sustainability = buildSustainabilityScores(input);
    const sustainability_labels = buildSustainabilityLabels(sustainability);

    return {
      ...input,
      energy_levels,
      tunneling_curve,
      tunneling_barriers: TUNNELING_BARRIERS_EV,
      sustainability,
      sustainability_labels,
      explanation: describeLocalSimulation(input),
      source: 'local',
      timestamp: new Date().toISOString(),
    };
  }

  private mergeSimulation(
    baseline: SimulationPayload,
    ai: AiStudioSimulationResponse,
  ): SimulationPayload {
    const mergedEnergy = this.selectList(ai.energy_levels, baseline.energy_levels);
    const mergedTunneling = this.selectList(ai.tunneling_curve, baseline.tunneling_curve);
    const mergedBarriers = this.selectList(ai.tunneling_barriers, baseline.tunneling_barriers);

    const mergedSustainability = ai.sustainability ?? baseline.sustainability;
    const mergedLabels = ai.sustainability_labels ?? baseline.sustainability_labels;

    const explanation = ai.explanation
      ? `${ai.explanation}`
      : baseline.explanation;

    const source: SimulationPayload['source'] =
      ai.energy_levels || ai.tunneling_curve || ai.explanation ? 'ai' : baseline.source;

    return {
      ...baseline,
      energy_levels: mergedEnergy,
      tunneling_curve: mergedTunneling,
      tunneling_barriers: mergedBarriers,
      sustainability: mergedSustainability,
      sustainability_labels: mergedLabels,
      explanation,
      source,
    };
  }

  private selectList(candidate: number[] | undefined, fallback: number[]): number[] {
    if (!candidate || !Array.isArray(candidate) || candidate.length === 0) return fallback;
    const sanitized = candidate.slice(0, fallback.length).map((value) => {
      if (typeof value !== 'number' || Number.isNaN(value)) return 0;
      if (value < 0) return 0;
      return Number(value.toFixed(6));
    });

    if (sanitized.length < fallback.length) {
      return [...sanitized, ...fallback.slice(sanitized.length)];
    }

    return sanitized;
  }

  private mergeHybrid(
    fallback: HybridMaterialPayload,
    ai: AiStudioHybridResponse,
  ): HybridMaterialPayload {
    const name = ai.name?.trim().length ? ai.name : fallback.name;
    const bandgap = this.sanitizeNumber(ai.bandgap, fallback.bandgap);
    const lattice = this.sanitizeNumber(ai.lattice, fallback.lattice);
    const barrier = this.sanitizeNumber(ai.barrier, fallback.barrier);
    const width = this.sanitizeNumber(ai.width, fallback.width);

    const sustainability = ai.sustainability ?? fallback.sustainability;
    const sustainability_labels = ai.sustainability_labels ?? fallback.sustainability_labels;

    const explanation = ai.explanation?.trim().length ? ai.explanation : fallback.explanation;

    return {
      name,
      bandgap,
      lattice,
      barrier,
      width,
      sustainability,
      sustainability_labels,
      explanation,
    };
  }

  private sanitizeNumber(value: number | undefined, fallback: number): number {
    if (typeof value !== 'number' || Number.isNaN(value)) return fallback;
    if (!Number.isFinite(value)) return fallback;
    return Number(value.toFixed(6));
  }

  private buildHybridFallback(): HybridMaterialPayload {
    const baseMaterials = ['Graphene', 'Perovskite', 'Gallium Nitride', 'Silicene', 'Boron Nitride'];
    const modifier = ['Aurora', 'Flux', 'Harmonic', 'Pulse', 'Nova'];
    const timestampFactor = Date.now() % baseMaterials.length;

    const name = `${modifier[timestampFactor % modifier.length]}-${baseMaterials[timestampFactor]} Composite`;
    const bandgap = 0.8 + (timestampFactor + 1) * 0.15;
    const lattice = 0.25 + (timestampFactor + 1) * 0.03;
    const barrier = 1.2 + (timestampFactor + 1) * 0.2;
    const width = 1 + (timestampFactor + 1) * 0.1;

    const sustainability = buildSustainabilityScores({ name, bandgap, lattice, barrier, width });
    const sustainability_labels = buildSustainabilityLabels(sustainability);

    return {
      name,
      bandgap: Number(bandgap.toFixed(6)),
      lattice: Number(lattice.toFixed(6)),
      barrier: Number(barrier.toFixed(6)),
      width: Number(width.toFixed(6)),
      sustainability,
      sustainability_labels,
      explanation: 'Hybrid material synthesized with stable band alignment and balanced sustainability profile.',
    };
  }
}
