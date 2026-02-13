import type { AppConfig } from './config';
import { storageClient } from './storage';

export async function appendRunLog(cfg: AppConfig, entry: Record<string, unknown>) {
  const date = new Date().toISOString().slice(0, 10);
  const key = cfg.runLogKey
    ? cfg.runLogKey.replace('{date}', date)
    : `${cfg.supabasePrefix}/logs/run_logs_${date}.jsonl`;
  const line = JSON.stringify({ ts: new Date().toISOString(), ...entry }) + "\n";
  const storage = storageClient(cfg);
  await storage.appendText(key, line, 'text/plain');
}
