// db.ts - Database client wrapper
import postgres from 'postgres';
import { 
  MerchantOrder, 
  PaymentTransaction, 
  AiInsight, 
  AutoResolutionLog, 
  AlertNotification, 
  AuditLog 
} from './types';
import {
  INITIAL_ORDERS,
  INITIAL_TRANSACTIONS,
  INITIAL_AI_INSIGHTS,
  INITIAL_AUTO_RESOLUTIONS,
  INITIAL_ALERTS,
  INITIAL_AUDIT_LOGS
} from './data';

const databaseUrl = process.env.DATABASE_URL;

export const isDbConfigured = !!databaseUrl && databaseUrl.trim() !== "";

// Safe initializer
const getClient = () => {
  if (!isDbConfigured) return null;
  try {
    let urlStr = databaseUrl!;
    if (urlStr.startsWith("postgresql://")) {
      urlStr = urlStr.slice("postgresql://".length);
    } else if (urlStr.startsWith("postgres://")) {
      urlStr = urlStr.slice("postgres://".length);
    }

    // Find the last '@' to split user info from host info
    const lastAtIdx = urlStr.lastIndexOf("@");
    if (lastAtIdx === -1) {
      throw new Error("Invalid connection string: missing '@' symbol.");
    }

    const userInfo = urlStr.slice(0, lastAtIdx);
    const hostInfoPart = urlStr.slice(lastAtIdx + 1);

    // Split user and password
    const firstColonIdx = userInfo.indexOf(":");
    const username = firstColonIdx !== -1 ? userInfo.slice(0, firstColonIdx) : userInfo;
    const password = firstColonIdx !== -1 ? userInfo.slice(firstColonIdx + 1) : "";

    // Split host/port and database/options
    const firstSlashIdx = hostInfoPart.indexOf("/");
    const hostPort = firstSlashIdx !== -1 ? hostInfoPart.slice(0, firstSlashIdx) : hostInfoPart;
    const dbNameWithQuery = firstSlashIdx !== -1 ? hostInfoPart.slice(firstSlashIdx + 1) : "postgres";

    // Split database name and query options
    const questionMarkIdx = dbNameWithQuery.indexOf("?");
    const database = questionMarkIdx !== -1 ? dbNameWithQuery.slice(0, questionMarkIdx) : dbNameWithQuery;

    // Split host and port
    const hostColonIdx = hostPort.indexOf(":");
    const host = hostColonIdx !== -1 ? hostPort.slice(0, hostColonIdx) : hostPort;
    const port = hostColonIdx !== -1 ? parseInt(hostPort.slice(hostColonIdx + 1), 10) : 5432;

    const hasSsl = databaseUrl!.includes("sslmode=require") || databaseUrl!.includes("ssl=true") || databaseUrl!.includes("supabase");

    return postgres({
      host,
      port,
      database,
      username,
      password,
      ssl: hasSsl ? { rejectUnauthorized: false } : undefined
    });
  } catch (error) {
    console.error("Failed to initialize postgres client:", error);
    return null;
  }
};

const sqlClient = getClient();

export async function checkConnection(): Promise<boolean> {
  if (!sqlClient) return false;
  try {
    await sqlClient`SELECT 1`;
    return true;
  } catch (err) {
    console.error("Neon connection test failed:", err);
    return false;
  }
}

let dbInitialized = false;

