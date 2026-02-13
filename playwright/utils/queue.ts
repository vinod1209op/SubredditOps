export type QueueItemBase = {
  id: string;
  created_at: string;
  status?: 'pending' | 'posted' | 'failed' | 'skipped';
  attempts?: number;
};

export type PostQueueItem = QueueItemBase & {
  type: string;
  subreddit: string;
  title: string;
  body?: string;
};

export type ReplyQueueItem = QueueItemBase & {
  post_url: string;
  reply: string;
  subreddit?: string;
};

export type Queue<T> = {
  items: T[];
};

function isPending(item: QueueItemBase): boolean {
  return !item.status || item.status === 'pending';
}

export function popNext<T extends QueueItemBase>(
  queue: Queue<T>,
  strategy: 'random' | 'fifo' = 'random'
): T | null {
  if (!queue.items.length) return null;
  const candidates = queue.items
    .map((item, index) => ({ item, index }))
    .filter(({ item }) => isPending(item));
  if (!candidates.length) return null;
  const picked =
    strategy === 'fifo'
      ? candidates[0]
      : candidates[Math.floor(Math.random() * candidates.length)];
  const [item] = queue.items.splice(picked.index, 1);
  return item || null;
}

export function pushItem<T extends QueueItemBase>(queue: Queue<T>, item: T) {
  queue.items.push(item);
}

export function ensureQueue<T>(raw: string | null, fallback: Queue<T>): Queue<T> {
  if (!raw) return fallback;
  try {
    const parsed = JSON.parse(raw) as Queue<T>;
    if (!parsed || !Array.isArray(parsed.items)) return fallback;
    return parsed;
  } catch {
    return fallback;
  }
}
