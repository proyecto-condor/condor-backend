# `domain/subscriptions` · Subscription rules

- `verification.ts`: expiry (48 h), resend (every 10 min) and maximum pending per target.
- `pending-key.ts`: what that maximum is counted by (webhook host, or mailbox without its `+tag`).
- `webhook-url.ts`: which URL is accepted as a webhook (public `https` only, no IP, no port).
- `public-threat.ts`: which threats are published and with which fields.
- `alert.ts`: which threats are alerted, when a failed send is retried and when a claim is stale.
- `alert-message.ts`: what an alert carries.
