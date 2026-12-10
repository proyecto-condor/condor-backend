export const SUBSCRIPTION_CHANNELS = ['email', 'webhook'] as const;

export type SubscriptionChannel = (typeof SUBSCRIPTION_CHANNELS)[number];

export interface Subscription {
  id: string;
  brandId: string;
  channel: SubscriptionChannel;
  target: string;
  pendingKey: string;
  verifyTokenHash: string;
  unsubscribeToken: string;
  signingSecret: string;
  verificationSentAt: Date;
  verifiedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
  deletedAt: Date | null;
}
