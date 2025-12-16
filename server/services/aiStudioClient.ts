import axios, { AxiosInstance } from 'axios';
import { SimulationInput, AiStudioSimulationResponse, AiStudioHybridResponse } from '../types.js';

interface AiStudioPayload {
  prompt: string;
  mode?: string;
}

export class AiStudioClient {
  private client: AxiosInstance | null;

  constructor(private endpoint?: string, private apiKey?: string) {
    this.endpoint = endpoint?.trim();
    this.apiKey = apiKey?.trim();
    this.client = this.isConfigured()
      ? axios.create({
          baseURL: this.endpoint,
          headers: {
            Authorization: `Bearer ${this.apiKey}`,
            'Content-Type': 'application/json',
          },
        })
      : null;
  }

  isConfigured(): boolean {
    return Boolean(this.endpoint && this.apiKey && this.client);
  }

  async generateSimulationInsights(input: SimulationInput): Promise<AiStudioSimulationResponse> {
    if (!this.client) throw new Error('AI Studio client is not configured');

    const prompt = [
      'You are a quantum materials AI. Use first-principles physics unless overrides are needed.',
      `Material input: ${JSON.stringify(input)}.`,
      'Return strict JSON with keys:',
      '- energy_levels: number[5], units eV',
      '- tunneling_curve: number[5], probabilities for barriers [0.5,1,1.5,2,2.5] eV',
      '- sustainability: object {toxicity, water_usage, energy_demand, recyclability} in [0,1]',
      '- sustainability_labels: matching qualitative levels Low/Moderate/High',
      '- explanation: concise scientific statement.',
    ].join(' ');

    const data = await this.dispatch({ prompt, mode: 'json' });
    return this.parsePayload<AiStudioSimulationResponse>(data);
  }

  async generateHybridMaterial(): Promise<AiStudioHybridResponse> {
    if (!this.client) throw new Error('AI Studio client is not configured');

    const prompt = [
      'Design a novel hybrid quantum material suitable for optoelectronics.',
      'Provide JSON with fields {name, bandgap, lattice, barrier, width, sustainability, sustainability_labels, explanation}.',
      'Bandgap units eV, lattice and width in nm, barrier eV.',
      'Ensure sustainability metrics stay within [0,1] and labels use Low/Moderate/High.',
    ].join(' ');

    const data = await this.dispatch({ prompt, mode: 'json' });
    return this.parsePayload<AiStudioHybridResponse>(data);
  }

  private async dispatch(payload: AiStudioPayload): Promise<unknown> {
    if (!this.client) throw new Error('AI Studio client unavailable');
    const response = await this.client.post('', payload);
    return response.data;
  }

  private parsePayload<T>(payload: unknown): T {
    if (!payload) {
      throw new Error('AI Studio returned an empty payload');
    }

    if (typeof payload === 'string') {
      return JSON.parse(payload) as T;
    }

    if (typeof payload === 'object') {
      const candidate = payload as Record<string, unknown>;
      if (typeof candidate.output === 'string') {
        return JSON.parse(candidate.output) as T;
      }
      if (Array.isArray(candidate.output) && typeof candidate.output[0] === 'string') {
        return JSON.parse(candidate.output[0]) as T;
      }
      return candidate as T;
    }

    throw new Error('AI Studio payload uses an unsupported format');
  }
}
