"use client";

import React, { useState, useEffect } from "react";
import { useApp } from "@/lib/AppContext";
import { Settings, Sun, Moon, Key, Shield, Zap, Sparkles, CheckCircle2, AlertCircle } from "lucide-react";

export const SettingsView: React.FC = () => {
  const { theme, toggleTheme, isSimulating, setIsSimulating, simIntervalMs, setSimIntervalMs } = useApp();

  const [apiKey, setApiKey] = useState("");
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [testStatus, setTestStatus] = useState<"idle" | "testing" | "success" | "error">("idle");
  const [testMessage, setTestMessage] = useState("");

  useEffect(() => {
    const saved = localStorage.getItem("GEMINI_API_KEY_OVERRIDE");
    if (saved) setApiKey(saved);
  }, []);

  const handleSaveApiKey = () => {
    if (apiKey.trim()) {
      localStorage.setItem("GEMINI_API_KEY_OVERRIDE", apiKey.trim());
    } else {
      localStorage.removeItem("GEMINI_API_KEY_OVERRIDE");
    }
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 3000);
  };

  const handleTestConnection = async () => {
    setTestStatus("testing");
    setTestMessage("");
    try {
      const res = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          query: "Ping test Gemini connection",
          apiKey: apiKey.trim(),
        }),
      });
      const data = await res.json();
      if (data.isApiKeyMissing) {
        setTestStatus("error");
        setTestMessage("API Key is missing or invalid. Please check your key.");
      } else if (data.reply) {
        setTestStatus("success");
        setTestMessage("Connected successfully to Google Gemini AI API!");
      } else {
        setTestStatus("error");
        setTestMessage(data.error || "Failed to connect to Gemini API.");
      }
    } catch (err: any) {
      setTestStatus("error");
      setTestMessage(err?.message || "Network connection failed.");
    }
  };

  return (
    <div className="space-y-6">
      <div className="p-6 rounded-3xl bg-white dark:bg-[#0e1424] border border-slate-200/80 dark:border-slate-800 shadow-soft space-y-6">
        <div className="flex items-center space-x-3">
          <div className="p-3 rounded-2xl bg-slate-500/10 border border-slate-500/20">
            <Settings className="h-6 w-6 text-slate-500" />
          </div>
          <div>
            <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">Dashboard Settings</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Customize your ReconPulse experience & AI Integrations</p>
          </div>
        </div>

        {/* Gemini API Key Configuration Section */}
        <div className="p-5 rounded-2xl bg-gradient-to-r from-emerald-950/20 via-slate-900/40 to-teal-950/20 border border-emerald-500/20 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="p-2 rounded-xl bg-gradient-to-tr from-emerald-500 to-teal-500 text-white shadow-md shadow-emerald-500/30">
                <Sparkles className="h-5 w-5 animate-pulse" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center space-x-2">
                  <span>Google Gemini AI Integration</span>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                    Live Copilot
                  </span>
                </h3>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Configure your Gemini API Key to enable real-time payment anomaly intelligence
                </p>
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
              Gemini API Key (<code className="text-emerald-500 font-normal">GEMINI_API_KEY</code> in <code className="text-emerald-500 font-normal">.env</code> or below):
            </label>
            <div className="flex items-center space-x-2">
              <div className="relative flex-1">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <Key className="h-4 w-4" />
                </div>
                <input
                  type="password"
                  value={apiKey}
                  onChange={(e) => setApiKey(e.target.value)}
                  placeholder="Paste your AIzaSy... key here"
                  className="w-full pl-9 pr-4 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>
              <button
                onClick={handleSaveApiKey}
                className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-colors shadow-md shadow-emerald-600/20"
              >
                Save Key
              </button>
              <button
                onClick={handleTestConnection}
                disabled={testStatus === "testing"}
                className="px-4 py-2 rounded-xl bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600 text-slate-800 dark:text-slate-200 text-xs font-bold transition-colors"
              >
                {testStatus === "testing" ? "Testing..." : "Test Connection"}
              </button>
            </div>
          </div>

          {saveSuccess && (
            <div className="text-xs text-emerald-500 font-bold flex items-center space-x-1">
              <CheckCircle2 className="h-4 w-4" />
              <span>Gemini API Key saved successfully!</span>
            </div>
          )}

          {testStatus === "success" && (
            <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-medium flex items-center space-x-2">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" />
              <span>{testMessage}</span>
            </div>
          )}

          {testStatus === "error" && (
            <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs font-medium flex items-center space-x-2">
              <AlertCircle className="h-4 w-4 shrink-0 text-rose-500" />
              <span>{testMessage}</span>
            </div>
          )}
        </div>

        {/* Theme */}
        <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              {theme === "light" ? <Sun className="h-5 w-5 text-amber-500" /> : <Moon className="h-5 w-5 text-indigo-500" />}
              <div>
                <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200">Theme</h3>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">Currently: {theme === "light" ? "Light Mode" : "Dark Mode"}</p>
              </div>
            </div>
            <button
              onClick={toggleTheme}
              className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-colors"
            >
              Switch to {theme === "light" ? "Dark" : "Light"}
            </button>
          </div>
        </div>

        {/* Simulator */}
        <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 space-y-4">
          <div className="flex items-center space-x-3">
            <Zap className="h-5 w-5 text-emerald-500" />
            <div>
              <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200">Webhook Simulator</h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">Control live transaction data stream</p>
            </div>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              Status: {isSimulating ? "Running" : "Paused"}
            </span>
            <button
              onClick={() => setIsSimulating(!isSimulating)}
              className={`px-4 py-2 rounded-xl text-white text-xs font-bold transition-colors ${
                isSimulating ? "bg-amber-600 hover:bg-amber-500" : "bg-emerald-600 hover:bg-emerald-500"
              }`}
            >
              {isSimulating ? "Pause Simulation" : "Resume Simulation"}
            </button>
          </div>
          <div className="flex items-center space-x-3">
            <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">Interval:</span>
            <select
              value={simIntervalMs}
              onChange={(e) => setSimIntervalMs(Number(e.target.value))}
              className="bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-1.5 text-xs font-bold focus:outline-none focus:ring-2 focus:ring-emerald-500"
            >
              <option value={2000}>2 seconds</option>
              <option value={4000}>4 seconds</option>
              <option value={6000}>6 seconds</option>
              <option value={10000}>10 seconds</option>
            </select>
          </div>
        </div>

        {/* Security */}
        <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800">
          <div className="flex items-center space-x-3">
            <Shield className="h-5 w-5 text-blue-500" />
            <div>
              <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200">Security & Compliance</h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">PCI-DSS compliant. All transaction metadata encrypted in transit.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
