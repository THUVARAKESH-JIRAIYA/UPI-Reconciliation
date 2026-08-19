"use client";

import React from "react";
import { useApp } from "@/lib/AppContext";
import { Zap, CheckCircle2, Clock, XCircle } from "lucide-react";

export const AutoResolutionLog: React.FC = () => {
  const { autoResolutions } = useApp();

  return (
    <div className="p-6 rounded-3xl bg-white dark:bg-[#0e1424] border border-slate-200/80 dark:border-slate-800 shadow-soft space-y-4">
      <div className="flex items-center space-x-3">
        <div className="p-2 rounded-xl bg-teal-500/10 border border-teal-500/20">
          <Zap className="h-5 w-5 text-teal-500" />
        </div>
        <div>
          <h3 className="font-bold text-slate-900 dark:text-white text-sm">Auto Resolution Log</h3>
          <p className="text-[10px] text-slate-500 dark:text-slate-400">Zero-touch autonomous engine</p>
        </div>
      </div>

      <div className="space-y-2 max-h-80 overflow-y-auto custom-scrollbar">
        {autoResolutions.slice(0, 10).map((log) => (
          <div key={log.id} className="flex items-start space-x-3 p-3 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-100 dark:border-slate-800">
            <div className="shrink-0 mt-0.5">
              {log.result === "SUCCESS" ? (
                <CheckCircle2 className="h-4 w-4 text-emerald-500" />
              ) : log.result === "PENDING" ? (
                <Clock className="h-4 w-4 text-amber-500" />
              ) : (
                <XCircle className="h-4 w-4 text-rose-500" />
              )}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-[11px] font-semibold text-slate-800 dark:text-slate-200 truncate">{log.action}</p>
              <div className="flex items-center space-x-2 mt-0.5">
                <span className="text-[10px] text-slate-400 font-mono">{log.txnId}</span>
                <span className="text-[10px] text-slate-400">•</span>
                <span className="text-[10px] text-slate-400">{log.timeTakenMs}ms</span>
                <span className="text-[10px] text-slate-400">•</span>
                <span className="text-[10px] text-slate-400">{log.timestamp}</span>
              </div>
            </div>
          </div>
        ))}

        {autoResolutions.length === 0 && (
          <div className="text-center py-8 text-slate-400 dark:text-slate-500 text-xs">
            <Zap className="h-8 w-8 mx-auto mb-2 opacity-30" />
            No auto resolutions yet.
          </div>
        )}
      </div>
    </div>
  );
};
