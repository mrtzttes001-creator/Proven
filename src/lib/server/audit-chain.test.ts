import test from "node:test";
import assert from "node:assert/strict";
import { createHashedAuditEvent, verifyAuditChain } from "./audit-chain";

test("audit chain verifies and detects changed payload", () => {
  const first = createHashedAuditEvent({
    transactionId: "tx-1", sequence: 1, type: "TRANSACTION_CREATED",
    actorId: "user-1", actorLabel: "Owner", payload: { title: "Supply" },
    createdAt: "2026-12-09T06:00:00.000Z"
  });
  const second = createHashedAuditEvent({
    transactionId: "tx-1", sequence: 2, type: "TERMS_SENT",
    actorId: "user-1", actorLabel: "Owner", payload: { version: 1 },
    createdAt: "2026-12-09T06:01:00.000Z", previousHash: first.eventHash
  });
  assert.deepEqual(verifyAuditChain([first, second]), { valid: true });
  const tampered = { ...second, payload: { version: 2 } };
  assert.deepEqual(verifyAuditChain([first, tampered]), { valid: false, invalidSequence: 2 });
});

test("audit chain rejects missing or reordered sequence numbers", () => {
  const event = createHashedAuditEvent({
    transactionId: "tx-2", sequence: 2, type: "EVIDENCE_UPLOADED",
    actorLabel: "Member", payload: {}, createdAt: "2026-12-09T06:00:00.000Z"
  });
  assert.deepEqual(verifyAuditChain([event]), { valid: false, invalidSequence: 2 });
});
