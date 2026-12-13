# `app/subscriptions` · Public brand subscription

Any company or provider subscribes to a brand's alerts and gets them by email, webhook or feed.

## Cases

| Case | Trigger | What it does |
|---|---|---|
| `create` | public | Requests a subscription (email or webhook). Implemented, no HTTP route. |
| `verify` | public | Confirms the email or the webhook. Implemented, no HTTP route. |
| `delete` | public | Cancels the subscription. Implemented, no HTTP route. |
| `notify` | job | Alerts subscribers when a threat to their brand is confirmed. Implemented, not scheduled yet. |
| `feed` | public | JSON feed per brand: confirmed domains, without the full URL. Implemented, no HTTP route. |

## Depends on

- Rules: [`domain/subscriptions`](../../domain/subscriptions/)
- Stores: `subscription-store`, `brand-store`, `alert-delivery-store`
- Providers: [`smtp`](../../infra/providers/smtp/), [`webhooks`](../../infra/providers/webhooks/)

Each case follows the shape described in [`app/README.md`](../README.md).

## How it is protected

- `create` always answers the same, so it never reveals who is subscribed.
- The confirmation token is stored as a hash, expires in 48 h and is resent at most every 10 min.
- At most 5 pending confirmations per receiver in 24 h: the webhook host, or the mailbox without its `+tag`.
- A webhook can only point to a public host.
- A webhook's signing secret and unsubscribe token are only given in the `verify` answer, never in the verification `POST`, which anyone could imitate.

## How alerts behave

- Only threats a human confirmed, checked again right before sending.
- Only threats confirmed after the subscription was verified: a new subscriber gets no backlog.
- One delivery per subscription and threat. A failed send is retried after 5 min, 30 min, 2 h and 12 h, then given up.
- Delivery is at least once: a webhook receiver drops repeats by the `id` of the body.
