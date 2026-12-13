import type { AlertDelivery } from '@/domain/entities/alert-delivery';
import type { SubscriptionChannel } from '@/domain/entities/subscription';
import type { Threat } from '@/domain/entities/threat';
import type { PublicThreat } from './public-threat';

/** A claimed delivery with what is needed to decide on it and send it. */
export interface DueAlert {
  delivery: Pick<AlertDelivery, 'id' | 'attempts'>;
  channel: SubscriptionChannel;
  target: string;
  signingSecret: string;
  unsubscribeToken: string;
  brandSlug: string;
  brandName: string;
  threat: Threat;
}

export interface AlertMessage {
  deliveryId: string;
  target: string;
  signingSecret: string;
  unsubscribeToken: string;
  brandSlug: string;
  brandName: string;
  threat: PublicThreat;
  sentAt: Date;
}
