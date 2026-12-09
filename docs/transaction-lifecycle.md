# Transaction lifecycle

## Status path

DRAFT → AWAITING_COUNTERPARTY → AGREED → IN_PROGRESS → PARTIALLY_DELIVERED → DELIVERED → INVOICED → PARTIALLY_PAID → PAID

Some stages may be skipped only where the underlying business facts make them unnecessary; that requires an explicit domain rule and event, not an arbitrary status edit.

Any active stage can move to DISPUTED when an authorized participant records an objection or discrepancy. DISPUTED, PAID and CANCELLED cannot be transitioned directly by the current state machine. Dispute resolution needs a separately recorded resolution event and a controlled resume operation before it is enabled.

## Evidence semantics

- UPLOADED: a file was submitted; this does not mean its contents were accepted.
- ACKNOWLEDGED: an authorized participant acknowledged the evidence.
- DISPUTED: an authorized participant challenged the evidence.

Approval applies to a specific transaction version. Any material change to terms must create a new version and request fresh approval.

## Audit event minimum fields

Each event records transaction ID, monotonically increasing sequence, event type, actor identity or explicit external actor label, timestamp, payload, previous event hash and its own SHA-256 hash.

The audit chain is tamper-evident, not a substitute for identity proof, access control, immutable backups or independent timestamping.
