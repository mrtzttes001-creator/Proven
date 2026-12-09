import { createHash, timingSafeEqual } from "node:crypto";

export interface AuditEventInput {
  transactionId: string;
  sequence: number;
  type: string;
  actorId?: string | null;
  actorLabel: string;
  payload: unknown;
  createdAt: string;
  previousHash?: string | null;
}

export interface HashedAuditEvent extends AuditEventInput {
  previousHash: string | null;
  eventHash: string;
}

function canonicalize(value: unknown): string {
  if (value === null || typeof value !== "object") return JSON.stringify(value) ?? "null";
  if (Array.isArray(value)) return "[" + value.map(canonicalize).join(",") + "]";
  const record = value as Record<string, unknown>;
  return "{" + Object.keys(record).sort().map((key) =>
    JSON.stringify(key) + ":" + canonicalize(record[key])
  ).join(",") + "}";
}

function digest(value: string): string {
  return createHash("sha256").update(value, "utf8").digest("hex");
}

export function createHashedAuditEvent(input: AuditEventInput): HashedAuditEvent {
  if (!input.transactionId.trim()) throw new Error("transactionId is required");
  if (!Number.isInteger(input.sequence) || input.sequence < 1) throw new Error("sequence must be a positive integer");
  if (!input.type.trim()) throw new Error("event type is required");
  if (!input.actorLabel.trim()) throw new Error("actor label is required");
  if (!Number.isFinite(Date.parse(input.createdAt))) throw new Error("createdAt must be a valid ISO date");

  const previousHash = input.previousHash ?? null;
  const body = {
    transactionId: input.transactionId,
    sequence: input.sequence,
    type: input.type,
    actorId: input.actorId ?? null,
    actorLabel: input.actorLabel,
    payload: input.payload,
    createdAt: new Date(input.createdAt).toISOString(),
    previousHash
  };
  return { ...body, eventHash: digest(canonicalize(body)) };
}

export function verifyAuditChain(events: readonly HashedAuditEvent[]): { valid: boolean; invalidSequence?: number } {
  let previousHash: string | null = null;
  let expectedSequence = 1;
  for (const event of events) {
    if (event.sequence !== expectedSequence || event.previousHash !== previousHash) {
      return { valid: false, invalidSequence: event.sequence };
    }
    const rebuilt = createHashedAuditEvent({
      transactionId: event.transactionId,
      sequence: event.sequence,
      type: event.type,
      actorId: event.actorId,
      actorLabel: event.actorLabel,
      payload: event.payload,
      createdAt: event.createdAt,
      previousHash: event.previousHash
    });
    const actual = Buffer.from(event.eventHash, "hex");
    const expected = Buffer.from(rebuilt.eventHash, "hex");
    if (actual.length !== expected.length || !timingSafeEqual(actual, expected)) {
      return { valid: false, invalidSequence: event.sequence };
    }
    previousHash = event.eventHash;
    expectedSequence += 1;
  }
  return { valid: true };
}
