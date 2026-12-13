# Runbooks

Step-by-step guides to operate the backend, one per situation.

| Runbook | When |
|---|---|
| [`human-review.md`](human-review.md) | Deciding whether a site is fraudulent: what evidence to require before confirming. |
| [`appeals.md`](appeals.md) | A legitimate owner says their site is blocked. Target: resolved in < 24 h. |

Planned:

| Runbook | When |
|---|---|
| `key-rotation.md` | Changing the list signing key without leaving apps behind. |
| `poisoned-list-incident.md` | Something was published that should not have been: how to withdraw it and warn. |
| `backup-and-restore.md` | Backing up and restoring Postgres and the evidence. |

No IPs, passwords or access details: those stay on the server.
