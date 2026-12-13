# Subscription webhooks

A `POST` with a JSON body to the subscriber's URL.

## Alerts

```json
{
  "type": "threat.confirmed",
  "id": "alr_…",
  "brand": "emcali",
  "threat": {
    "domain": "example.test",
    "type": "phishing",
    "status": "confirmed",
    "firstSeen": "2026-12-10T00:00:00.000Z",
    "confirmedAt": "2026-12-12T12:00:00.000Z",
    "downAt": null
  }
}
```

`id` repeats if the same alert is delivered twice.

## Alert headers

Alerts (not the verification) carry:

- `x-condor-timestamp`: unix seconds of the send.
- `x-condor-signature`: `sha256=<hex>` of `HMAC-SHA256(secret, "<timestamp>.<body>")`.

The receiver recomputes the signature over the body as it arrived and drops old messages.

## Verification

Subscribing sends `{ type: "subscription.verify", brand, verifyToken }`, with no signature and no secrets: anyone can `POST` to the endpoint, so that message is not to be trusted. The subscription is activated by sending `verifyToken` to `POST /subscriptions/verify`; only that answer, which comes from Cóndor's domain over TLS, carries `signingSecret` and `unsubscribeToken`. A fake `verifyToken` gets `notFound`.

## Limits

- `https` only, to public IP addresses, checked on connection.
- Redirects are not followed. Timeout: 10 s.
- Anything outside 2xx is a failure; sending never throws.
