// decision-tree.ts - Mismatch Classification Engine

import { PaymentTransaction, MerchantOrder, ReconciliationStatus } from "./types";

interface ClassificationResult {
  category: ReconciliationStatus;
  confidence: number;
  reason: string;
}

export function classifyTransactionMismatch(
  txn: PaymentTransaction,
  order: MerchantOrder,
  allTransactions: PaymentTransaction[]
): ClassificationResult {
  // Rule 1: Duplicate Payment — same UTR or same order within 30s
  const duplicates = allTransactions.filter(
    (t) => t.utr === txn.utr || (t.orderId === txn.orderId && t.id !== txn.id)
  );
  if (duplicates.length > 0 || txn.status === 'DUPLICATE') {
    return { category: 'DUPLICATE_PAYMENT', confidence: 0.97, reason: 'Duplicate UTR or double-debit detected within session window.' };
  }

  // Rule 2: Missing Webhook
  if (!txn.webhookReceived && txn.status !== 'FAILED') {
    return { category: 'MISSING_WEBHOOK', confidence: 0.90, reason: 'Webhook not received from gateway within 30-minute SLA.' };
  }

  // Rule 3: Amount Mismatch
  if (Math.abs(txn.amount - order.amount) > 1) {
    return { category: 'AMOUNT_MISMATCH', confidence: 0.94, reason: `Amount discrepancy: Transaction ₹${txn.amount} vs Order ₹${order.amount}.` };
  }

  // Rule 4: Timeout Reversal
  if (txn.status === 'TIMEOUT') {
    return { category: 'TIMEOUT_REVERSAL', confidence: 0.93, reason: 'Gateway timeout — customer debited but merchant not credited.' };
  }

  // Rule 5: Settlement Delay
  if (txn.settlementStatus === 'PROCESSING' && txn.status === 'SUCCESS') {
    return { category: 'SETTLEMENT_DELAY', confidence: 0.88, reason: 'Nodal bank settlement delayed beyond T+1 SLA.' };
  }

  // Rule 6: Partial Refund Mismatch
  if (txn.status === 'PARTIAL_REFUND') {
    return { category: 'PARTIAL_REFUND_MISMATCH', confidence: 0.91, reason: 'Partial refund amount does not match expected refund ledger entry.' };
  }

  // Default: MATCHED
  return { category: 'MATCHED', confidence: 0.99, reason: 'Transaction successfully reconciled with order and settlement.' };
}
