import fs from 'node:fs/promises';
import path from 'node:path';
import { HISTORY_FILE } from '../constants.js';
import { SimulationPayload } from '../types.js';

const ensureHistoryFile = async () => {
  await fs.mkdir(path.dirname(HISTORY_FILE), { recursive: true });
  try {
    await fs.access(HISTORY_FILE);
  } catch {
    await fs.writeFile(HISTORY_FILE, '[]', 'utf-8');
  }
};

export const readHistory = async (): Promise<SimulationPayload[]> => {
  await ensureHistoryFile();
  const raw = await fs.readFile(HISTORY_FILE, 'utf-8');
  try {
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) return parsed as SimulationPayload[];
    return [];
  } catch {
    await fs.writeFile(HISTORY_FILE, '[]', 'utf-8');
    return [];
  }
};

export const appendHistory = async (record: SimulationPayload): Promise<void> => {
  const history = await readHistory();
  history.push(record);
  await fs.writeFile(HISTORY_FILE, JSON.stringify(history, null, 2), 'utf-8');
};
