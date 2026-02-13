import fs from 'node:fs';
import path from 'node:path';
import { loadEnv } from '../playwright/utils/config';
import { downloadObject, uploadObject } from '../playwright/utils/supabase';
import { getArg } from '../playwright/utils/cli';

async function main() {
  const cfg = loadEnv();
  const account = getArg('--account', 'account1') as string;
  const direction = getArg('--direction', 'pull');
  const key = `${cfg.supabasePrefix}/cookies/${account}.json`;
  const localPath = path.join(cfg.storageDir, key);

  if (direction === 'push') {
    if (!fs.existsSync(localPath)) {
      console.log(`local cookies missing: ${localPath}`);
      return;
    }
    const content = fs.readFileSync(localPath, 'utf-8');
    await uploadObject(cfg, key, content);
    console.log('cookies pushed to storage');
    return;
  }

  const content = await downloadObject(cfg, key);
  if (!content) {
    console.log('no cookies found');
    return;
  }
  fs.mkdirSync(path.dirname(localPath), { recursive: true });
  fs.writeFileSync(localPath, content, 'utf-8');
  console.log('cookies pulled to local storage');
}

main();
