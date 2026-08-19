"use client";

import React, { useState } from "react";
import { useApp } from "@/lib/AppContext";
import { PaymentProvider, PaymentStatus } from "@/lib/types";
import { Webhook, Play, Pause, Zap, Radio, Send, CheckCircle2, XCircle, Clock, Copy, RotateCcw, Layers, Code } from "lucide-react";

export const WebhookSimulator: React.FC = () => {
  const { isSimulating, setIsSimulating, simIntervalMs, setSimIntervalMs, triggerManualWebhook, transactions } = useApp();
  const [selectedProvider, setSelectedProvider] = useState<PaymentProvider>("PhonePe");
  const [selectedStatus, setSelectedStatus] = useState<PaymentStatus>("SUCCESS");
  const [customAmount, setCustomAmount] = useState<number>(1499);
  const [lastPayloadJson, setLastPayloadJson] = useState<string | null>(null);

  const providers: PaymentProvider[] = ["PhonePe", "Google Pay", "Paytm", "Razorpay", "Stripe"];
  const eventTypes: { status: PaymentStatus; label: string; icon: React.ComponentType<{ className?: string }>; color: string }[] = [
    { status: "SUCCESS", label: "SUCCESS", icon: CheckCircle2, color: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-500 border-emerald-500/30" },
    { status: "FAILED", label: "FAILED", icon: XCircle, color: "bg-rose-500/10 text-rose-600 dark:text-rose-500 border-rose-500/30" },
    { status: "PENDING", label: "PENDING", icon: Clock, color: "bg-amber-500/10 text-amber-600 dark:text-amber-500 border-amber-500/30" },
    { status: "TIMEOUT", label: "TIMEOUT", icon: Layers, color: "bg-orange-500/10 text-orange-600 dark:text-orange-500 border-orange-500/30" },
    { status: "DUPLICATE", label: "DUPLICATE", icon: Copy, color: "bg-purple-500/10 text-purple-600 dark:text-purple-500 border-purple-500/30" },
    { status: "PARTIAL_REFUND", label: "PARTIAL REFUND", icon: RotateCcw, color: "bg-cyan-500/10 text-cyan-600 dark:text-cyan-500 border-cyan-500/30" },
  ];

  const handleFireWebhook = (provider: PaymentProvider, status: PaymentStatus) => {
    triggerManualWebhook(provider, status);
    const payload = {
      event_type: `payment.${status.toLowerCase()}`,
      provider,
      timestamp: new Date().toISOString(),
      data: {
        transaction_id: `TXN${Math.floor(10000 + Math.random() * 90000)}`,
        utr: `4289${Math.floor(10000000 + Math.random() * 90000000)}`,
        rrn: `RRN-${Math.floor(99000000 + Math.random() * 900000)}`,
        order_id: `ORD-${Math.floor(98000 + Math.random() * 90000)}`,
        amount: customAmount,
        currency: "INR",
        status,
        bank: "HDFC Bank",
      },
    };
    setLastPayloadJson(JSON.stringify(payload, null, 2));
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 rounded-3xl bg-white dark:bg-[#0e1424] border border-slate-200/80 dark:border-slate-800 shadow-soft">
        <div className="flex items-center space-x-3">
          <div className="p-3 rounded-2xl bg-emerald-500/10 border border-emerald-500/20"><Webhook className="h-6 w-6 text-emerald-500" /></div>
          <div>
            <h2 className="text-xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
              <span>Payment Provider Webhook Simulator</span>
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-xs font-bold border border-emerald-500/20">Active Stream</span>
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Simulate incoming webhooks into the Reconciliation Engine in real-time.</p>
          </div>
        </div>
        <div className="flex items-center space-x-3 bg-slate-100 dark:bg-slate-900 p-2 rounded-2xl border border-slate-200 dark:border-slate-800">
          <button
            onClick={() => setIsSimulating(!isSimulating)}
            className={`flex items-center space-x-2 px-4 py-2 rounded-xl text-xs font-bold transition-all shadow-md ${
              isSimulating ? "bg-emerald-600 hover:bg-emerald-500 text-white" : "bg-amber-600 hover:bg-amber-500 text-white"
            }`}
          >
            {isSimulating ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
            <span>{isSimulating ? "Pause Stream" : "Resume Stream"}</span>
          </button>
          <div className="flex items-center space-x-2 px-3 py-1.5 text-xs text-slate-600 dark:text-slate-300">
            <Radio className={`h-3.5 w-3.5 ${isSimulating ? "text-emerald-500 animate-pulse" : "text-slate-400"}`} />
            <span>Interval:</span>
            <select
              value={simIntervalMs}
              onChange={(e) => setSimIntervalMs(Number(e.target.value))}
              className="bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg px-2 py-1 text-xs font-bold focus:outline-none"
            >
              <option value={2000}>2s</option>
              <option value={4000}>4s</option>
              <option value={6000}>6s</option>
              <option value={10000}>10s</option>
            </select>
          </div>
        </div>
      </div>

      {/* Trigger Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 p-6 rounded-3xl bg-white dark:bg-[#0e1424] border border-slate-200/80 dark:border-slate-800 shadow-soft space-y-6">
          <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center space-x-2">
            <Zap className="h-4 w-4 text-emerald-500" />
            <span>Instant Webhook Event Trigger</span>
          </h3>
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">1. Select Payment Provider</label>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
              {providers.map((p) => (
                <button
                  key={p}
                  onClick={() => setSelectedProvider(p)}
                  className={`p-3 rounded-2xl text-xs font-bold border transition-all text-center ${
                    selectedProvider === p
                      ? "bg-emerald-600 text-white border-emerald-500 shadow-md"
                      : "bg-slate-50 dark:bg-slate-900/60 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800"
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">2. Fire Webhook Event</label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {eventTypes.map((evt) => {
                const Icon = evt.icon;
                return (
                  <button
                    key={evt.status}
                    onClick={() => handleFireWebhook(selectedProvider, evt.status)}
                    className={`flex items-center space-x-2.5 p-3.5 rounded-2xl border text-xs font-bold transition-all hover:scale-[1.02] ${evt.color}`}
                  >
                    <Icon className="h-4 w-4" />
                    <span>{evt.label}</span>
                    <Send className="h-3 w-3 ml-auto opacity-60" />
                  </button>
                );
              })}
            </div>
          </div>
          <div className="flex items-center space-x-4 pt-4 border-t border-slate-200 dark:border-slate-800">
            <span className="text-xs font-semibold text-slate-500">Payload Amount (₹):</span>
            <input
              type="number"
              value={customAmount}
              onChange={(e) => setCustomAmount(Number(e.target.value))}
              className="w-32 px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs font-mono text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>
        </div>

        <div className="p-6 rounded-3xl bg-white dark:bg-[#0e1424] border border-slate-200/80 dark:border-slate-800 shadow-soft space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center space-x-2">
              <Code className="h-4 w-4 text-emerald-500" />
              <span>Payload Inspector</span>
            </h3>
            <span className="text-[10px] font-mono text-slate-400">HTTP POST /api/webhooks</span>
          </div>
          <div className="p-4 rounded-2xl bg-slate-950 text-emerald-400 font-mono text-xs overflow-x-auto h-72 custom-scrollbar border border-slate-800">
            {lastPayloadJson ? (
              <pre>{lastPayloadJson}</pre>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-slate-500 text-center space-y-2">
                <Webhook className="h-8 w-8 text-slate-600 animate-pulse" />
                <p>Click any event button to inspect raw webhook JSON payload.</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Live Log Table */}
      <div className="p-6 rounded-3xl bg-white dark:bg-[#0e1424] border border-slate-200/80 dark:border-slate-800 shadow-soft space-y-4">
        <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center space-x-2">
          <Radio className="h-4 w-4 text-emerald-500 animate-pulse" />
          <span>Live Ingested Webhook Logs (Zero Page Refresh)</span>
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-400 font-bold uppercase text-[10px]">
                <th className="py-3 px-4">Timestamp</th>
                <th className="py-3 px-4">Provider</th>
                <th className="py-3 px-4">Transaction ID</th>
                <th className="py-3 px-4">UTR Number</th>
                <th className="py-3 px-4">Amount</th>
                <th className="py-3 px-4">Event Status</th>
                <th className="py-3 px-4">Reconciliation</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
              {transactions.slice(0, 8).map((txn) => (
                <tr key={txn.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors">
                  <td className="py-3 px-4 font-mono text-slate-500">{txn.timestamp}</td>
                  <td className="py-3 px-4 font-bold text-slate-800 dark:text-slate-200">{txn.provider}</td>
                  <td className="py-3 px-4 font-mono text-emerald-600 dark:text-emerald-400">{txn.id}</td>
                  <td className="py-3 px-4 font-mono text-slate-400">{txn.utr}</td>
                  <td className="py-3 px-4 font-extrabold text-slate-900 dark:text-white">₹{txn.amount.toLocaleString()}</td>
                  <td className="py-3 px-4">
                    <span className={`px-2 py-0.5 rounded-full font-bold text-[10px] border ${
                      txn.status === "SUCCESS" ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20" :
                      txn.status === "FAILED" ? "bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20" :
                      "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20"
                    }`}>{txn.status}</span>
                  </td>
                  <td className="py-3 px-4">
                    <span className={`px-2 py-0.5 rounded-full font-bold text-[10px] border ${
                      txn.reconciliationStatus === "MATCHED" ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20" : "bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20"
                    }`}>{txn.reconciliationStatus}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
