"use client";

import React, { useState, useEffect } from "react";
import { useApp } from "@/lib/AppContext";
import { Search, X, ArrowRight, ShieldAlert, CheckCircle2, Clock, DollarSign } from "lucide-react";
import { PaymentTransaction } from "@/lib/types";

export const SearchModal: React.FC = () => {
  const { searchOpen, setSearchOpen, transactions, orders, setSelectedTxnDetail } = useApp();
  const [searchTerm, setSearchTerm] = useState("");

  // Keyboard shortcut Ctrl+K / Cmd+K
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen(true);
      }
      if (e.key === "Escape" && searchOpen) {
        setSearchOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [searchOpen, setSearchOpen]);

  if (!searchOpen) return null;

  const filteredTxns = searchTerm.trim() === ""
    ? transactions.slice(0, 5)
    : transactions.filter(
        (t) =>
          t.utr.toLowerCase().includes(searchTerm.toLowerCase()) ||
          t.orderId.toLowerCase().includes(searchTerm.toLowerCase()) ||
          t.customerVpa.toLowerCase().includes(searchTerm.toLowerCase()) ||
          t.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
          t.provider.toLowerCase().includes(searchTerm.toLowerCase()) ||
          t.reconciliationStatus.toLowerCase().includes(searchTerm.toLowerCase())
      );

  const filteredOrders = searchTerm.trim() === ""
    ? []
    : orders.filter(
        (o) =>
          o.orderId.toLowerCase().includes(searchTerm.toLowerCase()) ||
          o.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
          o.customerEmail.toLowerCase().includes(searchTerm.toLowerCase()) ||
          (o.utr && o.utr.toLowerCase().includes(searchTerm.toLowerCase()))
      );

  const handleSelectTxn = (txn: PaymentTransaction) => {
    setSelectedTxnDetail(txn);
    setSearchOpen(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-16 sm:pt-24 px-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div
        className="fixed inset-0"
        onClick={() => setSearchOpen(false)}
      />
      <div className="relative w-full max-w-2xl bg-white dark:bg-[#0f172a] rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden z-10 flex flex-col max-h-[80vh]">
        {/* Header Search Input */}
        <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center space-x-3 bg-slate-50/50 dark:bg-slate-900/50">
          <Search className="h-5 w-5 text-emerald-500 shrink-0" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by UTR, Order ID, VPA, Provider, or Anomaly Status..."
            className="flex-1 bg-transparent border-none text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none font-medium"
            autoFocus
          />
          {searchTerm && (
            <button
              onClick={() => setSearchTerm("")}
              className="text-xs text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 px-2 py-1 rounded-md bg-slate-200/50 dark:bg-slate-800"
            >
              Clear
            </button>
          )}
          <button
            onClick={() => setSearchOpen(false)}
            className="p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Results List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4 font-sans text-xs">
          {/* Transactions Section */}
          <div>
            <h3 className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2 px-2">
              Transactions ({filteredTxns.length})
            </h3>
            {filteredTxns.length === 0 ? (
              <div className="p-4 text-center text-slate-400 italic">No matching transactions found.</div>
            ) : (
              <div className="space-y-1.5">
                {filteredTxns.map((t) => (
                  <div
                    key={t.id}
                    onClick={() => handleSelectTxn(t)}
                    className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/40 hover:bg-emerald-500/10 dark:hover:bg-emerald-500/10 border border-slate-200/60 dark:border-slate-800/80 hover:border-emerald-500/30 transition-all cursor-pointer flex items-center justify-between group"
                  >
                    <div className="space-y-1 min-w-0">
                      <div className="flex items-center space-x-2">
                        <span className="font-mono font-bold text-slate-900 dark:text-slate-100">{t.utr}</span>
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300">
                          {t.provider}
                        </span>
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
                          t.reconciliationStatus === "MATCHED"
                            ? "bg-emerald-500/10 text-emerald-500 border border-emerald-500/20"
                            : "bg-amber-500/10 text-amber-500 border border-amber-500/20"
                        }`}>
                          {t.reconciliationStatus.replace(/_/g, " ")}
                        </span>
                      </div>
                      <div className="text-slate-500 dark:text-slate-400 text-[11px] flex items-center space-x-3">
                        <span>Order: {t.orderId}</span>
                        <span>•</span>
                        <span>VPA: {t.customerVpa}</span>
                      </div>
                    </div>
                    <div className="flex items-center space-x-3">
                      <span className="font-extrabold text-sm text-slate-900 dark:text-slate-100">
                        ₹{t.amount.toLocaleString("en-IN")}
                      </span>
                      <ArrowRight className="h-4 w-4 text-slate-400 group-hover:text-emerald-500 group-hover:translate-x-0.5 transition-all" />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Orders Section if searching */}
          {filteredOrders.length > 0 && (
            <div>
              <h3 className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2 px-2">
                Merchant Orders ({filteredOrders.length})
              </h3>
              <div className="space-y-1.5">
                {filteredOrders.map((o) => (
                  <div
                    key={o.orderId}
                    className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/60 dark:border-slate-800/80 flex items-center justify-between"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center space-x-2">
                        <span className="font-mono font-bold text-slate-900 dark:text-slate-100">{o.orderId}</span>
                        <span className="text-slate-500 font-medium">{o.customerName}</span>
                      </div>
                      <div className="text-slate-400 text-[11px]">
                        {o.customerEmail} • {o.provider}
                      </div>
                    </div>
                    <div className="font-extrabold text-sm text-slate-900 dark:text-slate-100">
                      ₹{o.amount.toLocaleString("en-IN")}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-3 bg-slate-100 dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 text-[11px] text-slate-400 flex items-center justify-between px-4">
          <span>Press <kbd className="px-1.5 py-0.5 font-mono bg-white dark:bg-slate-800 rounded border border-slate-300 dark:border-slate-700 text-slate-500 dark:text-slate-300">ESC</kbd> to close</span>
          <span>Fast Search Engine • v4.2</span>
        </div>
      </div>
    </div>
  );
};
