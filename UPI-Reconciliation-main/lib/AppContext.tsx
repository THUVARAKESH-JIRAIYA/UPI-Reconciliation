"use client";

import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import {
  MerchantOrder,
  PaymentTransaction,
  AiInsight,
  AlertNotification,
  AuditLog,
  AutoResolutionLog,
  NavTab,
  PaymentProvider,
  PaymentStatus,
} from "./types";
import {
  INITIAL_ORDERS,
  INITIAL_TRANSACTIONS,
  INITIAL_AI_INSIGHTS,
  INITIAL_AUTO_RESOLUTIONS,
  INITIAL_ALERTS,
  INITIAL_AUDIT_LOGS,
} from "./data";
import { classifyTransactionMismatch } from "./decision-tree";
import { generateHeuristicAiInsight, fetchGeminiInsight } from "./ai-gemini";

interface AppContextType {
  // Theme & Nav
  theme: "light" | "dark";
  toggleTheme: () => void;
  activeTab: NavTab;
  setActiveTab: (tab: NavTab) => void;
  selectedProvider: string;
  setSelectedProvider: (provider: string) => void;
  dbConnected: boolean;

  // Modals & Drawers
  searchOpen: boolean;
  setSearchOpen: (open: boolean) => void;
  aiDrawerOpen: boolean;
  setAiDrawerOpen: (open: boolean) => void;
  selectedTxnDetail: PaymentTransaction | null;
  setSelectedTxnDetail: (txn: PaymentTransaction | null) => void;
  selectedAiQuery: string | null;
  setSelectedAiQuery: (query: string | null) => void;

  // Simulator
  isSimulating: boolean;
  setIsSimulating: (sim: boolean) => void;
  simIntervalMs: number;
  setSimIntervalMs: (ms: number) => void;
  triggerManualWebhook: (provider?: PaymentProvider, status?: PaymentStatus) => void;

  // Data Collections
  orders: MerchantOrder[];
  transactions: PaymentTransaction[];
  aiInsights: AiInsight[];
  autoResolutions: AutoResolutionLog[];
  alerts: AlertNotification[];
  auditLogs: AuditLog[];

  // Actions
  resolveInsight: (insightId: string) => Promise<void>;
  markAlertRead: (id: string) => void;
  exportCsv: (data: any[], filename: string) => void;
  retryWebhook: (txnId: string) => Promise<void>;
  reconcileTransaction: (txnId: string) => Promise<void>;
  markTransactionResolved: (txnId: string) => Promise<void>;
  refundTransaction: (txnId: string) => Promise<void>;

  // Real-time Metrics
  stats: {
    todayTxns: number;
    successfulPayments: number;
    failedPayments: number;
    pendingPayments: number;
    duplicatePayments: number;
    stuckPayments: number;
    settlementDelays: number;
    refundRequests: number;
    activeAlerts: number;
    autoResolvedCases: number;
    manualInterventionRequired: number;
  };
  // Auth state & actions
  isAuthenticated: boolean;
  user: { name: string; email: string; companyName: string; employeeId?: string } | null;
  login: (email: string, password: string, rememberMe: boolean) => Promise<boolean>;
  signup: (name: string, emailOrEmpId: string, companyName: string, password: string) => Promise<boolean>;
  logout: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Light theme as default
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [activeTab, setActiveTab] = useState<NavTab>("dashboard");
  const [selectedProvider, setSelectedProvider] = useState<string>("All Providers");

  // Auth State
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [user, setUser] = useState<{ name: string; email: string; companyName: string; employeeId?: string } | null>(null);
  const [dbConnected, setDbConnected] = useState<boolean>(false);

  // Initialize Auth
  useEffect(() => {
    if (typeof window !== "undefined") {
      const existingUsers = localStorage.getItem("RECONPULSE_USERS");
      if (!existingUsers) {
        localStorage.setItem(
          "RECONPULSE_USERS",
          JSON.stringify([
            {
              name: "PayGlobe Admin",
              email: "admin@reconpulse.com",
              companyName: "PayGlobe Merchant",
              password: "password123",
            },
          ])
        );
      }

      const savedUser = localStorage.getItem("RECONPULSE_CURRENT_USER") || sessionStorage.getItem("RECONPULSE_CURRENT_USER");
      if (savedUser) {
        setUser(JSON.parse(savedUser));
        setIsAuthenticated(true);
      }
    }
  }, []);

