import { z } from 'zod';
import { BRAND_SECTORS, COUNTRIES } from '@/domain/entities/brand';

const securityContactSchema = z.object({
  email: z.string().email().optional(),
  url: z.string().url().optional(),
  source: z.string().min(1),
});

export const brandSeedSchema = z.object({
  slug: z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/),
  name: z.string().min(1),
  sector: z.enum(BRAND_SECTORS),
  countries: z.array(z.enum(COUNTRIES)).min(1),
  official_domains: z.array(z.string()).default([]),
  official_domains_sources: z.array(z.string().url()).default([]),
  security_contact: securityContactSchema.nullable().default(null),
  keywords: z.array(z.string().min(1)).default([]),
  notes: z.string().nullable().default(null),
});

export type BrandSeedConfig = z.infer<typeof brandSeedSchema>;
