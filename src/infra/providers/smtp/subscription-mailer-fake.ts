import type { VerificationMessage } from '@/domain/subscriptions/verification-message';

export function createSubscriptionMailerFake() {
  const sent: VerificationMessage[] = [];

  return {
    sent,
    async send(message: VerificationMessage): Promise<{ error: string | null }> {
      sent.push(message);
      return { error: null };
    },
  };
}
