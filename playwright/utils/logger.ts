export function logInfo(message: string, meta?: unknown) {
  if (meta) {
    console.log(`[INFO] ${message}`, meta);
  } else {
    console.log(`[INFO] ${message}`);
  }
}

export function logWarn(message: string, meta?: unknown) {
  if (meta) {
    console.warn(`[WARN] ${message}`, meta);
  } else {
    console.warn(`[WARN] ${message}`);
  }
}

export function logError(message: string, meta?: unknown) {
  if (meta) {
    console.error(`[ERROR] ${message}`, meta);
  } else {
    console.error(`[ERROR] ${message}`);
  }
}
