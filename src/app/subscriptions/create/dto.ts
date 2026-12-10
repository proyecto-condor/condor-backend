import { z } from 'zod';

const brandSlug = z.string().min(1).max(80);

export const SubscriptionCreateRequestSchema = z.discriminatedUnion('channel', [
  z.object({ brandSlug, channel: z.literal('email'), target: z.email().max(254) }),
  z.object({ brandSlug, channel: z.literal('webhook'), target: z.url().max(2000) }),
]);

export const SubscriptionCreateResponse = () => ({
  message: 'Si los datos son válidos, enviamos un mensaje para confirmar la suscripción',
});
