export interface SubscriptionRemoval {
  deleteByUnsubscribeToken(token: string, now: Date): Promise<boolean>;
}
