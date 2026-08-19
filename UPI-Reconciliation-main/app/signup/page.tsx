"use client";

import React, { useState, useEffect } from "react";
import { useApp } from "@/lib/AppContext";
import { useRouter } from "next/navigation";
import { Mail, Lock, Eye, EyeOff, Activity, ShieldCheck, Zap, Sparkles, User, Building2, UserPlus, AlertCircle } from "lucide-react";
import Link from "next/link";

export default function SignupPage() {
  const { signup, isAuthenticated } = useApp();
  const router = useRouter();

  // Form states
  const [name, setName] = useState("");
  const [emailOrEmpId, setEmailOrEmpId] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  
  // Field toggles
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  
  // Status states
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Redirect if already authenticated
  useEffect(() => {
    if (isAuthenticated) {
      router.push("/");
    }
  }, [isAuthenticated, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !emailOrEmpId || !companyName || !password || !confirmPassword) {
      setErrorMsg("Please fill in all the required fields.");
      return;
    }

    if (password !== confirmPassword) {
      setErrorMsg("Passwords do not match.");
      return;
    }

    if (password.length < 6) {
      setErrorMsg("Password must be at least 6 characters.");
      return;
    }

    setErrorMsg(null);
    setIsLoading(true);

    try {
      await signup(name, emailOrEmpId, companyName, password);
      // signup automatically sets user and isAuthenticated in AppContext,
      // which triggers redirect to "/" in useEffect.
      router.push("/");
    } catch (err: any) {
      setErrorMsg(err.message || "An error occurred during registration.");
      setIsLoading(false);
    }
  };

  // Real-time password matching check
  const passwordsMatch = password && confirmPassword ? password === confirmPassword : true;

  return (
    <div className="min-h-screen flex bg-slate-50 dark:bg-[#070a12] text-slate-900 dark:text-slate-100 transition-colors duration-200 font-sans">
      
      {/* Left Panel: High-Tech Branding Sidebar (Hidden on mobile) */}
      <div className="hidden lg:flex lg:w-1/2 relative bg-slate-950 overflow-hidden select-none border-r border-slate-800">
        
        {/* Background Image with Deep Gradients */}
        <div 
          className="absolute inset-0 bg-cover bg-center opacity-65"
          style={{ backgroundImage: `url('/auth_banner.jpg')` }}
        />
        <div className="absolute inset-0 bg-gradient-to-tr from-slate-950 via-slate-900/90 to-emerald-950/40" />

        {/* Floating tech elements */}
        <div className="absolute top-0 right-0 -mt-20 -mr-20 w-96 h-96 rounded-full bg-emerald-500/10 blur-3xl pointer-events-none" />
        <div className="absolute bottom-1/3 left-10 w-72 h-72 rounded-full bg-teal-500/10 blur-3xl pointer-events-none" />

        {/* Content Overlay */}
        <div className="relative z-10 w-full h-full flex flex-col justify-between p-12 xl:p-16">
          
          {/* Logo Header */}
          <div className="flex items-center space-x-3.5">
            <div className="w-11 h-11 rounded-xl bg-gradient-to-tr from-emerald-500 to-teal-400 p-0.5 shadow-lg shadow-emerald-500/30">
              <div className="w-full h-full bg-slate-950 rounded-[10px] flex items-center justify-center">
                <Activity className="h-6 w-6 text-emerald-400 animate-pulse" />
              </div>
            </div>
            <div>
              <h1 className="font-black text-xl tracking-tight text-white flex items-center gap-1.5 leading-none">
                <span>Recon</span>
                <span className="text-emerald-400">Pulse</span>
              </h1>
              <p className="text-[11px] text-slate-400 font-semibold tracking-wider uppercase mt-1">Enterprise UPI Recon</p>
            </div>
          </div>

          {/* Slogan and Key Features */}
          <div className="space-y-8 max-w-lg my-auto">
            <div className="space-y-4">
              <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-bold">
                <ShieldCheck className="h-4 w-4" />
                <span>Next-Gen Transaction Integrity</span>
              </div>
              <h2 className="text-3xl xl:text-4xl font-extrabold tracking-tight text-white leading-tight">
                Get started with automated reconciliation.
              </h2>
              <p className="text-sm text-slate-300 leading-relaxed font-medium">
                Monitor UPI transactions, classify discrepancies instantly via Decision Tree mapping, and auto-heal mismatches with Google Gemini AI integration.
              </p>
            </div>

            {/* Feature Checkpoints */}
            <div className="space-y-4 pt-4 border-t border-slate-800">
              <div className="flex items-start space-x-3">
                <div className="mt-0.5 p-1 rounded-lg bg-emerald-500/10 text-emerald-400">
                  <Activity className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-xs font-bold text-white">Real-Time Webhook Simulator</p>
                  <p className="text-[11px] text-slate-400 font-medium">Live transaction simulation across 5 leading payment providers.</p>
                </div>
              </div>
              <div className="flex items-start space-x-3">
                <div className="mt-0.5 p-1 rounded-lg bg-emerald-500/10 text-emerald-400">
                  <Sparkles className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-xs font-bold text-white">Gemini AI Explainer Panel</p>
                  <p className="text-[11px] text-slate-400 font-medium">Understand why anomalies occur with contextual intelligence.</p>
                </div>
              </div>
              <div className="flex items-start space-x-3">
                <div className="mt-0.5 p-1 rounded-lg bg-emerald-500/10 text-emerald-400">
                  <Zap className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-xs font-bold text-white">Zero-Touch Resolution Engine</p>
                  <p className="text-[11px] text-slate-400 font-medium">Self-healing actions auto-trigger within seconds of anomalies.</p>
                </div>
              </div>
            </div>
          </div>

          {/* Footer Metadata */}
          <div className="flex items-center justify-between text-xs text-slate-400 font-medium border-t border-slate-850 pt-6">
            <span>SLA Health Status: <span className="text-emerald-400 font-bold">99.98%</span></span>
            <span>Version 4.2.1</span>
          </div>

        </div>
      </div>

      {/* Right Panel: Signup Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-6 sm:p-12 xl:p-16 relative overflow-hidden bg-slate-50 dark:bg-[#070a12]">
        
        {/* Subtle grid pattern / blurred blobs behind card */}
        <div className="absolute inset-0 bg-[radial-gradient(#e2e8f0_1px,transparent_1px)] dark:bg-[radial-gradient(#1e293b_1px,transparent_1px)] [background-size:24px_24px] opacity-40 pointer-events-none" />
        <div className="absolute top-1/4 right-10 w-96 h-96 rounded-full bg-emerald-500/5 dark:bg-emerald-500/10 blur-3xl pointer-events-none" />
        <div className="absolute bottom-1/4 left-10 w-96 h-96 rounded-full bg-teal-500/5 dark:bg-teal-500/10 blur-3xl pointer-events-none" />

        {/* Glassmorphic Signup Card */}
        <div className="w-full max-w-md p-8 sm:p-10 rounded-3xl glass-card shadow-soft relative z-10 transition-all duration-300">
          
          {/* Header */}
          <div className="space-y-2.5 text-center mb-8">
            <div className="inline-flex lg:hidden items-center justify-center p-3 rounded-2xl bg-gradient-to-tr from-emerald-500 to-teal-400 text-white shadow-lg shadow-emerald-500/20 mb-3">
              <Activity className="h-6 w-6" />
            </div>
            <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-slate-900 dark:text-white">
              Create Merchant Account
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 font-medium">
              Start reconciling transactions in real-time
            </p>
          </div>

          {/* Feedback Messages */}
          {errorMsg && (
            <div className="mb-6 p-3.5 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-rose-600 dark:text-rose-400 text-xs font-bold flex items-center space-x-2.5 animate-in fade-in slide-in-from-top-2 duration-200">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            
            {/* Full Name */}
            <div className="space-y-1">
              <label htmlFor="name" className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                Full Name
              </label>
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400 group-focus-within:text-emerald-500 transition-colors">
                  <User className="h-4 w-4" />
                </div>
                <input
                  id="name"
                  type="text"
                  required
                  placeholder="e.g. John Doe"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 text-xs font-semibold shadow-inner-sm transition-all"
                />
              </div>
            </div>

            {/* Email / Employee ID */}
            <div className="space-y-1">
              <label htmlFor="emailOrEmpId" className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                Email / Employee ID
              </label>
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400 group-focus-within:text-emerald-500 transition-colors">
                  <Mail className="h-4 w-4" />
                </div>
                <input
                  id="emailOrEmpId"
                  type="text"
                  required
                  placeholder="e.g. john@company.com or EMP-1049"
                  value={emailOrEmpId}
                  onChange={(e) => setEmailOrEmpId(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 text-xs font-semibold shadow-inner-sm transition-all"
                />
              </div>
            </div>

            {/* Company Name */}
            <div className="space-y-1">
              <label htmlFor="companyName" className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                Company Name
              </label>
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400 group-focus-within:text-emerald-500 transition-colors">
                  <Building2 className="h-4 w-4" />
                </div>
                <input
                  id="companyName"
                  type="text"
                  required
                  placeholder="e.g. PayGlobe Inc"
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 text-xs font-semibold shadow-inner-sm transition-all"
                />
              </div>
            </div>

            {/* Password */}
            <div className="space-y-1">
              <label htmlFor="password" className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                Password
              </label>
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400 group-focus-within:text-emerald-500 transition-colors">
                  <Lock className="h-4 w-4" />
                </div>
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  required
                  placeholder="Min 6 characters"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-10 pr-10 py-2.5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 text-xs font-semibold shadow-inner-sm transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {/* Confirm Password */}
            <div className="space-y-1">
              <label htmlFor="confirmPassword" className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                Confirm Password
              </label>
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400 group-focus-within:text-emerald-500 transition-colors">
                  <Lock className="h-4 w-4" />
                </div>
                <input
                  id="confirmPassword"
                  type={showConfirmPassword ? "text" : "password"}
                  required
                  placeholder="Repeat your password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className={`w-full pl-10 pr-10 py-2.5 rounded-2xl border bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 text-xs font-semibold shadow-inner-sm transition-all ${
                    !passwordsMatch ? "border-rose-500 focus:border-rose-500 focus:ring-rose-500/20" : "border-slate-200 dark:border-slate-800"
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
                >
                  {showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {!passwordsMatch && (
                <p className="text-[10px] text-rose-500 font-bold animate-in fade-in duration-200 mt-1">Passwords do not match</p>
              )}
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isLoading || !passwordsMatch}
              className="w-full py-3 mt-2 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white text-xs font-black shadow-lg shadow-emerald-500/20 transition-all flex items-center justify-center space-x-2 disabled:opacity-70 group"
            >
              {isLoading ? (
                <div className="h-4 w-4 border-2 border-white border-t-transparent animate-spin rounded-full" />
              ) : (
                <>
                  <span>Create Account</span>
                  <UserPlus className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                </>
              )}
            </button>
          </form>

          {/* Redirect to Login */}
          <div className="text-center mt-6 pt-6 border-t border-slate-100 dark:border-slate-800/80">
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              Already have an account?{" "}
              <Link
                href="/login"
                className="font-bold text-emerald-600 dark:text-emerald-400 hover:text-emerald-500 hover:underline transition-colors"
              >
                Sign In
              </Link>
            </p>
          </div>

        </div>
      </div>

    </div>
  );
}
