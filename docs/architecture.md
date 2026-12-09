# Architecture Notes

## Current state

The repository contains the first dashboard UI only. The dashboard uses in-memory sample data and must not be used as a production record system.

## Proposed layers

- **Web app:** Next.js App Router, Arabic-first RTL interface.
- **Domain layer:** transaction lifecycle, evidence classification, validation and conflict detection.
- **Persistence:** PostgreSQL with explicit organization and transaction ownership.
- **Audit layer:** append-only events; corrections are represented by new events rather than silent edits.
- **File storage:** private object storage, with authorization checks before every download.
- **Reporting:** generated transaction timeline and evidence completeness report.

## Initial domain concepts

- Organization
- OrganizationMember
- Counterparty
- Transaction
- TransactionItem
- TransactionParticipant
- Evidence
- Approval
- DeliveryRecord
- PaymentRecord
- AuditEvent

## Non-negotiable domain rules

1. Uploading a file is not equivalent to confirming its contents.
2. A participant's approval must record the actor, role, timestamp and exact transaction version.
3. No response is not an approval.
4. A correction must preserve the prior event and identify the correcting actor.
5. A transaction must not become complete solely because every file field is populated.
6. Cross-organization access must be denied by default.

## Next implementation milestones

1. Define the transaction state machine and event schema.
2. Add database schema and migrations.
3. Add authentication and organization-level authorization.
4. Implement transaction creation and participant review links.
5. Add evidence uploads, delivery reconciliation and payment references.
6. Add conflict checks, export and automated tests.
