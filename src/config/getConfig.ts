import { z } from 'zod';

const REAL_PROVIDER_KEYS = [
  'smtpUrl',
  'smtpFrom',
  'googleSafeBrowsingUrl',
  'googleSafeBrowsingKey',
  'cloudflareAbuseUrl',
  'cloudflareToken',
  'subscriptionWebUrl',
] as const;

const configSchema = z
  .object({
    providersMode: z.enum(['fake', 'real']).default('fake'),
    smtpUrl: z.string().default(''),
    smtpFrom: z.string().default(''),
    googleSafeBrowsingUrl: z.string().default(''),
    googleSafeBrowsingKey: z.string().default(''),
    cloudflareAbuseUrl: z.string().default(''),
    cloudflareToken: z.string().default(''),
    rdapBaseUrl: z.string().default('https://rdap.org/domain'),
    subscriptionWebUrl: z.string().default(''),
    authorityContacts: z
      .object({
        CO: z.string().optional(),
        EC: z.string().optional(),
      })
      .default({}),
  })
  .superRefine((config, context) => {
    if (config.providersMode !== 'real') return;
    for (const key of REAL_PROVIDER_KEYS) {
      if (config[key] === '') {
        context.addIssue({ code: 'custom', path: [key], message: 'required with real providers' });
      }
    }
  });

export type Config = z.infer<typeof configSchema>;

export function getConfig(env: NodeJS.ProcessEnv = process.env): Config {
  const parsed = configSchema.safeParse({
    providersMode: env.PROVIDERS_MODE,
    smtpUrl: env.SMTP_URL,
    smtpFrom: env.SMTP_FROM,
    googleSafeBrowsingUrl: env.GOOGLE_SAFE_BROWSING_URL,
    googleSafeBrowsingKey: env.GOOGLE_SAFE_BROWSING_KEY,
    cloudflareAbuseUrl: env.CLOUDFLARE_ABUSE_URL,
    cloudflareToken: env.CLOUDFLARE_TOKEN,
    rdapBaseUrl: env.RDAP_BASE_URL,
    subscriptionWebUrl: env.SUBSCRIPTION_WEB_URL,
    authorityContacts: {
      CO: env.CO_AUTHORITY_CONTACT,
      EC: env.EC_AUTHORITY_CONTACT,
    },
  });

  if (!parsed.success) {
    throw new Error(`invalid configuration: ${parsed.error.message}`);
  }

  return parsed.data;
}
