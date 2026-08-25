const STORAGE_KEY = 'lawscribe_demo_generations';
const MAX_PER_WINDOW = 3;
const WINDOW_MS = 60 * 60 * 1000; // 1 hour

// This is a client-side, localStorage-based limiter for the public demo
// only. It is NOT a real rate limit on its own -- it's trivially bypassed by
// clearing localStorage, switching browsers, or using incognito mode. The
// actual cost-control backstop is server-side: client/api/generate.js
// enforces its own per-IP limit (ANONYMOUS_RATE_LIMIT, 3/hour) independent
// of anything tracked here. This client-side check exists purely for UX --
// so a demo visitor gets an immediate, friendly "you're rate limited"
// message instead of waiting on a round trip just to get a 429.
export function checkDemoRateLimit() {
  const now = Date.now();
  let timestamps = [];

  try {
    timestamps = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
  } catch {
    timestamps = [];
  }

  timestamps = timestamps.filter((t) => now - t < WINDOW_MS);

  if (timestamps.length >= MAX_PER_WINDOW) {
    const minutesLeft = Math.ceil((timestamps[0] + WINDOW_MS - now) / 60000);
    return { allowed: false, minutesLeft };
  }

  timestamps.push(now);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(timestamps));
  return { allowed: true };
}
