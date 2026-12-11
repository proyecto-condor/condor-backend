import type { SubscriptionChannel } from '@/domain/entities/subscription';

/**
 * What the pending limit counts by: the webhook host, or the mailbox without its `+tag`,
 * so `?a=1`, `?a=2` or `name+1@`, `name+2@` cannot multiply requests to the same receiver.
 */
export function pendingKey(channel: SubscriptionChannel, target: string): string {
  if (channel === 'webhook') return new URL(target).hostname;
  const at = target.lastIndexOf('@');
  const local = target.slice(0, at).split('+')[0] ?? '';
  return `${local}${target.slice(at)}`;
}