export async function initializeDatabase() {
  if (!sqlClient) return false;
  if (dbInitialized) return true;

  try {
    // 1. Create tables
    await sqlClient`
      CREATE TABLE IF NOT EXISTS users (
        email VARCHAR(255) PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        company_name VARCHAR(255) NOT NULL,
        password VARCHAR(255) NOT NULL,
        employee_id VARCHAR(255) UNIQUE
      )
    `;

    await sqlClient`
      CREATE TABLE IF NOT EXISTS merchant_orders (
        order_id VARCHAR(50) PRIMARY KEY,
        customer_name VARCHAR(255) NOT NULL,
        customer_email VARCHAR(255) NOT NULL,
        amount NUMERIC(12, 2) NOT NULL,
        currency VARCHAR(10) NOT NULL,
        status VARCHAR(20) NOT NULL,
        payment_status VARCHAR(20) NOT NULL,
        created_time VARCHAR(50) NOT NULL,
        reconciliation_status VARCHAR(50) NOT NULL,
        provider VARCHAR(50) NOT NULL,
        utr VARCHAR(100)
      )
    `;

    await sqlClient`
      CREATE TABLE IF NOT EXISTS payment_transactions (
        id VARCHAR(50) PRIMARY KEY,
        utr VARCHAR(100) NOT NULL,
        rrn VARCHAR(100) NOT NULL,
        order_id VARCHAR(50) NOT NULL,
        provider VARCHAR(50) NOT NULL,
        amount NUMERIC(12, 2) NOT NULL,
        currency VARCHAR(10) NOT NULL,
        status VARCHAR(20) NOT NULL,
        settlement_status VARCHAR(20) NOT NULL,
        timestamp VARCHAR(50) NOT NULL,
        bank VARCHAR(100) NOT NULL,
        customer_vpa VARCHAR(100) NOT NULL,
        webhook_received BOOLEAN NOT NULL,
        reconciliation_status VARCHAR(50) NOT NULL
      )
    `;

    await sqlClient`
      CREATE TABLE IF NOT EXISTS ai_insights (
        id VARCHAR(50) PRIMARY KEY,
        txn_id VARCHAR(50) NOT NULL,
        order_id VARCHAR(50) NOT NULL,
        category VARCHAR(50) NOT NULL,
        reason TEXT NOT NULL,
        confidence_score INTEGER NOT NULL,
        business_impact TEXT NOT NULL,
        recommended_action TEXT NOT NULL,
        timestamp VARCHAR(50) NOT NULL,
        status VARCHAR(20) NOT NULL,
        provider VARCHAR(50) NOT NULL,
        amount NUMERIC(12, 2) NOT NULL
      )
    `;

    await sqlClient`
      CREATE TABLE IF NOT EXISTS auto_resolution_logs (
        id VARCHAR(50) PRIMARY KEY,
        txn_id VARCHAR(50) NOT NULL,
        category VARCHAR(50) NOT NULL,
        action TEXT NOT NULL,
        result VARCHAR(20) NOT NULL,
        timestamp VARCHAR(50) NOT NULL,
        time_taken_ms INTEGER NOT NULL,
        engine_version VARCHAR(20) NOT NULL
      )
    `;

    await sqlClient`
      CREATE TABLE IF NOT EXISTS alert_notifications (
        id VARCHAR(50) PRIMARY KEY,
        title VARCHAR(255) NOT NULL,
        priority VARCHAR(20) NOT NULL,
        category VARCHAR(50) NOT NULL,
        timestamp VARCHAR(50) NOT NULL,
        message TEXT NOT NULL,
        action_required TEXT NOT NULL,
        is_read BOOLEAN NOT NULL
      )
    `;

    await sqlClient`
      CREATE TABLE IF NOT EXISTS audit_logs (
        id VARCHAR(50) PRIMARY KEY,
        action VARCHAR(100) NOT NULL,
        entity VARCHAR(50) NOT NULL,
        entity_id VARCHAR(50) NOT NULL,
        performed_by VARCHAR(255) NOT NULL,
        timestamp VARCHAR(50) NOT NULL,
        details TEXT NOT NULL,
        ip_address VARCHAR(50) NOT NULL
      )
    `;

    // 2. Seed tables if they are empty
    const userCountResult = await sqlClient`SELECT COUNT(*) as count FROM users`;
    if (parseInt(userCountResult[0].count) === 0) {
      await sqlClient`
        INSERT INTO users (name, email, company_name, password)
        VALUES ('PayGlobe Admin', 'admin@reconpulse.com', 'PayGlobe Merchant', 'password123')
      `;
    }

    const orderCountResult = await sqlClient`SELECT COUNT(*) as count FROM merchant_orders`;
    if (parseInt(orderCountResult[0].count) === 0) {
      for (const order of INITIAL_ORDERS) {
        await sqlClient`
          INSERT INTO merchant_orders (order_id, customer_name, customer_email, amount, currency, status, payment_status, created_time, reconciliation_status, provider, utr)
          VALUES (${order.orderId}, ${order.customerName}, ${order.customerEmail}, ${order.amount}, ${order.currency}, ${order.status}, ${order.paymentStatus}, ${order.createdTime}, ${order.reconciliationStatus}, ${order.provider}, ${order.utr || null})
        `;
      }
    }

    const txnCountResult = await sqlClient`SELECT COUNT(*) as count FROM payment_transactions`;
    if (parseInt(txnCountResult[0].count) === 0) {
      for (const txn of INITIAL_TRANSACTIONS) {
        await sqlClient`
          INSERT INTO payment_transactions (id, utr, rrn, order_id, provider, amount, currency, status, settlement_status, timestamp, bank, customer_vpa, webhook_received, reconciliation_status)
          VALUES (${txn.id}, ${txn.utr}, ${txn.rrn}, ${txn.orderId}, ${txn.provider}, ${txn.amount}, ${txn.currency}, ${txn.status}, ${txn.settlementStatus}, ${txn.timestamp}, ${txn.bank}, ${txn.customerVpa}, ${txn.webhookReceived}, ${txn.reconciliationStatus})
        `;
      }
    }

    const insightCountResult = await sqlClient`SELECT COUNT(*) as count FROM ai_insights`;
    if (parseInt(insightCountResult[0].count) === 0) {
      for (const ins of INITIAL_AI_INSIGHTS) {
        await sqlClient`
          INSERT INTO ai_insights (id, txn_id, order_id, category, reason, confidence_score, business_impact, recommended_action, timestamp, status, provider, amount)
          VALUES (${ins.id}, ${ins.txnId}, ${ins.orderId}, ${ins.category}, ${ins.reason}, ${ins.confidenceScore}, ${ins.businessImpact}, ${ins.recommendedAction}, ${ins.timestamp}, ${ins.status}, ${ins.provider}, ${ins.amount})
        `;
      }
    }

    const resCountResult = await sqlClient`SELECT COUNT(*) as count FROM auto_resolution_logs`;
    if (parseInt(resCountResult[0].count) === 0) {
      for (const res of INITIAL_AUTO_RESOLUTIONS) {
        await sqlClient`
          INSERT INTO auto_resolution_logs (id, txn_id, category, action, result, timestamp, time_taken_ms, engine_version)
          VALUES (${res.id}, ${res.txnId}, ${res.category}, ${res.action}, ${res.result}, ${res.timestamp}, ${res.timeTakenMs}, ${res.engineVersion})
        `;
      }
    }

    const alertCountResult = await sqlClient`SELECT COUNT(*) as count FROM alert_notifications`;
    if (parseInt(alertCountResult[0].count) === 0) {
      for (const alert of INITIAL_ALERTS) {
        await sqlClient`
          INSERT INTO alert_notifications (id, title, priority, category, timestamp, message, action_required, is_read)
          VALUES (${alert.id}, ${alert.title}, ${alert.priority}, ${alert.category}, ${alert.timestamp}, ${alert.message}, ${alert.actionRequired}, ${alert.isRead})
        `;
      }
    }

    const auditCountResult = await sqlClient`SELECT COUNT(*) as count FROM audit_logs`;
    if (parseInt(auditCountResult[0].count) === 0) {
      for (const log of INITIAL_AUDIT_LOGS) {
        await sqlClient`
          INSERT INTO audit_logs (id, action, entity, entity_id, performed_by, timestamp, details, ip_address)
          VALUES (${log.id}, ${log.action}, ${log.entity}, ${log.entityId}, ${log.performedBy}, ${log.timestamp}, ${log.details}, ${log.ipAddress})
        `;
      }
    }

    dbInitialized = true;
    console.log("Neon database successfully initialized and seeded.");
    return true;
  } catch (error) {
    console.error("Error initializing Neon database tables/seeding:", error);
    return false;
  }
}

