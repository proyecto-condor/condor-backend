import { z } from 'zod';

export const SubscriptionVerifyRequestSchema = z.object({ token: z.string().min(1).max(200) });

export const SubscriptionVerifyResponse = () => ({ message: 'Suscripción confirmada' });
