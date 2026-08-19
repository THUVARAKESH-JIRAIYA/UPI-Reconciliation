// data.ts - Initial seed data for the UPI Reconciliation Dashboard

import {
  MerchantOrder,
  PaymentTransaction,
  AiInsight,
  AutoResolutionLog,
  AlertNotification,
  AuditLog,
} from "./types";

export const INITIAL_ORDERS: MerchantOrder[] = [
  { orderId: 'ORD-98231', customerName: 'Ankit Sharma', customerEmail: 'ankit.sharma@gmail.com', amount: 4599, currency: 'INR', status: 'COMPLETED', paymentStatus: 'SUCCESS', createdTime: '09:12:34 IST', reconciliationStatus: 'MATCHED', provider: 'PhonePe', utr: '428901234567' },
  { orderId: 'ORD-98232', customerName: 'Deepika Nair', customerEmail: 'deepika.nair@gmail.com', amount: 1299, currency: 'INR', status: 'FAILED', paymentStatus: 'FAILED', createdTime: '09:14:11 IST', reconciliationStatus: 'MISSING_WEBHOOK', provider: 'Paytm' },
  { orderId: 'ORD-98233', customerName: 'Rohan Mehta', customerEmail: 'rohan.mehta@gmail.com', amount: 8750, currency: 'INR', status: 'COMPLETED', paymentStatus: 'SUCCESS', createdTime: '09:18:55 IST', reconciliationStatus: 'MATCHED', provider: 'Google Pay', utr: '428901234568' },
  { orderId: 'ORD-98234', customerName: 'Priya Kapoor', customerEmail: 'priya.kapoor@gmail.com', amount: 3200, currency: 'INR', status: 'PENDING', paymentStatus: 'DUPLICATE', createdTime: '09:22:10 IST', reconciliationStatus: 'DUPLICATE_PAYMENT', provider: 'Razorpay', utr: '428901234569' },
  { orderId: 'ORD-98235', customerName: 'Suresh Kumar', customerEmail: 'suresh.kumar@gmail.com', amount: 650, currency: 'INR', status: 'COMPLETED', paymentStatus: 'SUCCESS', createdTime: '09:26:44 IST', reconciliationStatus: 'AMOUNT_MISMATCH', provider: 'Stripe', utr: '428901234570' },
  { orderId: 'ORD-98236', customerName: 'Kavya Reddy', customerEmail: 'kavya.reddy@gmail.com', amount: 12000, currency: 'INR', status: 'REFUNDED', paymentStatus: 'PARTIAL_REFUND', createdTime: '09:31:00 IST', reconciliationStatus: 'PARTIAL_REFUND_MISMATCH', provider: 'PhonePe', utr: '428901234571' },
  { orderId: 'ORD-98237', customerName: 'Aditya Singh', customerEmail: 'aditya.singh@gmail.com', amount: 2499, currency: 'INR', status: 'FAILED', paymentStatus: 'TIMEOUT', createdTime: '09:35:22 IST', reconciliationStatus: 'TIMEOUT_REVERSAL', provider: 'Paytm' },
  { orderId: 'ORD-98238', customerName: 'Meera Joshi', customerEmail: 'meera.joshi@gmail.com', amount: 5800, currency: 'INR', status: 'COMPLETED', paymentStatus: 'SUCCESS', createdTime: '09:40:17 IST', reconciliationStatus: 'MATCHED', provider: 'Google Pay', utr: '428901234572' },
];