// Fetch all dashboard data
export async function getDashboardData() {
  if (!sqlClient) throw new Error("Database client not initialized");
  await initializeDatabase();

  const orders = await sqlClient`SELECT * FROM merchant_orders ORDER BY order_id DESC`;
  const transactions = await sqlClient`SELECT * FROM payment_transactions ORDER BY timestamp DESC`;
  const aiInsights = await sqlClient`SELECT * FROM ai_insights ORDER BY timestamp DESC`;
  const autoResolutions = await sqlClient`SELECT * FROM auto_resolution_logs ORDER BY timestamp DESC`;
  const alerts = await sqlClient`SELECT * FROM alert_notifications ORDER BY timestamp DESC`;
  const auditLogs = await sqlClient`SELECT * FROM audit_logs ORDER BY timestamp DESC`;

  // Parse types (e.g. numeric amounts, booleans)
  const formattedOrders: MerchantOrder[] = orders.map((o: any) => ({
    orderId: o.order_id,
    customerName: o.customer_name,
    customerEmail: o.customer_email,
    amount: parseFloat(o.amount),
    currency: o.currency,
    status: o.status,
    paymentStatus: o.payment_status,
    createdTime: o.created_time,
    reconciliationStatus: o.reconciliation_status,
    provider: o.provider,
    utr: o.utr || undefined
  }));

  const formattedTransactions: PaymentTransaction[] = transactions.map((t: any) => ({
    id: t.id,
    utr: t.utr,
    rrn: t.rrn,
    orderId: t.order_id,
    provider: t.provider,
    amount: parseFloat(t.amount),
    currency: t.currency,
    status: t.status,
    settlementStatus: t.settlement_status,
    timestamp: t.timestamp,
    bank: t.bank,
    customerVpa: t.customer_vpa,
    webhookReceived: !!t.webhook_received,
    reconciliationStatus: t.reconciliation_status
  }));

  const formattedInsights: AiInsight[] = aiInsights.map((i: any) => ({
    id: i.id,
    txnId: i.txn_id,
    orderId: i.order_id,
    category: i.category,
    reason: i.reason,
    confidenceScore: parseInt(i.confidence_score),
    businessImpact: i.business_impact,
    recommendedAction: i.recommended_action,
    timestamp: i.timestamp,
    status: i.status,
    provider: i.provider,
    amount: parseFloat(i.amount)
  }));

  const formattedResolutions: AutoResolutionLog[] = autoResolutions.map((r: any) => ({
    id: r.id,
    txnId: r.txn_id,
    category: r.category,
    action: r.action,
    result: r.result,
    timestamp: r.timestamp,
    timeTakenMs: parseInt(r.time_taken_ms),
    engineVersion: r.engine_version
  }));

  const formattedAlerts: AlertNotification[] = alerts.map((a: any) => ({
    id: a.id,
    title: a.title,
    priority: a.priority,
    category: a.category,
    timestamp: a.timestamp,
    message: a.message,
    actionRequired: a.action_required,
    isRead: !!a.is_read
  }));

  const formattedAuditLogs: AuditLog[] = auditLogs.map((l: any) => ({
    id: l.id,
    action: l.action,
    entity: l.entity,
    entityId: l.entity_id,
    performedBy: l.performed_by,
    timestamp: l.timestamp,
    details: l.details,
    ipAddress: l.ip_address
  }));

  return {
    orders: formattedOrders,
    transactions: formattedTransactions,
    aiInsights: formattedInsights,
    autoResolutions: formattedResolutions,
    alerts: formattedAlerts,
    auditLogs: formattedAuditLogs
  };
}

