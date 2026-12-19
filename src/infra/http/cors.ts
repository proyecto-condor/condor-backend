/** CORS headers for a browser `Origin`: only listed origins get them, everyone else gets none. */
export function corsHeaders(
  origin: string | undefined,
  allowedOrigins: readonly string[]
): Record<string, string> {
  const vary = { Vary: 'Origin' };
  if (origin === undefined || !allowedOrigins.includes(origin)) return vary;
  return {
    ...vary,
    'Access-Control-Allow-Origin': origin,
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Max-Age': '600',
  };
}
