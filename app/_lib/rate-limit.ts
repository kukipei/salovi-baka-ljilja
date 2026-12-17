import "server-only";

// Small in-memory rate limiter for the sign-in / sign-up server actions.
// Better Auth's own limiter only runs for requests to /api/auth, not for
// auth.api calls made on the server. Like Better Auth's default (memory)
// storage, the counts live in this server process: each instance counts on
// its own and a restart resets them.

type Bucket = { count: number; resetAt: number };

const buckets = new Map<string, Bucket>();

// true = allowed; false once `key` has been used `max` times in `windowMs`
export function rateLimit(key: string, max: number, windowMs: number) {
  const now = Date.now();

  // forget finished windows so the map doesn't keep growing
  for (const [k, b] of buckets) if (b.resetAt <= now) buckets.delete(k);

  const bucket = buckets.get(key);
  if (!bucket) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return true;
  }
  if (bucket.count >= max) return false;
  bucket.count++;
  return true;
}
