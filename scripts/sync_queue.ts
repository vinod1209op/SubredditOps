import fs from 'node:fs';
import path from 'node:path';
import { loadEnv } from '../playwright/utils/config';
import { downloadObject, uploadObject } from '../playwright/utils/supabase';
import { getArg } from '../playwright/utils/cli';

async function main() {
  const cfg = loadEnv();
  const queueName = getArg('--queue', 'post_queue.json') as string;
  const direction = getArg('--direction', 'pull');
  const key = `${cfg.supabasePrefix}/queues/${queueName}`;
  const localPath = path.join(cfg.storageDir, key);

  if (direction === 'push') {
    if (!fs.existsSync(localPath)) {
      console.log(`local queue missing: ${localPath}`);
      return;
    }
    const content = fs.readFileSync(localPath, 'utf-8');
    await uploadObject(cfg, key, content);
    console.log('queue pushed to storage');
    return;
  }

  const content = await downloadObject(cfg, key);
  if (!content) {
    console.log('queue missing');
    return;
  }
  fs.mkdirSync(path.dirname(localPath), { recursive: true });
  fs.writeFileSync(localPath, content, 'utf-8');
  console.log('queue pulled to local storage');
}

main();