// User Actions
export async function dbGetUser(emailOrEmpId: string) {
  if (!sqlClient) throw new Error("Database client not initialized");
  await initializeDatabase();

  const isEmail = emailOrEmpId.includes("@");
  let result;
  if (isEmail) {
    result = await sqlClient`SELECT * FROM users WHERE LOWER(email) = ${emailOrEmpId.toLowerCase()}`;
  } else {
    result = await sqlClient`SELECT * FROM users WHERE LOWER(employee_id) = ${emailOrEmpId.toLowerCase()}`;
  }
  
  if (result.length === 0) return null;
  const u = result[0];
  return {
    name: u.name,
    email: u.email,
    companyName: u.company_name,
    password: u.password,
    employeeId: u.employee_id || undefined
  };
}

export async function dbCreateUser(user: any) {
  if (!sqlClient) throw new Error("Database client not initialized");
  await initializeDatabase();

  await sqlClient`
    INSERT INTO users (name, email, company_name, password, employee_id)
    VALUES (${user.name}, ${user.email}, ${user.companyName}, ${user.password}, ${user.employeeId || null})
  `;
  return true;
}

// Mutations
export async function dbAddSimulationWebhook(payload: {
  order: MerchantOrder;
  transaction: PaymentTransaction;
  insight?: AiInsight;
  alert?: AlertNotification;
  autoResolution?: AutoResolutionLog;
}) {
  if (!sqlClient) throw new Error("Database client not initialized");
  await initializeDatabase();

  const { order, transaction, insight, alert, autoResolution } = payload;

  // Insert Order
  await sqlClient`
    INSERT INTO merchant_orders (order_id, customer_name, customer_email, amount, currency, status, payment_status, created_time, reconciliation_status, provider, utr)
    VALUES (${order.orderId}, ${order.customerName}, ${order.customerEmail}, ${order.amount}, ${order.currency}, ${order.status}, ${order.paymentStatus}, ${order.createdTime}, ${order.reconciliationStatus}, ${order.provider}, ${order.utr || null})
    ON CONFLICT (order_id) DO UPDATE SET
      status = EXCLUDED.status,
      payment_status = EXCLUDED.payment_status,
      reconciliation_status = EXCLUDED.reconciliation_status,
      utr = EXCLUDED.utr
  `;

  // Insert Transaction
  await sqlClient`
    INSERT INTO payment_transactions (id, utr, rrn, order_id, provider, amount, currency, status, settlement_status, timestamp, bank, customer_vpa, webhook_received, reconciliation_status)
    VALUES (${transaction.id}, ${transaction.utr}, ${transaction.rrn}, ${transaction.orderId}, ${transaction.provider}, ${transaction.amount}, ${transaction.currency}, ${transaction.status}, ${transaction.settlementStatus}, ${transaction.timestamp}, ${transaction.bank}, ${transaction.customerVpa}, ${transaction.webhookReceived}, ${transaction.reconciliationStatus})
    ON CONFLICT (id) DO UPDATE SET
      status = EXCLUDED.status,
      settlement_status = EXCLUDED.settlement_status,
      webhook_received = EXCLUDED.webhook_received,
      reconciliation_status = EXCLUDED.reconciliation_status
  `;

  if (insight) {
    await sqlClient`
      INSERT INTO ai_insights (id, txn_id, order_id, category, reason, confidence_score, business_impact, recommended_action, timestamp, status, provider, amount)
      VALUES (${insight.id}, ${insight.txnId}, ${insight.orderId}, ${insight.category}, ${insight.reason}, ${insight.confidenceScore}, ${insight.businessImpact}, ${insight.recommendedAction}, ${insight.timestamp}, ${insight.status}, ${insight.provider}, ${insight.amount})
      ON CONFLICT (id) DO UPDATE SET
        status = EXCLUDED.status,
        reason = EXCLUDED.reason,
        confidence_score = EXCLUDED.confidence_score,
        business_impact = EXCLUDED.business_impact,
        recommended_action = EXCLUDED.recommended_action
    `;
  }

  if (alert) {
    await sqlClient`
      INSERT INTO alert_notifications (id, title, priority, category, timestamp, message, action_required, is_read)
      VALUES (${alert.id}, ${alert.title}, ${alert.priority}, ${alert.category}, ${alert.timestamp}, ${alert.message}, ${alert.actionRequired}, ${alert.isRead})
    `;
  }

  if (autoResolution) {
    await sqlClient`
      INSERT INTO auto_resolution_logs (id, txn_id, category, action, result, timestamp, time_taken_ms, engine_version)
      VALUES (${autoResolution.id}, ${autoResolution.txnId}, ${autoResolution.category}, ${autoResolution.action}, ${autoResolution.result}, ${autoResolution.timestamp}, ${autoResolution.timeTakenMs}, ${autoResolution.engineVersion})
    `;
  }

  return true;
}

