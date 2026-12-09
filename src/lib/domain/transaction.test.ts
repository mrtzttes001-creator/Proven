import test from "node:test";
import assert from "node:assert/strict";
import { DomainError, calculateTransactionTotal, transitionTransaction, validateCreateTransaction } from "./transaction";

test("only the counterparty can approve proposed terms", () => {
  assert.equal(transitionTransaction("AWAITING_COUNTERPARTY", "AGREED", "COUNTERPARTY"), "AGREED");
  assert.throws(() => transitionTransaction("AWAITING_COUNTERPARTY", "AGREED", "OWNER"),
    (error: unknown) => error instanceof DomainError && error.code === "COUNTERPARTY_APPROVAL_REQUIRED");
});

test("transaction lifecycle rejects skipping required stages", () => {
  assert.throws(() => transitionTransaction("AGREED", "PAID", "OWNER"),
    (error: unknown) => error instanceof DomainError && error.code === "INVALID_TRANSITION");
});

test("disputed and paid transactions cannot transition directly", () => {
  assert.throws(() => transitionTransaction("DISPUTED", "AGREED", "OWNER"), DomainError);
  assert.throws(() => transitionTransaction("PAID", "DISPUTED", "OWNER"), DomainError);
});

test("creation validation normalizes data and requires at least one valid item", () => {
  const input = validateCreateTransaction({
    title: "  توريد معدات  ", counterpartyName: "  شركة المثال ",
    items: [{ description: " مضخة ", quantity: 2, unitPrice: 15 }]
  });
  assert.equal(input.title, "توريد معدات");
  assert.equal(input.counterpartyName, "شركة المثال");
  assert.equal(input.currency, "JOD");
  assert.equal(input.items[0].description, "مضخة");
  assert.throws(() => validateCreateTransaction({ title: "صفقة", counterpartyName: "شركة", items: [] }), DomainError);
});

test("calculates line totals from quantity and unit price", () => {
  assert.equal(calculateTransactionTotal([
    { description: "A", quantity: 2, unitPrice: 10 },
    { description: "B", quantity: 3, unitPrice: 5 }
  ]), 35);
});
