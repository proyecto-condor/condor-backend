import { describe, expect, it } from 'vitest';
import { pendingKey } from './pending-key';

describe('pendingKey', () => {
  it('groups webhook URLs by host', () => {
    expect(pendingKey('webhook', 'https://hooks.example.com/c?a=1')).toBe('hooks.example.com');
    expect(pendingKey('webhook', 'https://hooks.example.com/other?a=2')).toBe('hooks.example.com');
  });

  it('groups email addresses by mailbox, ignoring +tags', () => {
    expect(pendingKey('email', 'soc+1@example.com')).toBe('soc@example.com');
    expect(pendingKey('email', 'soc@example.com')).toBe('soc@example.com');
  });
});
