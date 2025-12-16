import cors from 'cors';
import dotenv from 'dotenv';
import express, { Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { AiStudioClient } from './services/aiStudioClient.js';
import { SimulationService } from './services/simulationService.js';
import { appendHistory, readHistory } from './storage/historyStore.js';
import { SimulationInput, SimulationPayload } from './types.js';

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json({ limit: '1mb' }));

const simulationSchema = z.object({
  name: z.string().min(1),
  bandgap: z.coerce.number().positive(),
  lattice: z.coerce.number().positive(),
  barrier: z.coerce.number().positive(),
  width: z.coerce.number().positive(),
});

const simulationResultSchema = z.object({
  simulation: z.object({
    name: z.string(),
    bandgap: z.number(),
    lattice: z.number(),
    barrier: z.number(),
    width: z.number(),
    energy_levels: z.array(z.number()),
    tunneling_curve: z.array(z.number()),
    tunneling_barriers: z.array(z.number()),
    sustainability: z.object({
      toxicity: z.number(),
      water_usage: z.number(),
      energy_demand: z.number(),
      recyclability: z.number(),
    }),
    sustainability_labels: z.object({
      toxicity: z.string(),
      water_usage: z.string(),
      energy_demand: z.string(),
      recyclability: z.string(),
    }),
    explanation: z.string(),
    source: z.enum(['local', 'ai']),
    timestamp: z.string(),
  }),
});

const aiClient = new AiStudioClient(process.env.AI_STUDIO_URL, process.env.AI_STUDIO_API_KEY);
const simulationService = new SimulationService(aiClient);

app.get('/health', (_req: Request, res: Response) => {
  res.json({ status: 'ok', aiStudioConfigured: aiClient.isConfigured() });
});

app.post('/simulate', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const payload = simulationSchema.parse(req.body) as SimulationInput;
    const result = await simulationService.runSimulation(payload);
    res.json(result);
  } catch (error) {
    next(error);
  }
});

app.post('/generate-material', async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const hybrid = await simulationService.generateHybridMaterial();
    res.json(hybrid);
  } catch (error) {
    next(error);
  }
});

app.post('/save', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { simulation } = simulationResultSchema.parse(req.body) as { simulation: SimulationPayload };
    await appendHistory(simulation);
    res.status(201).json({ status: 'saved' });
  } catch (error) {
    next(error);
  }
});

app.get('/history', async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const history = await readHistory();
    res.json({ history });
  } catch (error) {
    next(error);
  }
});

app.use((error: unknown, _req: Request, res: Response, _next: NextFunction) => {
  if (error instanceof z.ZodError) {
    return res.status(400).json({ error: 'Invalid payload', details: error.errors });
  }
  const status = (error as { status?: number }).status ?? 500;
  const message = (error as Error).message ?? 'Internal Server Error';
  return res.status(status).json({ error: message });
});

const PORT = Number(process.env.PORT ?? 4000);
app.listen(PORT, () => {
  console.log(`QuantumX Lab backend running on port ${PORT}`);
});
