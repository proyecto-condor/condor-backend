import { z } from 'zod';
import type { PublicThreat } from '@/domain/subscriptions/public-threat';

export const SubscriptionFeedRequestSchema = z.object({ brandSlug: z.string().min(1).max(80) });

export const SubscriptionFeedResponse = (threats: PublicThreat[]) => ({ threats });