  const login = async (email: string, password: string, rememberMe: boolean): Promise<boolean> => {
    await new Promise((resolve) => setTimeout(resolve, 800));
    if (typeof window === "undefined") return false;

    if (dbConnected) {
      try {
        const res = await fetch("/api/db", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: "auth-login",
            payload: { emailOrEmpId: email, password }
          })
        });
        const data = await res.json();
        if (data.success && data.user) {
          setUser(data.user);
          setIsAuthenticated(true);
          if (rememberMe) {
            localStorage.setItem("RECONPULSE_CURRENT_USER", JSON.stringify(data.user));
          } else {
            sessionStorage.setItem("RECONPULSE_CURRENT_USER", JSON.stringify(data.user));
          }
          return true;
        }
        return false;
      } catch (err) {
        console.error("Database login failed, falling back to local list:", err);
      }
    }

    const usersStr = localStorage.getItem("RECONPULSE_USERS");
    const usersList = usersStr ? JSON.parse(usersStr) : [];

    const foundUser = usersList.find(
      (u: any) =>
        (u.email.toLowerCase() === email.toLowerCase() || u.employeeId?.toLowerCase() === email.toLowerCase()) &&
        u.password === password
    );

    if (foundUser) {
      const userSession = {
        name: foundUser.name,
        email: foundUser.email,
        companyName: foundUser.companyName,
        employeeId: foundUser.employeeId,
      };
      setUser(userSession);
      setIsAuthenticated(true);

      if (rememberMe) {
        localStorage.setItem("RECONPULSE_CURRENT_USER", JSON.stringify(userSession));
      } else {
        sessionStorage.setItem("RECONPULSE_CURRENT_USER", JSON.stringify(userSession));
      }
      return true;
    }
    return false;
  };

  const signup = async (
    name: string,
    emailOrEmpId: string,
    companyName: string,
    password: string
  ): Promise<boolean> => {
    await new Promise((resolve) => setTimeout(resolve, 800));
    if (typeof window === "undefined") return false;

    if (dbConnected) {
      try {
        const res = await fetch("/api/db", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: "auth-signup",
            payload: { name, emailOrEmpId, companyName, password }
          })
        });
        const data = await res.json();
        if (data.success && data.user) {
          setUser(data.user);
          setIsAuthenticated(true);
          localStorage.setItem("RECONPULSE_CURRENT_USER", JSON.stringify(data.user));
          return true;
        } else {
          throw new Error(data.error || "Signup failed");
        }
      } catch (err: any) {
        console.error("Database signup failed:", err);
        throw err;
      }
    }

    const usersStr = localStorage.getItem("RECONPULSE_USERS");
    const usersList = usersStr ? JSON.parse(usersStr) : [];

    const isEmail = emailOrEmpId.includes("@");
    const exists = usersList.some(
      (u: any) =>
        u.email.toLowerCase() === emailOrEmpId.toLowerCase() ||
        u.employeeId?.toLowerCase() === emailOrEmpId.toLowerCase()
    );

    if (exists) {
      throw new Error("User already exists with this email or employee ID.");
    }

    const newUser = {
      name,
      email: isEmail ? emailOrEmpId : `${emailOrEmpId}@reconpulse.com`,
      employeeId: !isEmail ? emailOrEmpId : undefined,
      companyName,
      password,
    };

    const updatedUsers = [...usersList, newUser];
    localStorage.setItem("RECONPULSE_USERS", JSON.stringify(updatedUsers));

    const userSession = {
      name: newUser.name,
      email: newUser.email,
      companyName: newUser.companyName,
      employeeId: newUser.employeeId,
    };
    setUser(userSession);
    setIsAuthenticated(true);
    localStorage.setItem("RECONPULSE_CURRENT_USER", JSON.stringify(userSession));

    return true;
  };

  const logout = () => {
    setUser(null);
    setIsAuthenticated(false);
    if (typeof window !== "undefined") {
      localStorage.removeItem("RECONPULSE_CURRENT_USER");
      sessionStorage.removeItem("RECONPULSE_CURRENT_USER");
    }
  };

  const [searchOpen, setSearchOpen] = useState<boolean>(false);
  const [aiDrawerOpen, setAiDrawerOpen] = useState<boolean>(false);
  const [selectedTxnDetail, setSelectedTxnDetail] = useState<PaymentTransaction | null>(null);
  const [selectedAiQuery, setSelectedAiQuery] = useState<string | null>(null);

  const [isSimulating, setIsSimulating] = useState<boolean>(true);
  const [simIntervalMs, setSimIntervalMs] = useState<number>(4000);

  const [orders, setOrders] = useState<MerchantOrder[]>(INITIAL_ORDERS);
  const [transactions, setTransactions] = useState<PaymentTransaction[]>(INITIAL_TRANSACTIONS);
  const [aiInsights, setAiInsights] = useState<AiInsight[]>(INITIAL_AI_INSIGHTS);
  const [autoResolutions, setAutoResolutions] = useState<AutoResolutionLog[]>(INITIAL_AUTO_RESOLUTIONS);
  const [alerts, setAlerts] = useState<AlertNotification[]>(INITIAL_ALERTS);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>(INITIAL_AUDIT_LOGS);

  // Initialize State from Neon DB if connected
  useEffect(() => {
    const initDbState = async () => {
      try {
        const res = await fetch("/api/db");
        const data = await res.json();
        if (data.dbConnected) {
          setDbConnected(true);
          if (data.orders) setOrders(data.orders);
          if (data.transactions) setTransactions(data.transactions);
          if (data.aiInsights) setAiInsights(data.aiInsights);
          if (data.autoResolutions) setAutoResolutions(data.autoResolutions);
          if (data.alerts) setAlerts(data.alerts);
          if (data.auditLogs) setAuditLogs(data.auditLogs);
        } else {
          setDbConnected(false);
          console.log("Neon DB not connected. Using local storage fallback.");
        }
      } catch (error) {
        setDbConnected(false);
        console.error("Failed to query database state, using local fallback:", error);
      }
    };
    initDbState();
  }, []);

  // Computed stats
  const stats = React.useMemo(() => {
    return {
      todayTxns: 142850 + transactions.length,
      successfulPayments: transactions.filter((t) => t.status === "SUCCESS").length + 139500,
      failedPayments: transactions.filter((t) => t.status === "FAILED").length + 1240,
      pendingPayments: transactions.filter((t) => t.status === "PENDING").length + 680,
      duplicatePayments: transactions.filter((t) => t.reconciliationStatus === "DUPLICATE_PAYMENT").length + 289,
      stuckPayments: transactions.filter((t) => t.status === "TIMEOUT" || t.settlementStatus === "PROCESSING").length + 215,
      settlementDelays: transactions.filter((t) => t.reconciliationStatus === "SETTLEMENT_DELAY").length + 412,
      refundRequests: transactions.filter((t) => t.status === "PARTIAL_REFUND" || t.reconciliationStatus === "DUPLICATE_PAYMENT").length + 78,
      activeAlerts: alerts.filter((a) => !a.isRead).length,
      autoResolvedCases: autoResolutions.length + 1890,
      manualInterventionRequired: aiInsights.filter((i) => i.status === "OPEN").length,
    };
  }, [transactions, alerts, autoResolutions, aiInsights]);

  // Theme toggling
  useEffect(() => {
    const root = document.documentElement;
    if (theme === "dark") {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === "dark" ? "light" : "dark"));
  };

  // Ctrl+K shortcut
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  // Webhook simulator
  const triggerManualWebhook = useCallback(
    (customProvider?: PaymentProvider, customStatus?: PaymentStatus) => {
      const providers: PaymentProvider[] = ["PhonePe", "Google Pay", "Paytm", "Razorpay", "Stripe"];
      const statuses: PaymentStatus[] = ["SUCCESS", "SUCCESS", "SUCCESS", "PENDING", "FAILED", "TIMEOUT", "DUPLICATE", "PARTIAL_REFUND"];
      const banks = ["HDFC Bank", "ICICI Bank", "SBI UPI", "Axis Bank", "Paytm PG"];
      const names = ["Ankit Sharma", "Deepika R", "Rohan Verma", "Sonia Kapoor", "Manish Pandey", "Divya Nair"];

      const provider = customProvider || providers[Math.floor(Math.random() * providers.length)];
      const status = customStatus || statuses[Math.floor(Math.random() * statuses.length)];
      const bank = banks[Math.floor(Math.random() * banks.length)];
      const name = names[Math.floor(Math.random() * names.length)];
      const amount = Math.floor(Math.random() * 6000) + 200;

      const newTxnId = `TXN${Math.floor(10300 + Math.random() * 90000)}`;
      const newOrderId = `ORD-${Math.floor(98300 + Math.random() * 90000)}`;
      const newUtr = `4289${Math.floor(10000000 + Math.random() * 90000000)}`;
      const timestamp = new Date().toLocaleTimeString("en-US", { hour12: false }) + " IST";

      const newOrder: MerchantOrder = {
        orderId: newOrderId,
        customerName: name,
        customerEmail: `${name.toLowerCase().replace(" ", ".")}@gmail.com`,
        amount,
        currency: "INR",
        status: status === "SUCCESS" ? "COMPLETED" : status === "PENDING" ? "PENDING" : "FAILED",
        paymentStatus: status,
        createdTime: timestamp,
        reconciliationStatus: "MATCHED",
        provider,
        utr: newUtr,
      };

      const newTxn: PaymentTransaction = {
        id: newTxnId,
        utr: newUtr,
        rrn: `RRN-${Math.floor(99000000 + Math.random() * 900000)}`,
        orderId: newOrderId,
        provider,
        amount,
        currency: "INR",
        status,
        settlementStatus: status === "SUCCESS" ? "SETTLED" : status === "PENDING" ? "PROCESSING" : "UNSETTLED",
        timestamp,
        bank,
        customerVpa: `${name.toLowerCase().replace(" ", ".")}@upi`,
        webhookReceived: status !== "FAILED",
        reconciliationStatus: "MATCHED",
      };

      const classification = classifyTransactionMismatch(newTxn, newOrder, transactions);
      newTxn.reconciliationStatus = classification.category;
      newOrder.reconciliationStatus = classification.category;

      setOrders((prev) => [newOrder, ...prev.slice(0, 49)]);
      setTransactions((prev) => [newTxn, ...prev.slice(0, 49)]);

      if (classification.category !== "MATCHED") {
        const insightResult = generateHeuristicAiInsight(newTxn, newOrder);
        const newInsightId = `INS-${Math.floor(100 + Math.random() * 900)}`;

        const newInsight: AiInsight = {
          id: newInsightId,
          txnId: newTxn.id,
          orderId: newTxn.orderId,
          category: classification.category,
          reason: insightResult.reason,
          confidenceScore: Math.round(insightResult.confidenceScore * 100),
          businessImpact: insightResult.businessImpact,
          recommendedAction: insightResult.recommendedAction,
          timestamp: "Just now",
          status: "OPEN",
          provider,
          amount,
        };
        setAiInsights((prev) => [newInsight, ...prev]);

        // Attempt live Gemini AI enhancement in background
        const savedKey = typeof window !== "undefined" ? localStorage.getItem("GEMINI_API_KEY_OVERRIDE") : undefined;
        fetchGeminiInsight(newTxn, newOrder, savedKey || undefined).then((liveResult) => {
          if (liveResult && liveResult.reason) {
            setAiInsights((prev) =>
              prev.map((ins) =>
                ins.id === newInsightId
                  ? {
                      ...ins,
                      reason: liveResult.reason,
                      confidenceScore: Math.round((liveResult.confidenceScore || 0.9) * 100),
                      businessImpact: liveResult.businessImpact,
                      recommendedAction: liveResult.recommendedAction,
                    }
                  : ins
              )
            );
            // Sync Gemini AI insight enhancements to DB
            if (dbConnected) {
              fetch("/api/db", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                  action: "add-simulation-webhook",
                  payload: {
                    order: newOrder,
                    transaction: newTxn,
                    insight: {
                      ...newInsight,
                      reason: liveResult.reason,
                      confidenceScore: Math.round((liveResult.confidenceScore || 0.9) * 100),
                      businessImpact: liveResult.businessImpact,
                      recommendedAction: liveResult.recommendedAction
                    }
                  }
                })
              }).catch((err) => console.error("Failed to sync live Gemini insight update:", err));
            }
          }
        });

        const newAlert: AlertNotification = {
          id: `ALT-${Math.floor(200 + Math.random() * 800)}`,
          title: `New Anomaly: ${classification.category.replace("_", " ")}`,
          priority: classification.category === "DUPLICATE_PAYMENT" ? "CRITICAL" : "HIGH",
          category: classification.category,
          timestamp,
          message: insightResult.reason,
          actionRequired: insightResult.recommendedAction,
          isRead: false,
        };
        setAlerts((prev) => [newAlert, ...prev]);

        // Sync webhook simulation results to database
        if (dbConnected) {
          fetch("/api/db", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              action: "add-simulation-webhook",
              payload: {
                order: newOrder,
                transaction: newTxn,
                insight: newInsight,
                alert: newAlert
              }
            })
          }).catch((err) => console.error("Failed to sync webhook simulation:", err));
        }

        // Auto-resolution
        setTimeout(() => {
          const autoLog: AutoResolutionLog = {
            id: `ARL-${Math.floor(100 + Math.random() * 900)}`,
            txnId: newTxn.id,
            category: classification.category,
            action: insightResult.recommendedAction,
            result: "SUCCESS",
            timestamp: new Date().toLocaleTimeString("en-US", { hour12: false }) + " IST",
            timeTakenMs: Math.floor(800 + Math.random() * 2000),
            engineVersion: "v4.2.1",
          };
          setAutoResolutions((prev) => [autoLog, ...prev]);
          setAiInsights((prev) =>
            prev.map((ins) => (ins.txnId === newTxn.id ? { ...ins, status: "RESOLVED" } : ins))
          );

          // Sync auto resolution to database
          if (dbConnected) {
            fetch("/api/db", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                action: "add-simulation-webhook",
                payload: {
                  order: { ...newOrder, status: "COMPLETED", paymentStatus: "SUCCESS", reconciliationStatus: "MATCHED" },
                  transaction: { ...newTxn, reconciliationStatus: "MATCHED" },
                  insight: { ...newInsight, status: "RESOLVED" },
                  autoResolution: autoLog
                }
              })
            }).catch((err) => console.error("Failed to sync auto-resolution webhook update:", err));
          }
        }, 3000);
      } else {
        // MATCHED (SUCCESS) - Sync webhook simulation results to database without alerts/insights
        if (dbConnected) {
          fetch("/api/db", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              action: "add-simulation-webhook",
              payload: {
                order: newOrder,
                transaction: newTxn
              }
            })
          }).catch((err) => console.error("Failed to sync successful webhook simulation:", err));
        }
      }
    },
    [transactions, dbConnected]
  );

  // Auto-simulation interval
  useEffect(() => {
    if (!isSimulating) return;
    const interval = setInterval(() => {
      triggerManualWebhook();
    }, simIntervalMs);
    return () => clearInterval(interval);
  }, [isSimulating, simIntervalMs, triggerManualWebhook]);

  const resolveInsight = async (insightId: string) => {
    setAiInsights((prev) =>
      prev.map((insight) =>
        insight.id === insightId ? { ...insight, status: "RESOLVED" as const } : insight
      )
    );

    if (dbConnected) {
      try {
        await fetch("/api/db", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: "resolve-insight",
            payload: { insightId }
          })
        });
      } catch (err) {
        console.error("Failed to resolve insight in database:", err);
      }
    }
  };

  const markAlertRead = (id: string) => {
    setAlerts((prev) =>
      prev.map((alert) => (alert.id === id ? { ...alert, isRead: true } : alert))
    );

    if (dbConnected) {
      fetch("/api/db", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "mark-alert-read",
          payload: { alertId: id }
        })
      }).catch((err) => console.error("Failed to mark alert read in database:", err));
    }
  };

  const exportCsv = (data: any[], filename: string) => {
    if (!data.length) return;
    const headers = Object.keys(data[0]).join(",");
    const rows = data.map((obj) => Object.values(obj).map((val) => `"${val}"`).join(","));
    const csvContent = "data:text/csv;charset=utf-8," + [headers, ...rows].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `${filename}_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const retryWebhook = async (txnId: string) => {
    const targetTxn = transactions.find((t) => t.id === txnId);
    if (!targetTxn) return;

    let updatedTxn: PaymentTransaction | undefined;
    setTransactions((prevTxns) =>
      prevTxns.map((t) => {
        if (t.id === txnId) {
          const updated = { ...t, webhookReceived: true, reconciliationStatus: "MATCHED" as const };
          updatedTxn = updated;
          if (selectedTxnDetail && selectedTxnDetail.id === txnId) {
            setSelectedTxnDetail(updated);
          }
          return updated;
        }
        return t;
      })
    );

    let updatedOrder: MerchantOrder | undefined;
    setOrders((prevOrders) =>
      prevOrders.map((o) => {
        if (o.orderId === targetTxn.orderId) {
          const updated = { ...o, status: "COMPLETED" as const, paymentStatus: "SUCCESS" as const, reconciliationStatus: "MATCHED" as const };
          updatedOrder = updated;
          return updated;
        }
        return o;
      })
    );

    setAiInsights((prevInsights) =>
      prevInsights.map((i) => (i.txnId === txnId ? { ...i, status: "RESOLVED" as const } : i))
    );

    const auditId = `AUD-${Math.floor(100 + Math.random() * 900)}`;
    const newLog: AuditLog = {
      id: auditId,
      action: "WEBHOOK_RETRY_SUCCESS",
      entity: "Transaction",
      entityId: txnId,
      performedBy: user?.name || "Operator",
      timestamp: new Date().toLocaleTimeString("en-US", { hour12: false }) + " IST",
      details: `Webhook successfully retried and verified for TXN ${txnId}. Order status reconciled to COMPLETED.`,
      ipAddress: "127.0.0.1",
    };
    setAuditLogs((prev) => [newLog, ...prev]);

    if (dbConnected && updatedTxn && updatedOrder) {
      try {
        await fetch("/api/db", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: "retry-webhook",
            payload: {
              txnId,
              orderId: targetTxn.orderId,
              updatedTxn,
              updatedOrder,
              auditLog: newLog
            }
          })
        });
      } catch (err) {
        console.error("Failed to sync retry-webhook to DB:", err);
      }
    }
  };

  const reconcileTransaction = async (txnId: string) => {
    await new Promise((resolve) => setTimeout(resolve, 800));

    let updatedTxn: PaymentTransaction | undefined;
    setTransactions((prevTxns) =>
      prevTxns.map((t) => {
        if (t.id === txnId) {
          const matchingOrder = orders.find((o) => o.orderId === t.orderId);
          if (matchingOrder) {
            const classification = classifyTransactionMismatch(t, matchingOrder, prevTxns);
            const updated = { ...t, reconciliationStatus: classification.category };
            updatedTxn = updated;
            if (selectedTxnDetail && selectedTxnDetail.id === txnId) {
              setSelectedTxnDetail(updated);
            }
            return updated;
          }
        }
        return t;
      })
    );

    const auditId = `AUD-${Math.floor(100 + Math.random() * 900)}`;
    const newLog: AuditLog = {
      id: auditId,
      action: "MANUAL_RECONCILIATION_RUN",
      entity: "Transaction",
      entityId: txnId,
      performedBy: user?.name || "Operator",
      timestamp: new Date().toLocaleTimeString("en-US", { hour12: false }) + " IST",
      details: `Manual reconciliation engine check executed for TXN ${txnId}.`,
      ipAddress: "127.0.0.1",
    };
    setAuditLogs((prev) => [newLog, ...prev]);

    if (dbConnected && updatedTxn) {
      try {
        await fetch("/api/db", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: "reconcile-transaction",
            payload: {
              txnId,
              updatedTxn,
              auditLog: newLog
            }
          })
        });
      } catch (err) {
        console.error("Failed to sync reconcile-transaction to DB:", err);
      }
    }
  };

  const markTransactionResolved = async (txnId: string) => {
    const targetTxn = transactions.find((t) => t.id === txnId);
    if (!targetTxn) return;

    let updatedTxn: PaymentTransaction | undefined;
    setTransactions((prevTxns) =>
      prevTxns.map((t) => {
        if (t.id === txnId) {
          const updated = { ...t, reconciliationStatus: "MATCHED" as const };
          updatedTxn = updated;
          if (selectedTxnDetail && selectedTxnDetail.id === txnId) {
            setSelectedTxnDetail(updated);
          }
          return updated;
        }
        return t;
      })
    );

    let updatedOrder: MerchantOrder | undefined;
    setOrders((prevOrders) =>
      prevOrders.map((o) => {
        if (o.orderId === targetTxn.orderId) {
          const updated = { ...o, reconciliationStatus: "MATCHED" as const };
          updatedOrder = updated;
          return updated;
        }
        return o;
      })
    );

    setAiInsights((prevInsights) =>
      prevInsights.map((i) => (i.txnId === txnId ? { ...i, status: "RESOLVED" as const } : i))
    );

    const auditId = `AUD-${Math.floor(100 + Math.random() * 900)}`;
    const newLog: AuditLog = {
      id: auditId,
      action: "MANUAL_RECONCILIATION_RESOLVED",
      entity: "Transaction",
      entityId: txnId,
      performedBy: user?.name || "Operator",
      timestamp: new Date().toLocaleTimeString("en-US", { hour12: false }) + " IST",
      details: `Transaction ${txnId} manually set to resolved/reconciled by operator.`,
      ipAddress: "127.0.0.1",
    };
    setAuditLogs((prev) => [newLog, ...prev]);

    if (dbConnected && updatedTxn && updatedOrder) {
      try {
        await fetch("/api/db", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: "mark-transaction-resolved",
            payload: {
              txnId,
              orderId: targetTxn.orderId,
              updatedTxn,
              updatedOrder,
              auditLog: newLog
            }
          })
        });
      } catch (err) {
        console.error("Failed to sync mark-transaction-resolved to DB:", err);
      }
    }
  };

  const refundTransaction = async (txnId: string) => {
    const targetTxn = transactions.find((t) => t.id === txnId);
    if (!targetTxn) return;

    let updatedTxn: PaymentTransaction | undefined;
    setTransactions((prevTxns) =>
      prevTxns.map((t) => {
        if (t.id === txnId) {
          const updated = { ...t, status: "FAILED" as const, settlementStatus: "UNSETTLED" as const, reconciliationStatus: "MATCHED" as const };
          updatedTxn = updated;
          if (selectedTxnDetail && selectedTxnDetail.id === txnId) {
            setSelectedTxnDetail(updated);
          }
          return updated;
        }
        return t;
      })
    );

    let updatedOrder: MerchantOrder | undefined;
    setOrders((prevOrders) =>
      prevOrders.map((o) => {
        if (o.orderId === targetTxn.orderId) {
          const updated = { ...o, status: "REFUNDED" as const, paymentStatus: "FAILED" as const, reconciliationStatus: "MATCHED" as const };
          updatedOrder = updated;
          return updated;
        }
        return o;
      })
    );

    setAiInsights((prevInsights) =>
      prevInsights.map((i) => (i.txnId === txnId ? { ...i, status: "RESOLVED" as const } : i))
    );

    const auditId = `AUD-${Math.floor(100 + Math.random() * 900)}`;
    const newLog: AuditLog = {
      id: auditId,
      action: "REFUND_PROCESSED",
      entity: "Transaction",
      entityId: txnId,
      performedBy: user?.name || "Operator",
      timestamp: new Date().toLocaleTimeString("en-US", { hour12: false }) + " IST",
      details: `Refund of ₹${targetTxn.amount.toLocaleString()} successfully processed and settled via provider gateway API.`,
      ipAddress: "127.0.0.1",
    };
    setAuditLogs((prev) => [newLog, ...prev]);

    if (dbConnected && updatedTxn && updatedOrder) {
      try {
        await fetch("/api/db", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: "refund-transaction",
            payload: {
              txnId,
              orderId: targetTxn.orderId,
              updatedTxn,
              updatedOrder,
              auditLog: newLog
            }
          })
        });
      } catch (err) {
        console.error("Failed to sync refund-transaction to DB:", err);
      }
    }
  };

  return (
    <AppContext.Provider
      value={{
        theme,
        toggleTheme,
        activeTab,
        setActiveTab,
        selectedProvider,
        setSelectedProvider,
        searchOpen,
        setSearchOpen,
        aiDrawerOpen,
        setAiDrawerOpen,
        selectedTxnDetail,
        setSelectedTxnDetail,
        selectedAiQuery,
        setSelectedAiQuery,
        isSimulating,
        setIsSimulating,
        simIntervalMs,
        setSimIntervalMs,
        triggerManualWebhook,
        orders,
        transactions,
        aiInsights,
        autoResolutions,
        alerts,
        auditLogs,
        resolveInsight,
        markAlertRead,
        exportCsv,
        retryWebhook,
        reconcileTransaction,
        markTransactionResolved,
        refundTransaction,
        stats,
        isAuthenticated,
        user,
        login,
        signup,
        logout,
        dbConnected,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error("useApp must be used within an AppProvider");
  }
  return context;
};
