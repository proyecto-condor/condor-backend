export type AlertDeliveryStatus = 'pending' | 'sending' | 'sent' | 'failed';

export interface AlertDelivery {
  id: string;
  subscriptionId: string;
  threatId: string;
  status: AlertDeliveryStatus;
  attempts: number;
  nextAttemptAt: Date;
  lastError: string | null;
  sentAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
  deletedAt: Date | null;
}
