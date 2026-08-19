"use client";

import React from "react";
import { useApp } from "@/lib/AppContext";
import {
  Activity, CheckCircle2, XCircle, Clock, Copy,
  AlertTriangle, RotateCcw, Bell, Zap, UserCheck, Layers,
} from "lucide-react";

export const KpiCards: React.FC = () => {
  const { stats, setActiveTab } = useApp();

  const cards = [
    { title: "Today's Transactions", value: stats.todayTxns.toLocaleString(), change: "+14.2% vs yesterday", icon: Activity, color: "text-blue-500 bg-blue-500/10 border-blue-500/20", tab: "transactions" as const },
    { title: "Successful Payments", value: stats.successfulPayments.toLocaleString(), change: "98.4% success rate", icon: CheckCircle2, color: "text-emerald-500 bg-emerald-500/10 border-emerald-500/20", tab: "transactions" as const },
    { title: "Failed Payments", value: stats.failedPayments.toLocaleString(), change: "0.8% failure rate", icon: XCircle, color: "text-rose-500 bg-rose-500/10 border-rose-500/20", tab: "transactions" as const },
    { title: "Pending Payments", value: stats.pendingPayments.toLocaleString(), change: "SLA < 1500ms", icon: Clock, color: "text-amber-500 bg-amber-500/10 border-amber-500/20", tab: "transactions" as const },
    { title: "Duplicate Payments", value: stats.duplicatePayments.toLocaleString(), change: "Auto-refunded", icon: Copy, color: "text-purple-500 bg-purple-500/10 border-purple-500/20", tab: "reconciliation" as const },
    { title: "Stuck Payments", value: stats.stuckPayments.toLocaleString(), change: "Switch timeout", icon: Layers, color: "text-orange-500 bg-orange-500/10 border-orange-500/20", tab: "reconciliation" as const },
    { title: "Settlement Delays", value: stats.settlementDelays.toLocaleString(), change: "Nodal bank SLA", icon: AlertTriangle, color: "text-yellow-500 bg-yellow-500/10 border-yellow-500/20", tab: "reconciliation" as const },
    { title: "Refund Requests", value: stats.refundRequests.toLocaleString(), change: "Partial & Full", icon: RotateCcw, color: "text-cyan-500 bg-cyan-500/10 border-cyan-500/20", tab: "auto-resolution" as const },
    { title: "Active Alerts", value: stats.activeAlerts.toString(), change: "Real-time stream", icon: Bell, color: "text-pink-500 bg-pink-500/10 border-pink-500/20", tab: "notifications" as const },
    { title: "Auto Resolved Cases", value: stats.autoResolvedCases.toLocaleString(), change: "Zero human work", icon: Zap, color: "text-teal-500 bg-teal-500/10 border-teal-500/20", tab: "auto-resolution" as const },
    { title: "Manual Intervention", value: stats.manualInterventionRequired.toString(), change: "Requires review", icon: UserCheck, color: "text-indigo-500 bg-indigo-500/10 border-indigo-500/20", tab: "ai-insights" as const },
  ];

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-3 sm:gap-4">
      {cards.map((card, idx) => {
        const Icon = card.icon;
        return (
          <div
            key={idx}
            onClick={() => setActiveTab(card.tab)}
            className="p-4 rounded-2xl bg-white dark:bg-[#0e1424] border border-slate-200/80 dark:border-slate-800 shadow-soft hover:shadow-lg transition-all duration-200 hover:-translate-y-0.5 cursor-pointer group relative overflow-hidden"
          >
            <div className="flex items-center justify-between space-x-2">
              <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 truncate">{card.title}</span>
              <div className={`p-2 rounded-xl border ${card.color} transition-transform group-hover:scale-110`}>
                <Icon className="h-4 w-4" />
              </div>
            </div>
            <div className="mt-3">
              <div className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight">
                {card.value}
              </div>
              <p className="text-[10px] font-semibold text-slate-400 dark:text-slate-500 mt-1 truncate">{card.change}</p>
            </div>
          </div>
        );
      })}
    </div>
  );
};
