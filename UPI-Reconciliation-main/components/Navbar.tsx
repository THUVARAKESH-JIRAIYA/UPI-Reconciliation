"use client";

import React, { useState } from "react";
import { useApp } from "@/lib/AppContext";
import {
  Search,
  Bell,
  Sun,
  Moon,
  Play,
  Pause,
  Sparkles,
  Menu,
  ChevronDown,
  LogOut,
} from "lucide-react";

export const Navbar: React.FC<{ onOpenMobileMenu?: () => void }> = ({ onOpenMobileMenu }) => {
  const {
    theme,
    toggleTheme,
    setSearchOpen,
    setAiDrawerOpen,
    setActiveTab,
    selectedProvider,
    setSelectedProvider,
    isSimulating,
    setIsSimulating,
    alerts,
    user,
    logout,
    dbConnected,
  } = useApp();

  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);

  const unreadAlertsCount = alerts.filter((a) => !a.isRead).length;
  const providers = ["All Providers", "PhonePe", "Google Pay", "Paytm", "Razorpay", "Stripe"];

  return (
    <header className="sticky top-0 z-30 w-full backdrop-blur-md bg-white/90 dark:bg-[#0b0f19]/90 border-b border-slate-200/80 dark:border-slate-800/80 transition-colors duration-200">
      <div className="flex items-center justify-between h-16 px-4 sm:px-6 lg:px-8">
        {/* Left */}
        <div className="flex items-center space-x-3">
          <button
            onClick={onOpenMobileMenu}
            className="lg:hidden p-2 rounded-xl text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800/60 transition-all"
            aria-label="Open Mobile Menu"
          >
            <Menu className="h-5 w-5" />
          </button>

          <button
            onClick={() => setSearchOpen(true)}
            className="flex items-center space-x-3 px-3.5 py-1.5 rounded-2xl bg-slate-100 dark:bg-slate-800/60 text-slate-500 dark:text-slate-400 hover:bg-slate-200/70 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700/50 transition-all text-xs font-medium w-48 sm:w-64"
          >
            <Search className="h-3.5 w-3.5 text-slate-400" />
            <span className="flex-1 text-left truncate">Search UTR, Order ID, VPA...</span>
            <kbd className="hidden sm:inline-block px-1.5 py-0.5 text-[10px] font-mono bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-md text-slate-400">
              Ctrl+K
            </kbd>
          </button>
        </div>

        {/* Center */}
        <div className="hidden md:flex items-center space-x-3">
          <div className="flex items-center space-x-2 px-3 py-1 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-xs">
            <span className="relative flex h-2 w-2">
              {isSimulating && (
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              )}
              <span className={`relative inline-flex rounded-full h-2 w-2 ${isSimulating ? "bg-emerald-500" : "bg-amber-500"}`}></span>
            </span>
            <span className="font-semibold text-emerald-600 dark:text-emerald-400">
              {isSimulating ? "Webhook Live Ingest" : "Simulator Paused"}
            </span>
            <button
              onClick={() => setIsSimulating(!isSimulating)}
              className="ml-1 p-1 rounded-lg hover:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 transition-colors"
            >
              {isSimulating ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            </button>
          </div>

          {/* Neon Database Connection Status Badge */}
          <div className={`flex items-center space-x-2 px-3 py-1 rounded-2xl text-[10px] sm:text-xs border transition-all duration-300 ${
            dbConnected 
              ? "bg-cyan-500/10 border-cyan-500/20 text-cyan-600 dark:text-cyan-400 shadow-sm shadow-cyan-500/5 animate-pulse" 
              : "bg-amber-500/10 border-amber-500/20 text-amber-600 dark:text-amber-400"
          }`}>
            <span className="relative flex h-2 w-2">
              {dbConnected && (
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75"></span>
              )}
              <span className={`relative inline-flex rounded-full h-2 w-2 ${dbConnected ? "bg-cyan-500" : "bg-amber-500"}`}></span>
            </span>
            <span className="font-semibold select-none">
              {dbConnected ? "Neon DB Connected" : "Local Fallback"}
            </span>
          </div>

          <div className="relative">
            <select
              value={selectedProvider}
              onChange={(e) => setSelectedProvider(e.target.value)}
              className="appearance-none bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 text-xs font-semibold rounded-2xl px-3.5 py-1.5 pr-8 focus:outline-none focus:ring-2 focus:ring-emerald-500 cursor-pointer"
            >
              {providers.map((p) => (
                <option key={p} value={p} className="bg-white dark:bg-slate-900">
                  {p}
                </option>
              ))}
            </select>
            <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400 pointer-events-none" />
          </div>
        </div>

        {/* Right */}
        <div className="flex items-center space-x-2 sm:space-x-3">
          <button
            onClick={() => setAiDrawerOpen(true)}
            className="flex items-center space-x-1.5 px-3 py-1.5 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white text-xs font-bold shadow-md shadow-emerald-500/20 transition-all"
          >
            <Sparkles className="h-3.5 w-3.5 animate-pulse" />
            <span className="hidden sm:inline">AI Copilot</span>
          </button>

          <div className="relative">
            <button
              onClick={() => setActiveTab("notifications")}
              className="p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors relative"
              aria-label="Notifications"
            >
              <Bell className="h-4 w-4" />
              {unreadAlertsCount > 0 && (
                <span className="absolute top-1 right-1 flex h-4 w-4 items-center justify-center rounded-full bg-rose-500 text-[9px] font-bold text-white shadow-sm">
                  {unreadAlertsCount}
                </span>
              )}
            </button>
          </div>

          <button
            onClick={toggleTheme}
            className="p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            aria-label="Toggle Theme"
          >
            {theme === "dark" ? (
              <Sun className="h-4 w-4 text-amber-400" />
            ) : (
              <Moon className="h-4 w-4 text-slate-600" />
            )}
          </button>

          <div className="relative">
            <button
              onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
              className="flex items-center space-x-2 pl-2 border-l border-slate-200 dark:border-slate-800 focus:outline-none rounded-xl py-1 px-1.5 hover:bg-slate-100 dark:hover:bg-slate-800/60 transition-colors"
            >
              <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-emerald-500 to-cyan-500 p-0.5 select-none">
                <div className="w-full h-full rounded-full bg-white dark:bg-slate-900 flex items-center justify-center text-slate-900 dark:text-white text-xs font-extrabold">
                  {user?.name ? user.name.charAt(0).toUpperCase() : "M"}
                </div>
              </div>
              <div className="hidden xl:block text-left text-xs">
                <p className="font-semibold text-slate-900 dark:text-white leading-tight max-w-[120px] truncate">
                  {user?.name || "PayGlobe Merchant"}
                </p>
                <p className="text-[10px] text-emerald-600 dark:text-emerald-400 font-mono">
                  {user?.companyName || "PayGlobe Merchant"}
                </p>
              </div>
              <ChevronDown className={`h-3 w-3 text-slate-400 transition-transform duration-200 ${profileDropdownOpen ? "rotate-180" : ""}`} />
            </button>

            {profileDropdownOpen && (
              <>
                <div className="fixed inset-0 z-10" onClick={() => setProfileDropdownOpen(false)} />
                <div className="absolute right-0 mt-2.5 w-56 rounded-2xl glass-card shadow-soft py-2.5 z-20 border border-slate-200 dark:border-slate-850 animate-in fade-in slide-in-from-top-2 duration-150">
                  <div className="px-4 py-2 border-b border-slate-100 dark:border-slate-800/60 pb-3">
                    <p className="text-xs font-bold text-slate-900 dark:text-white truncate">{user?.name || "PayGlobe Admin"}</p>
                    <p className="text-[10px] text-slate-500 dark:text-slate-400 truncate mt-0.5">{user?.email || "admin@reconpulse.com"}</p>
                    {user?.employeeId && (
                      <p className="text-[9px] text-slate-400 font-mono mt-1">Emp ID: {user.employeeId}</p>
                    )}
                  </div>
                  
                  <div className="p-1">
                    <button
                      onClick={() => {
                        setProfileDropdownOpen(false);
                        logout();
                      }}
                      className="w-full flex items-center space-x-2.5 px-3 py-2 text-xs font-bold text-rose-600 dark:text-rose-400 hover:bg-rose-500/10 rounded-xl transition-all text-left"
                    >
                      <LogOut className="h-4 w-4" />
                      <span>Sign Out</span>
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};
