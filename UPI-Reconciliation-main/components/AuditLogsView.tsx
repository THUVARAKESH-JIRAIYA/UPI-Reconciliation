"use client";

import React from "react";
import { useApp } from "@/lib/AppContext";
import { ShieldCheck } from "lucide-react";

export const AuditLogsView: React.FC = () => {
  const { auditLogs } = useApp();

  return (
    <div className="p-6 rounded-3xl bg-white dark:bg-[#0e1424] border border-slate-200/80 dark:border-slate-800 shadow-soft space-y-4">
      <div className="flex items-center space-x-3">
        <div className="p-2 rounded-xl bg-indigo-500/10 border border-indigo-500/20">
          <ShieldCheck className="h-5 w-5 text-indigo-500" />
        </div>
        <div>
          <h3 className="font-bold text-slate-900 dark:text-white text-sm">Audit Trail</h3>
          <p className="text-[10px] text-slate-500 dark:text-slate-400">Immutable system action logs</p>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-400 font-bold uppercase text-[10px]">
              <th className="py-3 px-3">Log ID</th>
              <th className="py-3 px-3">Action</th>
              <th className="py-3 px-3">Entity</th>
              <th className="py-3 px-3">Entity ID</th>
              <th className="py-3 px-3">Performed By</th>
              <th className="py-3 px-3">Details</th>
              <th className="py-3 px-3">Time</th>
              <th className="py-3 px-3">IP</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
            {auditLogs.map((log) => (
              <tr key={log.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors">
                <td className="py-3 px-3 font-mono text-indigo-600 dark:text-indigo-400 text-[10px]">{log.id}</td>
                <td className="py-3 px-3">
                  <span className="px-2 py-0.5 rounded-full bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20 text-[10px] font-bold">
                    {log.action}
                  </span>
                </td>
                <td className="py-3 px-3 text-slate-600 dark:text-slate-300 font-semibold">{log.entity}</td>
                <td className="py-3 px-3 font-mono text-slate-400 text-[10px]">{log.entityId}</td>
                <td className="py-3 px-3 text-slate-500 dark:text-slate-400">{log.performedBy}</td>
                <td className="py-3 px-3 text-slate-500 dark:text-slate-400 max-w-xs truncate">{log.details}</td>
                <td className="py-3 px-3 font-mono text-slate-400 text-[10px]">{log.timestamp}</td>
                <td className="py-3 px-3 font-mono text-slate-400 text-[10px]">{log.ipAddress}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
