const HOUR_MS = 60 * 60 * 1000;
const MAX_CLOCK_SKEW_MS = 10 * 60 * 1000;
const MAX_AGE_MS = 7 * 24 * HOUR_MS;

export function isWholeHour(hour: Date): boolean {
  return hour.getTime() % HOUR_MS === 0;
}

/** Not in the future (beyond a phone's clock skew) and not older than 7 days. */
export function isRecentHour(hour: Date, now: Date): boolean {
  const currentHour = now.getTime() - (now.getTime() % HOUR_MS);
  return (
    hour.getTime() <= now.getTime() + MAX_CLOCK_SKEW_MS &&
    hour.getTime() >= currentHour - MAX_AGE_MS
  );
}
