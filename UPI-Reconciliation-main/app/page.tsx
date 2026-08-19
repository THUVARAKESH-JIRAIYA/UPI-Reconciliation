"use client";

import React, { useState, useEffect } from "react";
import { useApp } from "@/lib/AppContext";
import { useRouter } from "next/navigation";
import { Sidebar } from "@/components/Sidebar";
import { Navbar } from "@/components/Navbar";
import { KpiCards } from "@/components/KpiCards";
import { WebhookSimulator } from "@/components/WebhookSimulator";
import { OrdersView } from "@/components/OrdersView";
import { TransactionsView } from "@/components/TransactionsView";
import { ReconciliationView } from "@/components/ReconciliationView";
import { AiInsightsPanel } from "@/components/AiInsightsPanel";
import { AutoResolutionLog } from "@/components/AutoResolutionLog";
import { AnalyticsView } from "@/components/AnalyticsView";
import { ReportsView } from "@/components/ReportsView";
import { AlertsView } from "@/components/AlertsView";
import { SettingsView } from "@/components/SettingsView";
import { AuditLogsView } from "@/components/AuditLogsView";
import { AiCopilotDrawer } from "@/components/AiCopilotDrawer";
import { SearchModal } from "@/components/SearchModal";
import { TxnDetailModal } from "@/components/TxnDetailModal";
import { Activity, ArrowRight, Sparkles, Webhook } from "lucide-react";

export default function Home() {
  const { activeTab, setActiveTab, setAiDrawerOpen, isAuthenticated } = useApp();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const router = useRouter();

  useEffect(() => {
    if (!isAuthenticated) {
      router.push("/login");
    }
  }, [isAuthenticated, router]);

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-[#070a12]">
        <div className="flex flex-col items-center space-y-4">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-emerald-500 border-t-transparent"></div>
          <p className="text-sm font-semibold text-slate-500 dark:text-slate-400">Redirecting to login...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex bg-slate-50 dark:bg-[#070a12] text-slate-900 dark:text-slate-100 transition-colors duration-200 font-sans overflow-x-hidden">
      {/* Sidebar */}
      <Sidebar isOpenMobile={mobileMenuOpen} onCloseMobile={() => setMobileMenuOpen(false)} />

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0 lg:pl-64">
        <Navbar onOpenMobileMenu={() => setMobileMenuOpen(true)} />

        <main className="p-4 sm:p-6 lg:p-8 space-y-6 sm:space-y-8 flex-1 max-w-[1600px] w-full mx-auto">
          {/* Hero Banner */}
          <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-r from-slate-900 via-[#0e172a] to-slate-900 text-white relative overflow-hidden border border-slate-800 shadow-2xl">
            <div className="absolute top-0 right-0 -mt-12 -mr-12 w-80 h-80 rounded-full bg-emerald-500/10 blur-3xl pointer-events-none" />
            <div className="absolute bottom-0 left-1/3 -mb-12 w-64 h-64 rounded-full bg-teal-500/10 blur-3xl pointer-events-none" />
            <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
              <div className="space-y-3 max-w-3xl">
                <div className="inline-flex items-center space-x-2 px-3.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-extrabold tracking-wide">
                  <Activity className="h-3.5 w-3.5 animate-pulse text-emerald-400" />
                  <span>Real-Time UPI Reconciliation Engine • Active v4.2</span>
                </div>
                <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black tracking-tight text-white leading-tight">
                  Autonomous Transaction Reconciliation & Anomaly Resolution
                </h1>
                <p className="text-xs sm:text-sm text-slate-300 font-medium leading-relaxed">
                  Real-time monitoring across PhonePe, Google Pay, Paytm, Razorpay & Stripe. Automatic Decision Tree categorization, Gemini AI explanation, and zero-touch auto resolution.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <button
                  onClick={() => setActiveTab("webhook-simulator")}
                  className="px-4 py-2.5 rounded-2xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold border border-slate-700 transition-all flex items-center space-x-2"
                >
                  <Webhook className="h-4 w-4 text-emerald-400" />
                  <span>Webhook Simulator</span>
                </button>
                <button
                  onClick={() => setAiDrawerOpen(true)}
                  className="px-4 py-2.5 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white text-xs font-bold shadow-lg shadow-emerald-600/25 transition-all flex items-center space-x-2"
                >
                  <Sparkles className="h-4 w-4" />
                  <span>Ask Gemini AI</span>
                </button>
              </div>
            </div>
          </div>

          {/* Dashboard */}
          {activeTab === "dashboard" && (
            <div className="space-y-8 animate-in fade-in duration-300">
              <KpiCards />
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 space-y-8">
                  <ReconciliationView />
                  <TransactionsView />
                </div>
                <div className="space-y-8">
                  <AiInsightsPanel />
                  <AutoResolutionLog />
                </div>
              </div>
            </div>
          )}

          {activeTab === "orders" && (
            <div className="animate-in fade-in duration-300">
              <OrdersView />
            </div>
          )}

          {activeTab === "transactions" && (
            <div className="animate-in fade-in duration-300 space-y-6">
              <KpiCards />
              <TransactionsView />
            </div>
          )}

          {activeTab === "webhook-simulator" && (
            <div className="animate-in fade-in duration-300">
              <WebhookSimulator />
            </div>
          )}

          {activeTab === "reconciliation" && (
            <div className="animate-in fade-in duration-300">
              <ReconciliationView />
            </div>
          )}

          {activeTab === "ai-insights" && (
            <div className="animate-in fade-in duration-300">
              <AiInsightsPanel />
            </div>
          )}

          {activeTab === "auto-resolution" && (
            <div className="animate-in fade-in duration-300">
              <AutoResolutionLog />
            </div>
          )}

          {activeTab === "analytics" && (
            <div className="animate-in fade-in duration-300">
              <AnalyticsView />
            </div>
          )}

          {activeTab === "reports" && (
            <div className="animate-in fade-in duration-300">
              <ReportsView />
            </div>
          )}

          {activeTab === "notifications" && (
            <div className="animate-in fade-in duration-300">
              <AlertsView />
            </div>
          )}

          {activeTab === "settings" && (
            <div className="animate-in fade-in duration-300">
              <SettingsView />
            </div>
          )}

          {activeTab === "audit-logs" && (
            <div className="animate-in fade-in duration-300">
              <AuditLogsView />
            </div>
          )}
        </main>
      </div>

      {/* Modals */}
      <AiCopilotDrawer />
      <SearchModal />
      <TxnDetailModal />
    </div>
  );
}
