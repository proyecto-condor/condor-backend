import { z } from 'zod';

export const SubscriptionDeleteRequestSchema = z.object({ token: z.string().min(1).max(200) });

export const SubscriptionDeleteResponse = () => ({ message: 'Suscripción cancelada' });
