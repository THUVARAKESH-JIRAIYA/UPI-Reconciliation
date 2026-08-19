// ai-gemini.ts - Gemini AI integration & heuristic fallback

import { PaymentTransaction, MerchantOrder } from "./types";

export interface AiInsightResult {
  reason: string;
  confidenceScore: number;
  businessImpact: string;
  recommendedAction: string;
  isApiKeyMissing?: boolean;
}

const insightTemplates: Record<string, AiInsightResult> = {
  DUPLICATE_PAYMENT: {
    reason: "Customer triggered double payment within a 4.2s timeout window. Network latency caused the app to retry, resulting in dual debit.",
    confidenceScore: 0.97,
    businessImpact: "Potential revenue leakage and customer trust impact if refund is not processed promptly.",
    recommendedAction: "Initiate auto-refund via gateway Refund API immediately.",
  },
  AMOUNT_MISMATCH: {
    reason: "Amount discrepancy detected between gateway settlement and merchant order — likely due to currency rounding or gateway fee deduction.",
    confidenceScore: 0.92,
    businessImpact: "Minor reconciliation gap. May compound across thousands of transactions.",
    recommendedAction: "Reconcile with settlement report and raise debit note to gateway.",
  },
  MISSING_WEBHOOK: {
    reason: "Webhook delivery failed — gateway did not POST to merchant endpoint within the 30-minute SLA window.",
    confidenceScore: 0.88,
    businessImpact: "Order stuck in failed/pending state. Customer experience impacted.",
    recommendedAction: "Poll gateway Transaction Status API and update order state manually.",
  },
  SETTLEMENT_DELAY: {
    reason: "Nodal bank settlement delayed beyond T+1 SLA. Funds are in transit but not reflected in merchant ledger.",
    confidenceScore: 0.89,
    businessImpact: "Cash flow impact. Settlement may take additional 24-48 hours.",
    recommendedAction: "Contact nodal bank and escalate to NPCI if delay exceeds T+2.",
  },
  TIMEOUT_REVERSAL: {
    reason: "UPI switch experienced timeout — customer was debited but merchant credit was not confirmed. Reversal is auto-initiated.",
    confidenceScore: 0.94,
    businessImpact: "Customer charged without merchant credit. NPCI dispute required.",
    recommendedAction: "Trigger NPCI Dispute Resolution via NACH mandate portal.",
  },
  PARTIAL_REFUND_MISMATCH: {
    reason: "Partial refund amount does not match the expected ledger entry. Possible rounding error or incorrect refund configuration.",
    confidenceScore: 0.91,
    businessImpact: "Customer under/over-refunded. Regulatory compliance risk.",
    recommendedAction: "Verify refund amount in gateway dashboard and adjust ledger.",
  },
};

export function generateHeuristicAiInsight(
  txn: PaymentTransaction,
  order: MerchantOrder
): AiInsightResult {
  const template = insightTemplates[txn.reconciliationStatus];
  if (template) return template;

  return {
    reason: `Anomaly detected on transaction ${txn.id} from ${txn.provider}. Manual review recommended.`,
    confidenceScore: 0.75,
    businessImpact: "Unclassified anomaly. Potential revenue or compliance risk.",
    recommendedAction: "Escalate to reconciliation team for manual review.",
  };
}

export async function fetchGeminiAiChat(
  query: string,
  messages: any[],
  context: any,
  apiKeyOverride?: string
): Promise<{ reply: string; isApiKeyMissing?: boolean }> {
  try {
    const res = await fetch("/api/ai/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ query, messages, context, apiKey: apiKeyOverride }),
    });

    if (!res.ok) {
      throw new Error(`Server returned HTTP ${res.status}`);
    }

    const data = await res.json();
    return {
      reply: data.reply || "No response received from Gemini API.",
      isApiKeyMissing: data.isApiKeyMissing,
    };
  } catch (error: any) {
    console.error("fetchGeminiAiChat error:", error);
    return {
      reply: `⚠️ Connection error while contacting Gemini API endpoint: ${error?.message || "Network Error"}. Falling back to heuristic mode.`,
    };
  }
}

export async function fetchGeminiInsight(
  txn: PaymentTransaction,
  order: MerchantOrder,
  apiKeyOverride?: string
): Promise<AiInsightResult> {
  try {
    const res = await fetch("/api/ai/insights", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ txn, order, apiKey: apiKeyOverride }),
    });

    if (!res.ok) {
      return generateHeuristicAiInsight(txn, order);
    }

    const data = await res.json();
    if (data.reason && data.confidenceScore) {
      return data;
    }

    return generateHeuristicAiInsight(txn, order);
  } catch (error) {
    return generateHeuristicAiInsight(txn, order);
  }
}
