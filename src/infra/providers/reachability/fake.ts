export function createReachabilityFake(options: { down?: readonly string[] } = {}) {
  const down = new Set(options.down ?? []);
  return {
    async isDown(domain: string): Promise<boolean> {
      return down.has(domain);
    },
  };
}
