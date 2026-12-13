import type { AlertMessage, DueAlert } from '@/domain/subscriptions/alert-message';

export interface AlertQueue {
  enqueueNew(now: Date): Promise<number>;
  claimNextDue(now: Date): Promise<DueAlert | null>;
  markSent(id: string, now: Date): Promise<void>;
  retryLater(id: string, error: string, at: Date, now: Date): Promise<void>;
  markFailed(id: string, error: string, now: Date): Promise<void>;
}

export interface AlertSender {
  send(message: AlertMessage): Promise<{ error: string | null }>;
}