export const INITIAL_TRANSACTIONS: PaymentTransaction[] = [
  { id: 'TXN10201', utr: '428901234567', rrn: 'RRN-99102345', orderId: 'ORD-98231', provider: 'PhonePe', amount: 4599, currency: 'INR', status: 'SUCCESS', settlementStatus: 'SETTLED', timestamp: '09:12:34 IST', bank: 'HDFC Bank', customerVpa: 'ankit.sharma@upi', webhookReceived: true, reconciliationStatus: 'MATCHED' },
  { id: 'TXN10202', utr: '428901234568', rrn: 'RRN-99102346', orderId: 'ORD-98233', provider: 'Google Pay', amount: 8750, currency: 'INR', status: 'SUCCESS', settlementStatus: 'SETTLED', timestamp: '09:18:55 IST', bank: 'ICICI Bank', customerVpa: 'rohan.mehta@oksbi', webhookReceived: true, reconciliationStatus: 'MATCHED' },
  { id: 'TXN10203', utr: '428901234569', rrn: 'RRN-99102347', orderId: 'ORD-98234', provider: 'Razorpay', amount: 3200, currency: 'INR', status: 'DUPLICATE', settlementStatus: 'PROCESSING', timestamp: '09:22:10 IST', bank: 'Axis Bank', customerVpa: 'priya.kapoor@upi', webhookReceived: true, reconciliationStatus: 'DUPLICATE_PAYMENT' },
  { id: 'TXN10204', utr: '428901234570', rrn: 'RRN-99102348', orderId: 'ORD-98235', provider: 'Stripe', amount: 645, currency: 'INR', status: 'SUCCESS', settlementStatus: 'SETTLED', timestamp: '09:26:44 IST', bank: 'SBI UPI', customerVpa: 'suresh.kumar@sbi', webhookReceived: true, reconciliationStatus: 'AMOUNT_MISMATCH' },
  { id: 'TXN10205', utr: '428901234571', rrn: 'RRN-99102349', orderId: 'ORD-98236', provider: 'PhonePe', amount: 12000, currency: 'INR', status: 'PARTIAL_REFUND', settlementStatus: 'PROCESSING', timestamp: '09:31:00 IST', bank: 'HDFC Bank', customerVpa: 'kavya.reddy@upi', webhookReceived: true, reconciliationStatus: 'PARTIAL_REFUND_MISMATCH' },
  { id: 'TXN10206', utr: '428901234572', rrn: 'RRN-99102350', orderId: 'ORD-98238', provider: 'Google Pay', amount: 5800, currency: 'INR', status: 'SUCCESS', settlementStatus: 'SETTLED', timestamp: '09:40:17 IST', bank: 'ICICI Bank', customerVpa: 'meera.joshi@okaxis', webhookReceived: true, reconciliationStatus: 'MATCHED' },
  { id: 'TXN10207', utr: '428901230000', rrn: 'RRN-99102351', orderId: 'ORD-98237', provider: 'Paytm', amount: 2499, currency: 'INR', status: 'TIMEOUT', settlementStatus: 'UNSETTLED', timestamp: '09:35:22 IST', bank: 'Paytm PG', customerVpa: 'aditya.singh@paytm', webhookReceived: false, reconciliationStatus: 'TIMEOUT_REVERSAL' },
  { id: 'TXN10208', utr: '428901230001', rrn: 'RRN-99102352', orderId: 'ORD-98232', provider: 'Paytm', amount: 1299, currency: 'INR', status: 'FAILED', settlementStatus: 'UNSETTLED', timestamp: '09:14:11 IST', bank: 'SBI UPI', customerVpa: 'deepika.nair@paytm', webhookReceived: false, reconciliationStatus: 'MISSING_WEBHOOK' },
];

