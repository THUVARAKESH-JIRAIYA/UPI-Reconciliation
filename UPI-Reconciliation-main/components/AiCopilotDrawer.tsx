"use client";

import React, { useState, useEffect } from "react";
import { useApp } from "@/lib/AppContext";
import { Sparkles, X, Send, Bot, User, RefreshCw, Key, CheckCircle, AlertCircle } from "lucide-react";
import { fetchGeminiAiChat } from "@/lib/ai-gemini";

interface ChatMessage {
  id: string;
  sender: "user" | "ai";
  text: string;
  timestamp: string;
  isApiKeyMissing?: boolean;
}

export const AiCopilotDrawer: React.FC = () => {
  const {
    aiDrawerOpen,
    setAiDrawerOpen,
    selectedAiQuery,
    setSelectedAiQuery,
    aiInsights,
    transactions,
    stats,
  } = useApp();

  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "init-1",
      sender: "ai",
      text: "Hello! I am your Gemini AI Payment & UPI Reconciliation Copilot. I analyze settlement gaps, missing webhooks, duplicate debits, and execute zero-touch resolutions in real time. How can I assist you today?",
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    },
  ]);

  const [inputQuery, setInputQuery] = useState("");
  const [isThinking, setIsThinking] = useState(false);
  const [userApiKey, setUserApiKey] = useState<string>("");
  const [showKeyInput, setShowKeyInput] = useState(false);

  useEffect(() => {
    // Load saved API key from localStorage if any
    const savedKey = localStorage.getItem("GEMINI_API_KEY_OVERRIDE");
    if (savedKey) setUserApiKey(savedKey);
  }, []);

  const handleSaveApiKey = (key: string) => {
    setUserApiKey(key);
    if (key.trim()) {
      localStorage.setItem("GEMINI_API_KEY_OVERRIDE", key.trim());
    } else {
      localStorage.removeItem("GEMINI_API_KEY_OVERRIDE");
    }
    setShowKeyInput(false);
  };

  useEffect(() => {
    if (selectedAiQuery && aiDrawerOpen) {
      handleSendQuery(selectedAiQuery);
      setSelectedAiQuery(null);
    }
  }, [selectedAiQuery, aiDrawerOpen]);

  if (!aiDrawerOpen) return null;

  const handleSendQuery = async (textToSend?: string) => {
    const query = textToSend || inputQuery;
    if (!query.trim()) return;

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      sender: "user",
      text: query,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };

    setMessages((prev) => [...prev, userMsg]);
    if (!textToSend) setInputQuery("");
    setIsThinking(true);

    const contextData = {
      ...stats,
      recentTxns: transactions.slice(0, 10),
      openInsights: aiInsights.filter((i) => i.status === "OPEN"),
    };

    const response = await fetchGeminiAiChat(query, messages, contextData, userApiKey);

    const aiMsg: ChatMessage = {
      id: (Date.now() + 1).toString(),
      sender: "ai",
      text: response.reply,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      isApiKeyMissing: response.isApiKeyMissing,
    };

    setMessages((prev) => [...prev, aiMsg]);
    setIsThinking(false);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-slate-900/50 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="fixed inset-0" onClick={() => setAiDrawerOpen(false)} />

      <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-lg bg-white dark:bg-[#0b0f19] shadow-2xl border-l border-slate-200 dark:border-slate-800 flex flex-col z-10">
          {/* Header */}
          <div className="p-4 sm:p-5 border-b border-slate-200 dark:border-slate-800 bg-gradient-to-r from-emerald-950/40 via-slate-900 to-teal-950/40 text-white flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="p-2 rounded-2xl bg-gradient-to-tr from-emerald-500 to-teal-500 text-white shadow-lg shadow-emerald-500/30">
                <Sparkles className="h-5 w-5 animate-pulse" />
              </div>
              <div>
                <h2 className="text-base font-black text-white flex items-center space-x-2">
                  <span>Gemini AI Copilot</span>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                    Online
                  </span>
                </h2>
                <p className="text-xs text-slate-400">Autonomous Anomaly & Reconciliation Assistant</p>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <button
                onClick={() => setShowKeyInput(!showKeyInput)}
                title="Configure Gemini API Key"
                className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors flex items-center space-x-1"
              >
                <Key className="h-4 w-4" />
              </button>
              <button
                onClick={() => setAiDrawerOpen(false)}
                className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
          </div>

          {/* Quick API Key Config Banner if toggled or missing */}
          {showKeyInput && (
            <div className="p-4 bg-slate-900 border-b border-slate-800 space-y-2 text-xs text-slate-200">
              <div className="flex items-center justify-between font-bold">
                <span className="flex items-center space-x-1 text-emerald-400">
                  <Key className="h-4 w-4" />
                  <span>Gemini API Key Setup</span>
                </span>
                <span className="text-[10px] text-slate-400">Stored in .env or session</span>
              </div>
              <p className="text-[11px] text-slate-400">
                Paste your Google Gemini API Key here (or update <code className="bg-slate-800 px-1 py-0.5 rounded text-emerald-300">.env</code> with <code className="bg-slate-800 px-1 py-0.5 rounded text-emerald-300">GEMINI_API_KEY</code>):
              </p>
              <div className="flex items-center space-x-2">
                <input
                  type="password"
                  value={userApiKey}
                  onChange={(e) => setUserApiKey(e.target.value)}
                  placeholder="AIzaSy..."
                  className="flex-1 px-3 py-1.5 rounded-xl bg-slate-800 border border-slate-700 text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
                <button
                  onClick={() => handleSaveApiKey(userApiKey)}
                  className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-colors"
                >
                  Save Key
                </button>
              </div>
            </div>
          )}

          {/* Quick AI Insights Stream */}
          <div className="p-3 bg-slate-50 dark:bg-slate-900/60 border-b border-slate-200 dark:border-slate-800 text-xs">
            <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2">
              Recent Anomaly Stream ({aiInsights.filter((i) => i.status === "OPEN").length} Open)
            </div>
            <div className="flex space-x-2 overflow-x-auto pb-1 scrollbar-none">
              {aiInsights.slice(0, 4).map((insight) => (
                <div
                  key={insight.id}
                  onClick={() => handleSendQuery(`Explain root cause for insight ${insight.id} on transaction ${insight.txnId} (${insight.category})`)}
                  className="shrink-0 max-w-[220px] p-2.5 rounded-2xl bg-white dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700/60 cursor-pointer hover:border-emerald-500/50 transition-all space-y-1"
                >
                  <div className="flex items-center justify-between text-[10px] font-bold text-emerald-500">
                    <span>{insight.category}</span>
                    <span>{insight.confidenceScore}% Conf</span>
                  </div>
                  <p className="text-[11px] text-slate-700 dark:text-slate-200 truncate font-medium">{insight.reason}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Messages Container */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 text-xs font-sans">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex space-x-3 ${msg.sender === "user" ? "flex-row-reverse space-x-reverse" : ""}`}
              >
                <div
                  className={`h-8 w-8 rounded-full flex items-center justify-center shrink-0 ${
                    msg.sender === "ai"
                      ? "bg-gradient-to-tr from-emerald-500 to-teal-500 text-white"
                      : "bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200"
                  }`}
                >
                  {msg.sender === "ai" ? <Bot className="h-4 w-4" /> : <User className="h-4 w-4" />}
                </div>
                <div
                  className={`max-w-[85%] p-3.5 rounded-2xl text-xs font-medium leading-relaxed shadow-sm space-y-2 ${
                    msg.sender === "ai"
                      ? "bg-slate-100 dark:bg-slate-800/90 text-slate-800 dark:text-slate-100 border border-slate-200/80 dark:border-slate-700/50"
                      : "bg-emerald-600 text-white"
                  }`}
                >
                  <div className="whitespace-pre-wrap">{msg.text}</div>
                  
                  {msg.isApiKeyMissing && (
                    <div className="pt-2 border-t border-slate-300 dark:border-slate-700 flex items-center justify-between">
                      <span className="text-[10px] text-amber-500 font-bold flex items-center space-x-1">
                        <AlertCircle className="h-3.5 w-3.5" />
                        <span>Gemini Key Needed for Live API</span>
                      </span>
                      <button
                        onClick={() => setShowKeyInput(true)}
                        className="px-2 py-1 rounded bg-amber-500/20 hover:bg-amber-500/30 text-amber-600 dark:text-amber-300 text-[10px] font-bold transition-colors"
                      >
                        Enter Key Now
                      </button>
                    </div>
                  )}

                  <div
                    className={`text-[10px] text-right ${
                      msg.sender === "ai" ? "text-slate-400" : "text-emerald-200"
                    }`}
                  >
                    {msg.timestamp}
                  </div>
                </div>
              </div>
            ))}

            {isThinking && (
              <div className="flex items-center space-x-2 text-slate-400 text-xs italic pl-11">
                <RefreshCw className="h-3.5 w-3.5 animate-spin text-emerald-500" />
                <span>Gemini AI is analyzing payment stream & generating insights...</span>
              </div>
            )}
          </div>

          {/* Quick Prompts */}
          <div className="px-4 py-2 bg-slate-50 dark:bg-slate-900/40 border-t border-slate-200 dark:border-slate-800/60 flex space-x-2 overflow-x-auto text-[11px]">
            <button
              onClick={() => handleSendQuery("Summarize all pending settlement delays today")}
              className="shrink-0 px-2.5 py-1 rounded-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-emerald-500"
            >
              📊 Summarize settlement delays
            </button>
            <button
              onClick={() => handleSendQuery("How are duplicate payment debits auto-refunded?")}
              className="shrink-0 px-2.5 py-1 rounded-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-emerald-500"
            >
              🔄 Duplicate debits workflow
            </button>
            <button
              onClick={() => handleSendQuery("Explain NPCI missing webhook SLA policies")}
              className="shrink-0 px-2.5 py-1 rounded-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-emerald-500"
            >
              ⚡ NPCI Webhook SLAs
            </button>
          </div>

          {/* Input Area */}
          <div className="p-4 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0b0f19]">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSendQuery();
              }}
              className="flex items-center space-x-2"
            >
              <input
                type="text"
                value={inputQuery}
                onChange={(e) => setInputQuery(e.target.value)}
                placeholder="Ask Gemini AI about transactions, orders, webhooks..."
                className="flex-1 px-4 py-2.5 rounded-2xl bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700/60 text-xs text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
              <button
                type="submit"
                disabled={!inputQuery.trim() || isThinking}
                className="p-2.5 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white disabled:opacity-50 transition-all shadow-md shadow-emerald-500/20"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};
