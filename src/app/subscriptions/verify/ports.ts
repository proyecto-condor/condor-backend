import type { Subscription } from '@/domain/entities/subscription';

export interface PendingSubscriptions {
  findByVerifyTokenHash(hash: string): Promise<Subscription | null>;
  markVerified(id: string, now: Date): Promise<void>;
}
