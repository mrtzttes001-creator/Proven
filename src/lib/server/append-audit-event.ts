import { Prisma, PrismaClient } from "@prisma/client";
import { AuditEventInput, createHashedAuditEvent, HashedAuditEvent } from "./audit-chain";

type NewAuditEvent = Omit<AuditEventInput, "sequence" | "previousHash" | "createdAt"> & {
  createdAt?: string;
};

export async function appendAuditEvent(
  client: PrismaClient,
  input: NewAuditEvent
): Promise<HashedAuditEvent> {
  for (let attempt = 1; attempt <= 3; attempt += 1) {
    try {
      return await client.$transaction(async (tx) => {
        const latest = await tx.auditEvent.findFirst({
          where: { transactionId: input.transactionId },
          orderBy: { sequence: "desc" },
          select: { sequence: true, eventHash: true }
        });

        const event = createHashedAuditEvent({
          ...input,
          sequence: (latest?.sequence ?? 0) + 1,
          createdAt: input.createdAt ?? new Date().toISOString(),
          previousHash: latest?.eventHash ?? null
        });

        await tx.auditEvent.create({
          data: {
            transactionId: event.transactionId,
            sequence: event.sequence,
            type: event.type,
            actorUserId: event.actorId ?? null,
            actorLabel: event.actorLabel,
            payload: event.payload as Prisma.InputJsonValue,
            previousHash: event.previousHash,
            eventHash: event.eventHash,
            createdAt: new Date(event.createdAt)
          }
        });

        return event;
      }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable });
    } catch (error) {
      const code = typeof error === "object" && error !== null && "code" in error
        ? String((error as { code: unknown }).code)
        : "";
      if ((code !== "P2034" && code !== "P2002") || attempt === 3) throw error;
    }
  }

  throw new Error("Could not append audit event after retrying transaction conflicts.");
}
