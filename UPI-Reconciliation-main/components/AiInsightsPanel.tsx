"use client";

import React from "react";
import { useApp } from "@/lib/AppContext";
import { Sparkles, CheckCircle2, AlertTriangle, Clock, Zap } from "lucide-react";

export const AiInsightsPanel: React.FC = () => {
  const { aiInsights, resolveInsight, transactions, setSelectedTxnDetail } = useApp();

  const categoryColors: Record<string, string> = {
    DUPLICATE_PAYMENT: "text-purple-600 dark:text-purple-400 bg-purple-500/10 border-purple-500/20",
    AMOUNT_MISMATCH: "text-amber-600 dark:text-amber-400 bg-amber-500/10 border-amber-500/20",
    MISSING_WEBHOOK: "text-rose-600 dark:text-rose-400 bg-rose-500/10 border-rose-500/20",
    SETTLEMENT_DELAY: "text-blue-600 dark:text-blue-400 bg-blue-500/10 border-blue-500/20",
    TIMEOUT_REVERSAL: "text-orange-600 dark:text-orange-400 bg-orange-500/10 border-orange-500/20",
    PARTIAL_REFUND_MISMATCH: "text-cyan-600 dark:text-cyan-400 bg-cyan-500/10 border-cyan-500/20",
    MATCHED: "text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 border-emerald-500/20",
  };

  return (
    <div className="p-6 rounded-3xl bg-white dark:bg-[#0e1424] border border-slate-200/80 dark:border-slate-800 shadow-soft space-y-4">
      <div className="flex items-center space-x-3">
        <div className="p-2 rounded-xl bg-purple-500/10 border border-purple-500/20">
          <Sparkles className="h-5 w-5 text-purple-500" />
        </div>
        <div>
          <h3 className="font-bold text-slate-900 dark:text-white text-sm">AI Resolution Center</h3>
          <p className="text-[10px] text-slate-500 dark:text-slate-400">Gemini-powered anomaly insights</p>
        </div>
      </div>

      <div className="space-y-3 max-h-96 overflow-y-auto custom-scrollbar">
        {aiInsights.slice(0, 8).map((insight) => (
          <div
            key={insight.id}
            onClick={() => {
              const matchingTxn = transactions.find((t) => t.id === insight.txnId || t.orderId === insight.orderId);
              if (matchingTxn) {
                setSelectedTxnDetail(matchingTxn);
              }
            }}
            className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 space-y-2 cursor-pointer hover:border-indigo-500/40 dark:hover:border-indigo-500/35 hover:bg-slate-100/50 dark:hover:bg-slate-905 transition-all"
          >
            <div className="flex items-start justify-between gap-2">
              <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${categoryColors[insight.category] || categoryColors.MATCHED}`}>
                {insight.category.replace(/_/g, " ")}
              </span>
              <div className="flex items-center gap-1.5 shrink-0">
                {insight.status === "RESOLVED" ? (
                  <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                ) : insight.status === "ESCALATED" ? (
                  <AlertTriangle className="h-4 w-4 text-amber-500" />
                ) : (
                  <Clock className="h-4 w-4 text-rose-500" />
                )}
                <span className={`text-[10px] font-bold ${
                  insight.status === "RESOLVED" ? "text-emerald-600 dark:text-emerald-400" :
                  insight.status === "ESCALATED" ? "text-amber-600 dark:text-amber-400" :
                  "text-rose-600 dark:text-rose-400"
                }`}>
                  {insight.status}
                </span>
              </div>
            </div>

            <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed">{insight.reason}</p>

            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <span className="text-[10px] text-slate-400">{insight.provider}</span>
                <span className="text-[10px] font-bold text-slate-700 dark:text-slate-200">₹{insight.amount.toLocaleString()}</span>
                <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-bold">{insight.confidenceScore}% confidence</span>
              </div>
              {insight.status === "OPEN" && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    resolveInsight(insight.id);
                  }}
                  className="flex items-center space-x-1 px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-[10px] font-bold transition-colors"
                >
                  <Zap className="h-3 w-3" />
                  <span>Auto-Resolve</span>
                </button>
              )}
            </div>
          </div>
        ))}

        {aiInsights.length === 0 && (
          <div className="text-center py-8 text-slate-400 dark:text-slate-500 text-xs">
            <Sparkles className="h-8 w-8 mx-auto mb-2 opacity-30" />
            No AI insights yet. Insights appear when anomalies are detected.
          </div>
        )}
      </div>
    </div>
  );
};
