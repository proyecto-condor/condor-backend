export function createReachabilityProbe() {
  return {
    async isDown(domain: string): Promise<boolean> {
      try {
        const response = await fetch(`https://${domain}`, {
          method: 'GET',
          redirect: 'follow',
          signal: AbortSignal.timeout(8000),
        });
        return response.status === 404 || response.status === 410;
      } catch {
        return true;
      }
    },
  };
}
