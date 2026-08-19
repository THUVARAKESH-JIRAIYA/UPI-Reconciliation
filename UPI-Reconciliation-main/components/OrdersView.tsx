"use client";

import React from "react";
import { useApp } from "@/lib/AppContext";
import { ShoppingBag } from "lucide-react";

export const OrdersView: React.FC = () => {
  const { orders } = useApp();

  return (
    <div className="p-6 rounded-3xl bg-white dark:bg-[#0e1424] border border-slate-200/80 dark:border-slate-800 shadow-soft space-y-4">
      <div className="flex items-center space-x-3">
        <div className="p-2 rounded-xl bg-indigo-500/10 border border-indigo-500/20">
          <ShoppingBag className="h-5 w-5 text-indigo-500" />
        </div>
        <div>
          <h3 className="font-bold text-slate-900 dark:text-white text-sm">Merchant Orders</h3>
          <p className="text-[10px] text-slate-500 dark:text-slate-400">Live order management feed</p>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-400 font-bold uppercase text-[10px]">
              <th className="py-3 px-3">Order ID</th>
              <th className="py-3 px-3">Customer</th>
              <th className="py-3 px-3">Provider</th>
              <th className="py-3 px-3">Amount</th>
              <th className="py-3 px-3">Order Status</th>
              <th className="py-3 px-3">Payment</th>
              <th className="py-3 px-3">Reconciliation</th>
              <th className="py-3 px-3">Time</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 font-medium">
            {orders.map((order) => (
              <tr key={order.orderId} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors">
                <td className="py-3 px-3 font-mono text-emerald-600 dark:text-emerald-400">{order.orderId}</td>
                <td className="py-3 px-3">
                  <div>
                    <div className="font-semibold text-slate-800 dark:text-slate-200">{order.customerName}</div>
                    <div className="text-[10px] text-slate-400">{order.customerEmail}</div>
                  </div>
                </td>
                <td className="py-3 px-3 font-bold text-slate-700 dark:text-slate-300">{order.provider}</td>
                <td className="py-3 px-3 font-extrabold text-slate-900 dark:text-white">₹{order.amount.toLocaleString()}</td>
                <td className="py-3 px-3">
                  <span className={`px-2 py-0.5 rounded-full font-bold text-[10px] border ${
                    order.status === "COMPLETED" ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20" :
                    order.status === "FAILED" ? "bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20" :
                    order.status === "REFUNDED" ? "bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 border-cyan-500/20" :
                    "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20"
                  }`}>
                    {order.status}
                  </span>
                </td>
                <td className="py-3 px-3">
                  <span className={`px-2 py-0.5 rounded-full font-bold text-[10px] border ${
                    order.paymentStatus === "SUCCESS" ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20" :
                    order.paymentStatus === "FAILED" ? "bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20" :
                    "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20"
                  }`}>
                    {order.paymentStatus}
                  </span>
                </td>
                <td className="py-3 px-3">
                  <span className={`px-2 py-0.5 rounded-full font-bold text-[10px] border ${
                    order.reconciliationStatus === "MATCHED" ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20" :
                    "bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20"
                  }`}>
                    {order.reconciliationStatus.replace(/_/g, " ")}
                  </span>
                </td>
                <td className="py-3 px-3 font-mono text-slate-400 text-[10px]">{order.createdTime}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
