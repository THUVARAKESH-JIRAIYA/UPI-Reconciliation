// types.ts - All shared TypeScript interfaces for the UPI Reconciliation Dashboard

export type PaymentStatus = 
  | 'SUCCESS' 
  | 'FAILED' 
  | 'PENDING' 
  | 'TIMEOUT' 
  | 'DUPLICATE' 
  | 'PARTIAL_REFUND';

export type PaymentProvider = 
  | 'PhonePe' 
  | 'Google Pay' 
  | 'Paytm' 
  | 'Razorpay' 
  | 'Stripe';

export type ReconciliationStatus =
  | 'MATCHED'
  | 'AMOUNT_MISMATCH'
  | 'DUPLICATE_PAYMENT'
  | 'MISSING_WEBHOOK'
  | 'SETTLEMENT_DELAY'
  | 'TIMEOUT_REVERSAL'
  | 'PARTIAL_REFUND_MISMATCH';

export type SettlementStatus = 'SETTLED' | 'PROCESSING' | 'UNSETTLED' | 'FAILED';

export type NavTab =
  | 'dashboard'
  | 'orders'
  | 'transactions'
  | 'webhook-simulator'
  | 'reconciliation'
  | 'ai-insights'
  | 'auto-resolution'
  | 'analytics'
  | 'reports'
  | 'notifications'
  | 'settings'
  | 'audit-logs';

export interface MerchantOrder {
  orderId: string;
  customerName: string;
  customerEmail: string;
  amount: number;
  currency: string;
  status: 'PENDING' | 'COMPLETED' | 'FAILED' | 'REFUNDED';
  paymentStatus: PaymentStatus;
  createdTime: string;
  reconciliationStatus: ReconciliationStatus;
  provider: PaymentProvider;
  utr?: string;
}

export interface PaymentTransaction {
  id: string;
  utr: string;
  rrn: string;
  orderId: string;
  provider: PaymentProvider;
  amount: number;
  currency: string;
  status: PaymentStatus;
  settlementStatus: SettlementStatus;
  timestamp: string;
  bank: string;
  customerVpa: string;
  webhookReceived: boolean;
  reconciliationStatus: ReconciliationStatus;
}

export interface AiInsight {
  id: string;
  txnId: string;
  orderId: string;
  category: ReconciliationStatus;
  reason: string;
  confidenceScore: number;
  businessImpact: string;
  recommendedAction: string;
  timestamp: string;
  status: 'OPEN' | 'RESOLVED' | 'ESCALATED';
  provider: PaymentProvider;
  amount: number;
}

export interface AutoResolutionLog {
  id: string;
  txnId: string;
  category: ReconciliationStatus;
  action: string;
  result: 'SUCCESS' | 'FAILED' | 'PENDING';
  timestamp: string;
  timeTakenMs: number;
  engineVersion: string;
}

export interface AlertNotification {
  id: string;
  title: string;
  priority: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
  category: ReconciliationStatus;
  timestamp: string;
  message: string;
  actionRequired: string;
  isRead: boolean;
}

export interface AuditLog {
  id: string;
  action: string;
  entity: string;
  entityId: string;
  performedBy: string;
  timestamp: string;
  details: string;
  ipAddress: string;
}
