"use client";

import React from "react";
import { useApp } from "@/lib/AppContext";
import { Receipt, Eye } from "lucide-react";

export const TransactionsView: React.FC = () => {
  const { transactions, setSelectedTxnDetail } = useApp();

  return (
    <div className="p-6 rounded-3xl bg-white dark:bg-[#0e1424] border border-slate-200/80 dark:border-slate-800 shadow-soft space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="p-2 rounded-xl bg-blue-500/10 border border-blue-500/20">
            <Receipt className="h-5 w-5 text-blue-500" />
          </div>
          <div>
            <h3 className="font-bold text-slate-900 dark:text-white text-sm">Live Transaction Stream</h3>
            <p className="text-[10px] text-slate-500 dark:text-slate-400">Real-time incoming webhooks</p>
          </div>
        </div>
        <span className="flex h-2.5 w-2.5 relative">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
          <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
        </span>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-400 font-bold uppercase text-[10px]">
              <th className="py-3 px-3">TXN ID</th>
              <th className="py-3 px-3">UTR</th>
              <th className="py-3 px-3">Provider</th>
              <th className="py-3 px-3">Bank</th>
              <th className="py-3 px-3">Amount</th>
              <th className="py-3 px-3">Status</th>
              <th className="py-3 px-3">Settlement</th>
              <th className="py-3 px-3">Time</th>
              <th className="py-3 px-3"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 font-medium">
            {transactions.slice(0, 15).map((txn) => (
              <tr 
                key={txn.id} 
                onClick={() => setSelectedTxnDetail(txn)}
                className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors cursor-pointer"
              >
                <td className="py-3 px-3 font-mono text-emerald-600 dark:text-emerald-400">{txn.id}</td>
                <td className="py-3 px-3 font-mono text-slate-400 text-[10px]">{txn.utr}</td>
                <td className="py-3 px-3 font-bold text-slate-800 dark:text-slate-200">{txn.provider}</td>
                <td className="py-3 px-3 text-slate-500 dark:text-slate-400">{txn.bank}</td>
                <td className="py-3 px-3 font-extrabold text-slate-900 dark:text-white">₹{txn.amount.toLocaleString()}</td>
                <td className="py-3 px-3">
                  <span className={`px-2 py-0.5 rounded-full font-bold text-[10px] border ${
                    txn.status === "SUCCESS" ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20" :
                    txn.status === "FAILED" ? "bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20" :
                    txn.status === "DUPLICATE" ? "bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/20" :
                    "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20"
                  }`}>
                    {txn.status}
                  </span>
                </td>
                <td className="py-3 px-3">
                  <span className={`px-2 py-0.5 rounded-full font-bold text-[10px] border ${
                    txn.settlementStatus === "SETTLED" ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20" :
                    txn.settlementStatus === "PROCESSING" ? "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20" :
                    "bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20"
                  }`}>
                    {txn.settlementStatus}
                  </span>
                </td>
                <td className="py-3 px-3 font-mono text-slate-400 text-[10px]">{txn.timestamp}</td>
                <td className="py-3 px-3">
                  <button
                    onClick={() => setSelectedTxnDetail(txn)}
                    className="p-1.5 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-400 hover:text-slate-700 dark:hover:text-white transition-colors"
                  >
                    <Eye className="h-3.5 w-3.5" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
