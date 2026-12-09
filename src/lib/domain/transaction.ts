export const transactionStatuses = [
  "DRAFT", "AWAITING_COUNTERPARTY", "AGREED", "IN_PROGRESS",
  "PARTIALLY_DELIVERED", "DELIVERED", "INVOICED", "PARTIALLY_PAID",
  "PAID", "DISPUTED", "CANCELLED"
] as const;

export type TransactionStatus = (typeof transactionStatuses)[number];
export type ParticipantRole = "OWNER" | "COUNTERPARTY";

const transitions: Record<TransactionStatus, readonly TransactionStatus[]> = {
  DRAFT: ["AWAITING_COUNTERPARTY", "CANCELLED"],
  AWAITING_COUNTERPARTY: ["AGREED", "DISPUTED", "CANCELLED"],
  AGREED: ["IN_PROGRESS", "DISPUTED", "CANCELLED"],
  IN_PROGRESS: ["PARTIALLY_DELIVERED", "DELIVERED", "DISPUTED"],
  PARTIALLY_DELIVERED: ["DELIVERED", "DISPUTED"],
  DELIVERED: ["INVOICED", "DISPUTED"],
  INVOICED: ["PARTIALLY_PAID", "PAID", "DISPUTED"],
  PARTIALLY_PAID: ["PAID", "DISPUTED"],
  PAID: [],
  DISPUTED: [],
  CANCELLED: []
};

export class DomainError extends Error {
  constructor(message: string, public readonly code: string) {
    super(message);
    this.name = "DomainError";
  }
}

export function canTransition(from: TransactionStatus, to: TransactionStatus): boolean {
  return transitions[from].includes(to);
}

export function transitionTransaction(
  from: TransactionStatus,
  to: TransactionStatus,
  actorRole: ParticipantRole
): TransactionStatus {
  if (from === "DISPUTED" || from === "CANCELLED" || from === "PAID") {
    throw new DomainError("لا يمكن تغيير حالة المعاملة من هذه المرحلة مباشرة.", "TERMINAL_OR_DISPUTED_STATE");
  }
  if (!canTransition(from, to)) {
    throw new DomainError("انتقال غير مسموح: " + from + " → " + to, "INVALID_TRANSITION");
  }
  if (to === "AGREED" && actorRole !== "COUNTERPARTY") {
    throw new DomainError("اعتماد الشروط يجب أن يصدر عن الطرف المقابل.", "COUNTERPARTY_APPROVAL_REQUIRED");
  }
  if (to === "AWAITING_COUNTERPARTY" && actorRole !== "OWNER") {
    throw new DomainError("إرسال المعاملة للمراجعة من صلاحية الطرف المنشئ.", "OWNER_ACTION_REQUIRED");
  }
  return to;
}

export interface TransactionItemInput {
  description: string;
  quantity: number;
  unit?: string;
  unitPrice: number;
}

export interface CreateTransactionInput {
  title: string;
  counterpartyName: string;
  currency?: string;
  items: TransactionItemInput[];
}

export function validateCreateTransaction(input: CreateTransactionInput): CreateTransactionInput {
  if (!input.title.trim()) throw new DomainError("عنوان المعاملة مطلوب.", "TITLE_REQUIRED");
  if (!input.counterpartyName.trim()) throw new DomainError("اسم الطرف المقابل مطلوب.", "COUNTERPARTY_REQUIRED");
  if (!Array.isArray(input.items) || input.items.length === 0) {
    throw new DomainError("يجب إضافة بند واحد على الأقل للمعاملة.", "ITEMS_REQUIRED");
  }
  for (const [index, item] of input.items.entries()) {
    if (!item.description.trim()) {
      throw new DomainError("وصف البند رقم " + (index + 1) + " مطلوب.", "ITEM_DESCRIPTION_REQUIRED");
    }
    if (!Number.isFinite(item.quantity) || item.quantity <= 0) {
      throw new DomainError("كمية البند رقم " + (index + 1) + " يجب أن تكون أكبر من صفر.", "INVALID_QUANTITY");
    }
    if (!Number.isFinite(item.unitPrice) || item.unitPrice < 0) {
      throw new DomainError("سعر البند رقم " + (index + 1) + " غير صالح.", "INVALID_UNIT_PRICE");
    }
  }
  const currency = (input.currency ?? "JOD").trim().toUpperCase();
  if (!/^[A-Z]{3}$/.test(currency)) {
    throw new DomainError("رمز العملة يجب أن يتكون من ثلاثة أحرف.", "INVALID_CURRENCY");
  }
  return {
    ...input,
    title: input.title.trim(),
    counterpartyName: input.counterpartyName.trim(),
    currency,
    items: input.items.map((item) => ({
      ...item,
      description: item.description.trim(),
      unit: item.unit?.trim() || undefined
    }))
  };
}

export function calculateTransactionTotal(items: readonly TransactionItemInput[]): number {
  return items.reduce((total, item) => total + item.quantity * item.unitPrice, 0);
}
