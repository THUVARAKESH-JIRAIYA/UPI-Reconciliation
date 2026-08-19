"use client";

import React from "react";
import { useApp } from "@/lib/AppContext";
import { NavTab } from "@/lib/types";
import {
  LayoutDashboard,
  ShoppingBag,
  Receipt,
  Webhook,
  GitCompare,
  Sparkles,
  Zap,
  BarChart3,
  FileSpreadsheet,
  Bell,
  Settings,
  ShieldCheck,
  X,
  Activity,
  LogOut,
} from "lucide-react";

interface SidebarProps {
  isOpenMobile?: boolean;
  onCloseMobile?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ isOpenMobile, onCloseMobile }) => {
  const { activeTab, setActiveTab, stats, logout } = useApp();

  const navItems: {
    id: NavTab;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: number;
  }[] = [
    { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    { id: "orders", label: "Orders", icon: ShoppingBag },
    { id: "transactions", label: "Transactions", icon: Receipt },
    { id: "webhook-simulator", label: "Webhook Simulator", icon: Webhook },
    { id: "reconciliation", label: "Reconciliation Engine", icon: GitCompare, badge: stats.manualInterventionRequired },
    { id: "ai-insights", label: "AI Resolution Center", icon: Sparkles },
    { id: "auto-resolution", label: "Auto Resolution Log", icon: Zap, badge: stats.autoResolvedCases },
    { id: "analytics", label: "Analytics", icon: BarChart3 },
    { id: "reports", label: "Reports & Export", icon: FileSpreadsheet },
    { id: "notifications", label: "Notifications", icon: Bell, badge: stats.activeAlerts },
    { id: "settings", label: "Settings", icon: Settings },
    { id: "audit-logs", label: "Audit Trail", icon: ShieldCheck },
  ];

  const handleSelectTab = (tab: NavTab) => {
    setActiveTab(tab);
    if (onCloseMobile) onCloseMobile();
  };

  const content = (
    <div className="flex flex-col h-full bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 border-r border-slate-200 dark:border-slate-800 w-64 select-none">
      {/* Brand Header */}
      <div className="flex items-center justify-between h-16 px-6 border-b border-slate-200 dark:border-slate-800">
        <div className="flex items-center space-x-3 cursor-pointer" onClick={() => handleSelectTab("dashboard")}>
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-emerald-500 to-teal-400 p-0.5 shadow-lg shadow-emerald-500/20">
            <div className="w-full h-full bg-white dark:bg-slate-950 rounded-[10px] flex items-center justify-center">
              <Activity className="h-5 w-5 text-emerald-500" />
            </div>
          </div>
          <div>
            <h1 className="font-extrabold text-base tracking-tight text-slate-900 dark:text-white flex items-center gap-1.5">
              <span>Recon</span>
              <span className="text-emerald-500">Pulse</span>
            </h1>
            <p className="text-[10px] text-slate-500 dark:text-slate-400 font-medium">Enterprise UPI Recon</p>
          </div>
        </div>

        {onCloseMobile && (
          <button onClick={onCloseMobile} className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white">
            <X className="h-5 w-5" />
          </button>
        )}
      </div>

      {/* Navigation Links */}
      <div className="flex-1 overflow-y-auto py-4 px-3 space-y-1 custom-scrollbar">
        <div className="px-3 pb-2 text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
          Core Platform
        </div>

        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;

          return (
            <button
              key={item.id}
              onClick={() => handleSelectTab(item.id)}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all duration-150 group ${
                isActive
                  ? "bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-md shadow-emerald-600/20"
                  : "text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800/60"
              }`}
            >
              <div className="flex items-center space-x-3 min-w-0">
                <Icon className={`h-4 w-4 shrink-0 transition-transform group-hover:scale-110 ${
                  isActive ? "text-white" : "text-slate-400 group-hover:text-emerald-500"
                }`} />
                <span className="truncate">{item.label}</span>
              </div>

              {item.badge !== undefined && item.badge > 0 && (
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                  isActive
                    ? "bg-white/20 text-white"
                    : "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20"
                }`}>
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Sign Out Button */}
      <div className="px-3 py-1 border-t border-slate-100 dark:border-slate-800/60 m-1">
        <button
          onClick={logout}
          className="w-full flex items-center space-x-3 px-3.5 py-2.5 rounded-xl text-xs font-bold text-rose-600 dark:text-rose-450 hover:bg-rose-500/10 transition-all duration-150 group"
        >
          <LogOut className="h-4 w-4 shrink-0 transition-transform group-hover:scale-110" />
          <span>Sign Out</span>
        </button>
      </div>

      {/* Footer SLA Banner */}
      <div className="p-4 m-3 rounded-2xl bg-slate-100 dark:bg-slate-950/80 border border-slate-200 dark:border-slate-800 space-y-2">
        <div className="flex items-center justify-between text-[11px]">
          <span className="text-slate-500 dark:text-slate-400 font-medium">NPCI Switch Health</span>
          <span className="text-emerald-600 dark:text-emerald-400 font-bold">99.98%</span>
        </div>
        <div className="w-full h-1.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
          <div className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 w-[99.98%]" />
        </div>
        <p className="text-[10px] text-slate-400 dark:text-slate-500">Autonomous Auto-Heal Active</p>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex shrink-0 w-64 h-screen fixed top-0 left-0 z-30">
        {content}
      </aside>

      {/* Mobile Drawer */}
      {isOpenMobile && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm" onClick={onCloseMobile} />
          <div className="fixed inset-y-0 left-0 max-w-xs w-full shadow-2xl z-50">
            {content}
          </div>
        </div>
      )}
    </>
  );
};
