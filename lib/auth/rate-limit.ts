// Sliding-window rate limiter with bounded memory (prevents DoS map growth)
// and multi-bucket support (IP + email-hash + pair + contact form).
interface AttemptRecord {
  timestamps: number[];
  lockedUntil?: number;
  lastSeen: number;
}

export interface RateLimitRule {
  key: string;
  maxAttempts: number;
  windowMs: number;
  lockoutMs: number;
}

const DEFAULT_MAX_ATTEMPTS = 5;
const DEFAULT_WINDOW_MS = 15 * 60 * 1000;
const DEFAULT_LOCKOUT_MS = 15 * 60 * 1000;
const MAX_STORE_KEYS = 5000;

const store = new Map<string, AttemptRecord>();
let lastCleanup = Date.now();

function cleanupStale(now: number) {
  if (now - lastCleanup < 60_000 && store.size < MAX_STORE_KEYS) return;
  lastCleanup = now;
  for (const [key, record] of store.entries()) {
    const isLocked = Boolean(record.lockedUntil && record.lockedUntil > now);
    const hasRecentAttempts = record.timestamps.some((t) => now - t < DEFAULT_WINDOW_MS * 2);
    if (!isLocked && !hasRecentAttempts) {
      store.delete(key);
    }
  }
  // Evict oldest unlocked entries if memory cap is still exceeded.
  if (store.size >= MAX_STORE_KEYS) {
    const entries = [...store.entries()].sort((a, b) => a[1].lastSeen - b[1].lastSeen);
    const excess = store.size - Math.floor(MAX_STORE_KEYS * 0.8);
    for (let i = 0; i < excess && i < entries.length; i++) {
      store.delete(entries[i][0]);
    }
  }
}

export interface RateLimitStatus {
  allowed: boolean;
  remainingAttempts: number;
  retryAfterSeconds?: number;
}

function checkRule(rule: RateLimitRule, now: number): RateLimitStatus {
  const record = store.get(rule.key);
  if (!record) return { allowed: true, remainingAttempts: rule.maxAttempts };

  if (record.lockedUntil && record.lockedUntil > now) {
    return {
      allowed: false,
      remainingAttempts: 0,
      retryAfterSeconds: Math.ceil((record.lockedUntil - now) / 1000),
    };
  }

  record.timestamps = record.timestamps.filter((t) => now - t < rule.windowMs);
  if (record.timestamps.length >= rule.maxAttempts) {
    record.lockedUntil = now + rule.lockoutMs;
    return {
      allowed: false,
      remainingAttempts: 0,
      retryAfterSeconds: Math.ceil(rule.lockoutMs / 1000),
    };
  }

  return {
    allowed: true,
    remainingAttempts: rule.maxAttempts - record.timestamps.length,
  };
}

function recordRule(rule: RateLimitRule, now: number): RateLimitStatus {
  let record = store.get(rule.key);
  if (!record) {
    record = { timestamps: [], lastSeen: now };
    store.set(rule.key, record);
  }
  record.lastSeen = now;
  record.timestamps = record.timestamps.filter((t) => now - t < rule.windowMs);
  record.timestamps.push(now);

  if (record.timestamps.length >= rule.maxAttempts) {
    record.lockedUntil = now + rule.lockoutMs;
    return {
      allowed: false,
      remainingAttempts: 0,
      retryAfterSeconds: Math.ceil(rule.lockoutMs / 1000),
    };
  }

  return {
    allowed: true,
    remainingAttempts: rule.maxAttempts - record.timestamps.length,
  };
}

export function checkRateLimit(
  identifier: string,
  now = Date.now(),
  maxAttempts = DEFAULT_MAX_ATTEMPTS,
  windowMs = DEFAULT_WINDOW_MS,
  lockoutMs = DEFAULT_LOCKOUT_MS
): RateLimitStatus {
  cleanupStale(now);
  return checkRule({ key: identifier, maxAttempts, windowMs, lockoutMs }, now);
}

export function recordFailedAttempt(
  identifier: string,
  now = Date.now(),
  maxAttempts = DEFAULT_MAX_ATTEMPTS,
  windowMs = DEFAULT_WINDOW_MS,
  lockoutMs = DEFAULT_LOCKOUT_MS
): RateLimitStatus {
  cleanupStale(now);
  return recordRule({ key: identifier, maxAttempts, windowMs, lockoutMs }, now);
}

export function checkMultiRateLimit(rules: RateLimitRule[], now = Date.now()): RateLimitStatus {
  cleanupStale(now);
  let maxRetry = 0;
  let minRemaining = Infinity;
  let blocked = false;
  for (const rule of rules) {
    const status = checkRule(rule, now);
    if (!status.allowed) {
      blocked = true;
      maxRetry = Math.max(maxRetry, status.retryAfterSeconds ?? 0);
    }
    minRemaining = Math.min(minRemaining, status.remainingAttempts);
  }
  if (blocked) {
    return { allowed: false, remainingAttempts: 0, retryAfterSeconds: maxRetry || 900 };
  }
  return {
    allowed: true,
    remainingAttempts: Number.isFinite(minRemaining) ? minRemaining : DEFAULT_MAX_ATTEMPTS,
  };
}

export function recordMultiFailure(rules: RateLimitRule[], now = Date.now()): RateLimitStatus {
  cleanupStale(now);
  let maxRetry = 0;
  let minRemaining = Infinity;
  let blocked = false;
  for (const rule of rules) {
    const status = recordRule(rule, now);
    if (!status.allowed) {
      blocked = true;
      maxRetry = Math.max(maxRetry, status.retryAfterSeconds ?? 0);
    }
    minRemaining = Math.min(minRemaining, status.remainingAttempts);
  }
  if (blocked) {
    return { allowed: false, remainingAttempts: 0, retryAfterSeconds: maxRetry || 900 };
  }
  return {
    allowed: true,
    remainingAttempts: Number.isFinite(minRemaining) ? minRemaining : DEFAULT_MAX_ATTEMPTS,
  };
}

export function resetRateLimit(identifier: string): void {
  store.delete(identifier);
}

export function resetRateLimits(identifiers: string[]): void {
  for (const id of identifiers) store.delete(id);
}

/** Extract a bounded client IP hint from proxy headers. */
export function clientIpFromHeaders(headerStore: { get(name: string): string | null }): string {
  const candidates = [
    headerStore.get("x-vercel-forwarded-for"),
    headerStore.get("cf-connecting-ip"),
    headerStore.get("x-real-ip"),
    headerStore.get("x-forwarded-for"),
  ];
  for (const raw of candidates) {
    if (!raw) continue;
    const first = raw.split(",")[0]?.trim() ?? "";
    if (/^[0-9a-f:.]{3,64}$/i.test(first)) return first;
  }
  return "unknown-ip";
}

export function _debugStoreSize(): number {
  return store.size;
}
