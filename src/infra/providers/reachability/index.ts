const ATTEMPTS = 3;
const GONE_STATUSES = new Set([404, 410]);

async function probe(url: string): Promise<'up' | 'gone' | 'unreachable'> {
  try {
    const response = await fetch(url, {
      method: 'GET',
      redirect: 'manual',
      signal: AbortSignal.timeout(8000),
    });
    return GONE_STATUSES.has(response.status) ? 'gone' : 'up';
  } catch {
    return 'unreachable';
  }
}

export function createReachabilityProbe() {
  return {
    async isDown(url: string): Promise<boolean> {
      for (let attempt = 0; attempt < ATTEMPTS; attempt += 1) {
        if ((await probe(url)) === 'up') return false;
      }
      return true;
    },
  };
}