export const INITIAL_AI_INSIGHTS: AiInsight[] = [
  { id: 'INS-001', txnId: 'TXN10203', orderId: 'ORD-98234', category: 'DUPLICATE_PAYMENT', reason: 'Customer triggered double payment within 4.2s window due to app timeout on Razorpay gateway. RRN-99102347 debited twice from Axis Bank.', confidenceScore: 97, businessImpact: 'Potential ₹3,200 revenue leakage if not auto-refunded.', recommendedAction: 'Initiate auto-refund via Razorpay Refund API', timestamp: '09:23:00 IST', status: 'OPEN', provider: 'Razorpay', amount: 3200 },
  { id: 'INS-002', txnId: 'TXN10204', orderId: 'ORD-98235', category: 'AMOUNT_MISMATCH', reason: 'Stripe gateway processed ₹645 vs merchant-expected ₹650 — ₹5 currency conversion rounding discrepancy from USD settlement.', confidenceScore: 92, businessImpact: 'Minor reconciliation mismatch. ₹5 unaccounted.', recommendedAction: 'Reconcile with Stripe webhook and update ledger', timestamp: '09:27:10 IST', status: 'OPEN', provider: 'Stripe', amount: 650 },
  { id: 'INS-003', txnId: 'TXN10207', orderId: 'ORD-98237', category: 'TIMEOUT_REVERSAL', reason: 'Paytm gateway timed out after 30s (SBI UPI switch latency 310% above SLA). Payment deducted from customer but merchant not credited.', confidenceScore: 95, businessImpact: 'Customer charged, merchant not paid. Revenue loss ₹2,499.', recommendedAction: 'Trigger NPCI Dispute Resolution via NACH mandate', timestamp: '09:36:00 IST', status: 'OPEN', provider: 'Paytm', amount: 2499 },
  { id: 'INS-004', txnId: 'TXN10208', orderId: 'ORD-98232', category: 'MISSING_WEBHOOK', reason: 'Paytm webhook for TXN10208 not received within 30min SLA window. Order marked failed but payment may have processed.', confidenceScore: 88, businessImpact: 'Order stuck in failed state, possible revenue loss.', recommendedAction: 'Poll Paytm Transaction Status API manually', timestamp: '09:45:00 IST', status: 'ESCALATED', provider: 'Paytm', amount: 1299 },
];

export const INITIAL_AUTO_RESOLUTIONS: AutoResolutionLog[] = [
  { id: 'ARL-001', txnId: 'TXN10203', category: 'DUPLICATE_PAYMENT', action: 'Initiated auto-refund via Razorpay Refund API for duplicate debit of ₹3,200', result: 'SUCCESS', timestamp: '09:23:45 IST', timeTakenMs: 1240, engineVersion: 'v4.2.1' },
  { id: 'ARL-002', txnId: 'TXN10204', category: 'AMOUNT_MISMATCH', action: 'Updated settlement ledger with ₹5 rounding adjustment and posted debit note to Stripe account', result: 'SUCCESS', timestamp: '09:27:55 IST', timeTakenMs: 890, engineVersion: 'v4.2.1' },
  { id: 'ARL-003', txnId: 'TXN10207', category: 'TIMEOUT_REVERSAL', action: 'Submitted NPCI dispute ticket #NPD-2892 for Paytm timeout reversal of ₹2,499', result: 'PENDING', timestamp: '09:36:30 IST', timeTakenMs: 2100, engineVersion: 'v4.2.1' },
];

export const INITIAL_ALERTS: AlertNotification[] = [
  { id: 'ALT-001', title: 'Critical: Duplicate Payment Detected', priority: 'CRITICAL', category: 'DUPLICATE_PAYMENT', timestamp: '09:23:00 IST', message: 'Razorpay gateway duplicate debit detected for ORD-98234. Customer Priya Kapoor charged ₹3,200 twice.', actionRequired: 'Review & auto-refund initiated', isRead: false },
  { id: 'ALT-002', title: 'High: Webhook Missing for ORD-98232', priority: 'HIGH', category: 'MISSING_WEBHOOK', timestamp: '09:45:00 IST', message: 'Paytm webhook not received for TXN10208 within 30min SLA. Manual status poll required.', actionRequired: 'Poll Paytm API', isRead: false },
  { id: 'ALT-003', title: 'High: SBI UPI Latency Spike', priority: 'HIGH', category: 'TIMEOUT_REVERSAL', timestamp: '09:35:00 IST', message: 'SBI UPI switch latency at 1,550ms — 310% above 500ms SLA target. 22 transactions impacted.', actionRequired: 'Escalate to NPCI NOC', isRead: false },
  { id: 'ALT-004', title: 'Medium: Amount Mismatch on Stripe', priority: 'MEDIUM', category: 'AMOUNT_MISMATCH', timestamp: '09:27:00 IST', message: 'USD to INR rounding caused ₹5 discrepancy on TXN10204. Ledger auto-adjusted.', actionRequired: 'Review settlement report', isRead: true },
];