export async function dbResolveInsight(insightId: string) {
  if (!sqlClient) throw new Error("Database client not initialized");
  await initializeDatabase();

  await sqlClient`
    UPDATE ai_insights
    SET status = 'RESOLVED'
    WHERE id = ${insightId}
  `;
  return true;
}

export async function dbMarkAlertRead(alertId: string) {
  if (!sqlClient) throw new Error("Database client not initialized");
  await initializeDatabase();

  await sqlClient`
    UPDATE alert_notifications
    SET is_read = TRUE
    WHERE id = ${alertId}
  `;
  return true;
}

export async function dbRetryWebhook(payload: {
  txnId: string;
  orderId: string;
  updatedTxn: PaymentTransaction;
  updatedOrder: MerchantOrder;
  auditLog: AuditLog;
}) {
  if (!sqlClient) throw new Error("Database client not initialized");
  await initializeDatabase();

  const { txnId, orderId, updatedTxn, updatedOrder, auditLog } = payload;

  await sqlClient`
    UPDATE payment_transactions
    SET webhook_received = ${updatedTxn.webhookReceived}, reconciliation_status = ${updatedTxn.reconciliationStatus}
    WHERE id = ${txnId}
  `;

  await sqlClient`
    UPDATE merchant_orders
    SET status = ${updatedOrder.status}, payment_status = ${updatedOrder.paymentStatus}, reconciliation_status = ${updatedOrder.reconciliationStatus}
    WHERE order_id = ${orderId}
  `;

  await sqlClient`
    UPDATE ai_insights
    SET status = 'RESOLVED'
    WHERE txn_id = ${txnId}
  `;

  await sqlClient`
    INSERT INTO audit_logs (id, action, entity, entity_id, performed_by, timestamp, details, ip_address)
    VALUES (${auditLog.id}, ${auditLog.action}, ${auditLog.entity}, ${auditLog.entityId}, ${auditLog.performedBy}, ${auditLog.timestamp}, ${auditLog.details}, ${auditLog.ipAddress})
  `;

  return true;
}

