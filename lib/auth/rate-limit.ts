// Sliding window rate limiter for login protection.
// Prevents brute-force, dictionary, and credential stuffing attacks.

interface AttemptRecord {
  timestamps: number[];
  lockedUntil?: number;
}

const MAX_ATTEMPTS = 5;
const WINDOW_MS = 15 * 60 * 1000; // 15 minutes
const LOCKOUT_MS = 15 * 60 * 1000; // 15 minutes lockout

const store = new Map<string, AttemptRecord>();

// Periodic cleanup of stale entries to prevent memory growth
let lastCleanup = Date.now();
function cleanupStale(now: number) {
  if (now - lastCleanup < 5 * 60 * 1000) return;
  lastCleanup = now;
  for (const [key, record] of store.entries()) {
    const isLocked = record.lockedUntil && record.lockedUntil > now;
    const hasRecentAttempts = record.timestamps.some((t) => now - t < WINDOW_MS);
    if (!isLocked && !hasRecentAttempts) {
      store.delete(key);
    }
  }
}

export interface RateLimitStatus {
  allowed: boolean;
  remainingAttempts: number;
  retryAfterSeconds?: number;
}

export function checkRateLimit(identifier: string, now = Date.now()): RateLimitStatus {
  cleanupStale(now);
  const record = store.get(identifier);
  if (!record) {
    return { allowed: true, remainingAttempts: MAX_ATTEMPTS };
  }

  // Check if currently locked out
  if (record.lockedUntil && record.lockedUntil > now) {
    const retryAfterSeconds = Math.ceil((record.lockedUntil - now) / 1000);
    return {
      allowed: false,
      remainingAttempts: 0,
      retryAfterSeconds,
    };
  }

  // Filter attempts within active window
  record.timestamps = record.timestamps.filter((t) => now - t < WINDOW_MS);

  if (record.timestamps.length >= MAX_ATTEMPTS) {
    record.lockedUntil = now + LOCKOUT_MS;
    const retryAfterSeconds = Math.ceil(LOCKOUT_MS / 1000);
    return {
      allowed: false,
      remainingAttempts: 0,
      retryAfterSeconds,
    };
  }

  return {
    allowed: true,
    remainingAttempts: MAX_ATTEMPTS - record.timestamps.length,
  };
}

export function recordFailedAttempt(identifier: string, now = Date.now()): RateLimitStatus {
  cleanupStale(now);
  let record = store.get(identifier);
  if (!record) {
    record = { timestamps: [] };
    store.set(identifier, record);
  }

  // Filter older attempts
  record.timestamps = record.timestamps.filter((t) => now - t < WINDOW_MS);
  record.timestamps.push(now);

  if (record.timestamps.length >= MAX_ATTEMPTS) {
    record.lockedUntil = now + LOCKOUT_MS;
    const retryAfterSeconds = Math.ceil(LOCKOUT_MS / 1000);
    return {
      allowed: false,
      remainingAttempts: 0,
      retryAfterSeconds,
    };
  }

  return {
    allowed: true,
    remainingAttempts: MAX_ATTEMPTS - record.timestamps.length,
  };
}

export function resetRateLimit(identifier: string): void {
  store.delete(identifier);
}
