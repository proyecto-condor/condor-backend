import { z } from 'zod';

const basePath = z
  .string()
  .regex(/^(\/[a-z0-9-]+)*$/, 'empty or like /condor/api, without a trailing slash');

const origins = z
  .string()
  .transform((value) => value.split(',').map((origin) => origin.trim()).filter(Boolean))
  .pipe(z.array(z.url({ protocol: /^https?$/ }).refine((url) => new URL(url).origin === url)));

const apiConfigSchema = z.object({
  port: z.coerce.number().int().min(1).max(65535).default(4300),
  host: z.string().min(1).default('127.0.0.1'),
  databaseUrl: z.string().regex(/^postgres(ql)?:\/\//, 'must be a postgres:// URL'),
  basePath: basePath.default(''),
  corsOrigins: origins.default(['https://judare.com']),
});

export type ApiConfig = z.infer<typeof apiConfigSchema>;

function describeIssues(error: z.ZodError): string {
  return error.issues
    .map((issue) => `${issue.path.join('.') || '(env)'}: ${issue.message}`)
    .join('; ');
}

/** Settings of the `condor-api` process. The messages name the setting, never its value. */
export function getApiConfig(env: NodeJS.ProcessEnv = process.env): ApiConfig {
  const parsed = apiConfigSchema.safeParse({
    port: env.PORT || undefined,
    host: env.HOST || undefined,
    databaseUrl: env.DATABASE_URL,
    basePath: env.BASE_PATH,
    corsOrigins: env.CORS_ORIGINS || undefined,
  });

  if (!parsed.success) {
    throw new Error(`invalid configuration: ${describeIssues(parsed.error)}`);
  }

  return parsed.data;
}