export async function dbReconcileTransaction(payload: {
  txnId: string;
  updatedTxn: PaymentTransaction;
  auditLog: AuditLog;
}) {
  if (!sqlClient) throw new Error("Database client not initialized");
  await initializeDatabase();

  const { txnId, updatedTxn, auditLog } = payload;

  await sqlClient`
    UPDATE payment_transactions
    SET reconciliation_status = ${updatedTxn.reconciliationStatus}
    WHERE id = ${txnId}
  `;

  await sqlClient`
    INSERT INTO audit_logs (id, action, entity, entity_id, performed_by, timestamp, details, ip_address)
    VALUES (${auditLog.id}, ${auditLog.action}, ${auditLog.entity}, ${auditLog.entityId}, ${auditLog.performedBy}, ${auditLog.timestamp}, ${auditLog.details}, ${auditLog.ipAddress})
  `;

  return true;
}

export async function dbMarkTransactionResolved(payload: {
  txnId: string;
  orderId: string;
  updatedTxn: PaymentTransaction;
  updatedOrder: MerchantOrder;
  auditLog: AuditLog;
}) {
  if (!sqlClient) throw new Error("Database client not initialized");
  await initializeDatabase();

  const { txnId, orderId, updatedTxn, updatedOrder, auditLog } = payload;

  await sqlClient`
    UPDATE payment_transactions
    SET reconciliation_status = ${updatedTxn.reconciliationStatus}
    WHERE id = ${txnId}
  `;

  await sqlClient`
    UPDATE merchant_orders
    SET reconciliation_status = ${updatedOrder.reconciliationStatus}
    WHERE order_id = ${orderId}
  `;

  await sqlClient`
    UPDATE ai_insights
    SET status = 'RESOLVED'
    WHERE txn_id = ${txnId}
  `;

  await sqlClient`
    INSERT INTO audit_logs (id, action, entity, entity_id, performed_by, timestamp, details, ip_address)
    VALUES (${auditLog.id}, ${auditLog.action}, ${auditLog.entity}, ${auditLog.entityId}, ${auditLog.performedBy}, ${auditLog.timestamp}, ${auditLog.details}, ${auditLog.ipAddress})
  `;

  return true;
}

export async function dbRefundTransaction(payload: {
  txnId: string;
  orderId: string;
  updatedTxn: PaymentTransaction;
  updatedOrder: MerchantOrder;
  auditLog: AuditLog;
}) {
  if (!sqlClient) throw new Error("Database client not initialized");
  await initializeDatabase();

  const { txnId, orderId, updatedTxn, updatedOrder, auditLog } = payload;

  await sqlClient`
    UPDATE payment_transactions
    SET status = ${updatedTxn.status}, settlement_status = ${updatedTxn.settlementStatus}, reconciliation_status = ${updatedTxn.reconciliationStatus}
    WHERE id = ${txnId}
  `;

  await sqlClient`
    UPDATE merchant_orders
    SET status = ${updatedOrder.status}, payment_status = ${updatedOrder.paymentStatus}, reconciliation_status = ${updatedOrder.reconciliationStatus}
    WHERE order_id = ${orderId}
  `;

  await sqlClient`
    UPDATE ai_insights
    SET status = 'RESOLVED'
    WHERE txn_id = ${txnId}
  `;

  await sqlClient`
    INSERT INTO audit_logs (id, action, entity, entity_id, performed_by, timestamp, details, ip_address)
    VALUES (${auditLog.id}, ${auditLog.action}, ${auditLog.entity}, ${auditLog.entityId}, ${auditLog.performedBy}, ${auditLog.timestamp}, ${auditLog.details}, ${auditLog.ipAddress})
  `;

  return true;
}
