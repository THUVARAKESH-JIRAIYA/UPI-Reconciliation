"use client";

import React from "react";
import { useApp } from "@/lib/AppContext";
import { FileSpreadsheet, Download } from "lucide-react";

export const ReportsView: React.FC = () => {
  const { transactions, orders, aiInsights, exportCsv } = useApp();

  const reports = [
    { title: "Transaction Report", description: "Full export of all transactions with status, UTR, RRN and reconciliation result.", count: transactions.length, data: transactions, filename: "transactions_report" },
    { title: "Orders Report", description: "Merchant order ledger with payment status and reconciliation outcome.", count: orders.length, data: orders, filename: "orders_report" },
    { title: "AI Insights Report", description: "All AI-generated anomaly insights with confidence scores and recommended actions.", count: aiInsights.length, data: aiInsights, filename: "ai_insights_report" },
  ];

  return (
    <div className="space-y-6">
      <div className="p-6 rounded-3xl bg-white dark:bg-[#0e1424] border border-slate-200/80 dark:border-slate-800 shadow-soft">
        <div className="flex items-center space-x-3 mb-6">
          <div className="p-3 rounded-2xl bg-blue-500/10 border border-blue-500/20">
            <FileSpreadsheet className="h-6 w-6 text-blue-500" />
          </div>
          <div>
            <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">Reports & Export</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Download reconciliation reports as CSV</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {reports.map((report) => (
            <div key={report.filename} className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 space-y-3">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200">{report.title}</h3>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">{report.description}</p>
                </div>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">{report.count} records</span>
                <button
                  onClick={() => exportCsv(report.data, report.filename)}
                  className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-colors shadow-sm"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>Export CSV</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