export const INITIAL_AUDIT_LOGS: AuditLog[] = [
  { id: 'AUD-001', action: 'AUTO_REFUND_INITIATED', entity: 'Transaction', entityId: 'TXN10203', performedBy: 'ReconPulse Engine v4.2', timestamp: '09:23:45 IST', details: 'Auto-refund of ₹3,200 initiated via Razorpay Refund API for duplicate payment', ipAddress: '10.0.0.1' },
  { id: 'AUD-002', action: 'LEDGER_ADJUSTMENT', entity: 'Settlement', entityId: 'TXN10204', performedBy: 'ReconPulse Engine v4.2', timestamp: '09:27:55 IST', details: 'Settlement ledger updated with ₹5 rounding debit note for Stripe USD conversion', ipAddress: '10.0.0.1' },
  { id: 'AUD-003', action: 'DISPUTE_RAISED', entity: 'Transaction', entityId: 'TXN10207', performedBy: 'ReconPulse Engine v4.2', timestamp: '09:36:30 IST', details: 'NPCI Dispute ticket #NPD-2892 submitted for Paytm timeout reversal', ipAddress: '10.0.0.1' },
  { id: 'AUD-004', action: 'ALERT_SENT', entity: 'Alert', entityId: 'ALT-001', performedBy: 'ReconPulse Alert System', timestamp: '09:23:00 IST', details: 'Critical alert sent to merchant dashboard for duplicate payment on ORD-98234', ipAddress: '10.0.0.2' },
  { id: 'AUD-005', action: 'WEBHOOK_RETRY', entity: 'Webhook', entityId: 'TXN10208', performedBy: 'ReconPulse Engine v4.2', timestamp: '09:46:00 IST', details: 'Webhook retry #3 for Paytm TXN10208 — still no response. Manual intervention flagged.', ipAddress: '10.0.0.1' },
];

// Chart data
export const HOURLY_VOLUME_DATA = [
  { hour: '00:00', volume: 3200 }, { hour: '01:00', volume: 2100 }, { hour: '02:00', volume: 1800 },
  { hour: '03:00', volume: 1400 }, { hour: '04:00', volume: 1900 }, { hour: '05:00', volume: 3800 },
  { hour: '06:00', volume: 6200 }, { hour: '07:00', volume: 9800 }, { hour: '08:00', volume: 14200 },
  { hour: '09:00', volume: 18900 }, { hour: '10:00', volume: 22400 }, { hour: '11:00', volume: 19800 },
  { hour: '12:00', volume: 24100 }, { hour: '13:00', volume: 21300 }, { hour: '14:00', volume: 23800 },
  { hour: '15:00', volume: 26700 }, { hour: '16:00', volume: 28100 }, { hour: '17:00', volume: 25900 },
  { hour: '18:00', volume: 22400 }, { hour: '19:00', volume: 18700 }, { hour: '20:00', volume: 14300 },
  { hour: '21:00', volume: 10200 }, { hour: '22:00', volume: 7800 }, { hour: '23:00', volume: 5100 },
];

export const PROVIDER_COMPARISON_DATA = [
  { provider: 'PhonePe', successRate: 99.1, failureRate: 0.9, volume: 48200 },
  { provider: 'Google Pay', successRate: 98.8, failureRate: 1.2, volume: 38900 },
  { provider: 'Paytm', successRate: 97.2, failureRate: 2.8, volume: 29100 },
  { provider: 'Razorpay', successRate: 98.4, failureRate: 1.6, volume: 19800 },
  { provider: 'Stripe', successRate: 99.4, failureRate: 0.6, volume: 6850 },
];

export const MISMATCH_CATEGORIES_DATA = [
  { category: 'Duplicate Payment', count: 289, color: '#8b5cf6' },
  { category: 'Amount Mismatch', count: 142, color: '#f59e0b' },
  { category: 'Missing Webhook', count: 98, color: '#ef4444' },
  { category: 'Settlement Delay', count: 412, color: '#3b82f6' },
  { category: 'Timeout Reversal', count: 215, color: '#f97316' },
  { category: 'Partial Refund', count: 78, color: '#06b6d4' },
];
