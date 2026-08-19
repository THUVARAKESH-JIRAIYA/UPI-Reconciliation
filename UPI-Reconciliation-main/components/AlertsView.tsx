"use client";

import React from "react";
import { useApp } from "@/lib/AppContext";
import { Bell, CheckCircle2 } from "lucide-react";

const priorityColors: Record<string, string> = {
  CRITICAL: "bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20",
  HIGH: "bg-orange-500/10 text-orange-600 dark:text-orange-400 border-orange-500/20",
  MEDIUM: "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20",
  LOW: "bg-slate-500/10 text-slate-600 dark:text-slate-400 border-slate-500/20",
};

export const AlertsView: React.FC = () => {
  const { alerts, markAlertRead } = useApp();

  return (
    <div className="space-y-6">
      <div className="p-6 rounded-3xl bg-white dark:bg-[#0e1424] border border-slate-200/80 dark:border-slate-800 shadow-soft space-y-4">
        <div className="flex items-center space-x-3">
          <div className="p-2 rounded-xl bg-pink-500/10 border border-pink-500/20">
            <Bell className="h-5 w-5 text-pink-500" />
          </div>
          <div>
            <h3 className="font-bold text-slate-900 dark:text-white text-sm">Alert Notifications</h3>
            <p className="text-[10px] text-slate-500 dark:text-slate-400">
              {alerts.filter((a) => !a.isRead).length} unread alerts
            </p>
          </div>
        </div>

        <div className="space-y-3">
          {alerts.map((alert) => (
            <div
              key={alert.id}
              className={`p-4 rounded-2xl border transition-all ${
                alert.isRead
                  ? "bg-slate-50 dark:bg-slate-900/40 border-slate-200 dark:border-slate-800 opacity-60"
                  : "bg-white dark:bg-[#0e1424] border-slate-200 dark:border-slate-700 shadow-sm"
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${priorityColors[alert.priority]}`}>
                      {alert.priority}
                    </span>
                    <span className="text-[10px] text-slate-400">{alert.timestamp}</span>
                  </div>
                  <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200 mb-1">{alert.title}</h4>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mb-2">{alert.message}</p>
                  <p className="text-[10px] font-semibold text-emerald-600 dark:text-emerald-400">
                    → {alert.actionRequired}
                  </p>
                </div>
                {!alert.isRead && (
                  <button
                    onClick={() => markAlertRead(alert.id)}
                    className="shrink-0 p-1.5 rounded-lg text-slate-400 hover:text-emerald-600 dark:hover:text-emerald-400 hover:bg-emerald-500/10 transition-all"
                    title="Mark as read"
                  >
                    <CheckCircle2 className="h-4 w-4" />
                  </button>
                )}
              </div>
            </div>
          ))}

          {alerts.length === 0 && (
            <div className="text-center py-12 text-slate-400 dark:text-slate-500 text-xs">
              <Bell className="h-8 w-8 mx-auto mb-2 opacity-30" />
              No alerts. All systems nominal.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
