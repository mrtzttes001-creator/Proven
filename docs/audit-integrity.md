# Audit integrity implementation

The audit event writer reads the latest sequence and hash, creates the next event, and inserts it in a PostgreSQL serializable transaction. Serialization and uniqueness conflicts are retried a limited number of times.

Each event hash covers the transaction ID, sequence, type, actor identity, actor label, payload, normalized timestamp and previous hash. The verifier checks sequence continuity, hash linkage and payload integrity.

Important limits:

- A hash chain is tamper-evident, not proof that the underlying business statement is true.
- A database owner with unrestricted privileges could rewrite the entire chain and recompute hashes.
- Production must use database permissions and append-only triggers, immutable backups, authenticated actors and controlled file storage.
- Never accept actor IDs, organization IDs or participant roles directly from an untrusted browser request. Resolve them from the authenticated session and authorized membership.
- Audit writes must be committed in the same database transaction as the business state change they describe.
