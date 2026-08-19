"use client";

import React from "react";
import { useApp } from "@/lib/AppContext";
import { GitCompare, CheckCircle2, AlertTriangle, Clock } from "lucide-react";

const statusColors: Record<string, string> = {
  MATCHED: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20",
  AMOUNT_MISMATCH: "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20",
  DUPLICATE_PAYMENT: "bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/20",
  MISSING_WEBHOOK: "bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20",
  SETTLEMENT_DELAY: "bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20",
  TIMEOUT_REVERSAL: "bg-orange-500/10 text-orange-600 dark:text-orange-400 border-orange-500/20",
  PARTIAL_REFUND_MISMATCH: "bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 border-cyan-500/20",
};

export const ReconciliationView: React.FC = () => {
  const { transactions, setSelectedTxnDetail } = useApp();

  const mismatches = transactions.filter((t) => t.reconciliationStatus !== "MATCHED");
  const matched = transactions.filter((t) => t.reconciliationStatus === "MATCHED");

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-3 gap-4">
        <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-center">
          <CheckCircle2 className="h-6 w-6 text-emerald-500 mx-auto mb-1" />
          <div className="text-2xl font-black text-emerald-600 dark:text-emerald-400">{matched.length}</div>
          <p className="text-[10px] font-semibold text-slate-500 dark:text-slate-400">Matched</p>
        </div>
        <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-center">
          <AlertTriangle className="h-6 w-6 text-rose-500 mx-auto mb-1" />
          <div className="text-2xl font-black text-rose-600 dark:text-rose-400">{mismatches.length}</div>
          <p className="text-[10px] font-semibold text-slate-500 dark:text-slate-400">Mismatches</p>
        </div>
        <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-center">
          <Clock className="h-6 w-6 text-amber-500 mx-auto mb-1" />
          <div className="text-2xl font-black text-amber-600 dark:text-amber-400">
            {transactions.filter((t) => t.status === "PENDING").length}
          </div>
          <p className="text-[10px] font-semibold text-slate-500 dark:text-slate-400">Pending</p>
        </div>
      </div>

      {/* Mismatch Table */}
      <div className="p-6 rounded-3xl bg-white dark:bg-[#0e1424] border border-slate-200/80 dark:border-slate-800 shadow-soft space-y-4">
        <div className="flex items-center space-x-3">
          <div className="p-2 rounded-xl bg-rose-500/10 border border-rose-500/20">
            <GitCompare className="h-5 w-5 text-rose-500" />
          </div>
          <div>
            <h3 className="font-bold text-slate-900 dark:text-white text-sm">Reconciliation Mismatches</h3>
            <p className="text-[10px] text-slate-500 dark:text-slate-400">Decision Tree categorized anomalies</p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-400 font-bold uppercase text-[10px]">
                <th className="py-3 px-3">TXN ID</th>
                <th className="py-3 px-3">Provider</th>
                <th className="py-3 px-3">Amount</th>
                <th className="py-3 px-3">Status</th>
                <th className="py-3 px-3">Reconciliation</th>
                <th className="py-3 px-3">Time</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
              {transactions.slice(0, 12).map((txn) => (
                <tr 
                  key={txn.id} 
                  onClick={() => setSelectedTxnDetail(txn)}
                  className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors cursor-pointer"
                >
                  <td className="py-3 px-3 font-mono text-emerald-600 dark:text-emerald-400">{txn.id}</td>
                  <td className="py-3 px-3 font-bold text-slate-800 dark:text-slate-200">{txn.provider}</td>
                  <td className="py-3 px-3 font-extrabold text-slate-900 dark:text-white">₹{txn.amount.toLocaleString()}</td>
                  <td className="py-3 px-3">
                    <span className={`px-2 py-0.5 rounded-full font-bold text-[10px] border ${
                      txn.status === "SUCCESS" ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20" :
                      txn.status === "FAILED" ? "bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20" :
                      "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20"
                    }`}>
                      {txn.status}
                    </span>
                  </td>
                  <td className="py-3 px-3">
                    <span className={`px-2 py-0.5 rounded-full font-bold text-[10px] border ${statusColors[txn.reconciliationStatus] || statusColors.MATCHED}`}>
                      {txn.reconciliationStatus.replace(/_/g, " ")}
                    </span>
                  </td>
                  <td className="py-3 px-3 font-mono text-slate-400 text-[10px]">{txn.timestamp}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
