import { DomainError } from '@/domain/errors';
import {
  isPublishable,
  toPublicThreat,
  type PublicThreat,
} from '@/domain/subscriptions/public-threat';
import type { BrandLookup, BrandThreats } from './ports';

const FEED_SIZE = 500;

export interface SubscriptionFeedDeps {
  brands: BrandLookup;
  threats: BrandThreats;
}

export async function readBrandFeed(
  input: { brandSlug: string },
  deps: SubscriptionFeedDeps
): Promise<PublicThreat[]> {
  if ((await deps.brands.findBySlug(input.brandSlug)) === null) {
    throw new DomainError('notFound', 'unknown brand');
  }
  const threats = await deps.threats.listLatestByBrand(input.brandSlug, FEED_SIZE);
  return threats.filter(isPublishable).map(toPublicThreat);
}
