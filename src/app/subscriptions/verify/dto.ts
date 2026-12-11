import { z } from 'zod';
import type { VerifySubscriptionResult } from './use-case';

export const SubscriptionVerifyRequestSchema = z.object({ token: z.string().min(1).max(200) });

export const SubscriptionVerifyResponse = (result: VerifySubscriptionResult) => ({
  message: 'Suscripción confirmada',
  ...result.webhook,
});
