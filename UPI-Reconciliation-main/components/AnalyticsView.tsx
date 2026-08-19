"use client";

import React from "react";
import ReactECharts from "echarts-for-react";
import { useApp } from "@/lib/AppContext";
import { HOURLY_VOLUME_DATA, PROVIDER_COMPARISON_DATA, MISMATCH_CATEGORIES_DATA } from "@/lib/data";
import { BarChart3 } from "lucide-react";

export const AnalyticsView: React.FC = () => {
  const { theme } = useApp();
  const isDark = theme === "dark";

  const textColor = isDark ? "#94a3b8" : "#475569";
  const borderColor = isDark ? "#1e293b" : "#e2e8f0";

  const hourlyOptions = {
    tooltip: { trigger: "axis" },
    xAxis: { type: "category", data: HOURLY_VOLUME_DATA.map((d) => d.hour), axisLabel: { color: textColor } },
    yAxis: { type: "value", axisLabel: { color: textColor }, splitLine: { lineStyle: { color: borderColor } } },
    series: [{ name: "Volume", type: "line", smooth: true, data: HOURLY_VOLUME_DATA.map((d) => d.volume), itemStyle: { color: "#10b981" }, areaStyle: { color: "rgba(16, 185, 129, 0.15)" } }],
    grid: { left: "3%", right: "4%", bottom: "3%", containLabel: true },
    backgroundColor: "transparent",
  };

  const successFailureOptions = {
    tooltip: { trigger: "item" },
    legend: { bottom: "0%", textStyle: { color: textColor } },
    series: [{
      name: "Txn Status", type: "pie", radius: ["50%", "70%"], avoidLabelOverlap: false, label: { show: false },
      data: [
        { value: 98.4, name: "Success Rate (98.4%)", itemStyle: { color: "#10b981" } },
        { value: 0.8, name: "Failure Rate (0.8%)", itemStyle: { color: "#ef4444" } },
        { value: 0.8, name: "Pending SLA (0.8%)", itemStyle: { color: "#f59e0b" } },
      ],
    }],
    backgroundColor: "transparent",
  };

  const delayTrendOptions = {
    tooltip: { trigger: "axis" },
    xAxis: { type: "category", data: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"], axisLabel: { color: textColor } },
    yAxis: { type: "value", axisLabel: { color: textColor }, splitLine: { lineStyle: { color: borderColor } } },
    series: [{ name: "Delays (Count)", type: "bar", data: [42, 38, 55, 29, 64, 31, 22], itemStyle: { color: "#eab308", borderRadius: [6, 6, 0, 0] } }],
    grid: { left: "3%", right: "4%", bottom: "3%", containLabel: true },
    backgroundColor: "transparent",
  };

  const mismatchCategoryOptions = {
    tooltip: { trigger: "item" },
    series: [{
      name: "Mismatches", type: "pie", radius: "65%",
      data: MISMATCH_CATEGORIES_DATA.map((m) => ({ value: m.count, name: m.category, itemStyle: { color: m.color } })),
      emphasis: { itemStyle: { shadowBlur: 10, shadowOffsetX: 0, shadowColor: "rgba(0, 0, 0, 0.5)" } },
    }],
    backgroundColor: "transparent",
  };

  const providerComparisonOptions = {
    tooltip: { trigger: "axis" },
    xAxis: { type: "category", data: PROVIDER_COMPARISON_DATA.map((p) => p.provider), axisLabel: { color: textColor } },
    yAxis: { type: "value", min: 95, max: 100, axisLabel: { color: textColor }, splitLine: { lineStyle: { color: borderColor } } },
    series: [{ name: "Success Rate %", type: "bar", data: PROVIDER_COMPARISON_DATA.map((p) => p.successRate), itemStyle: { color: "#14b8a6", borderRadius: [8, 8, 0, 0] } }],
    grid: { left: "3%", right: "4%", bottom: "3%", containLabel: true },
    backgroundColor: "transparent",
  };

  const refundOptions = {
    tooltip: { trigger: "axis" },
    xAxis: { type: "category", data: ["Full Refund", "Partial Refund", "Auto Reversal", "Chargeback"], axisLabel: { color: textColor } },
    yAxis: { type: "value", axisLabel: { color: textColor }, splitLine: { lineStyle: { color: borderColor } } },
    series: [{ name: "Refunds Count", type: "bar", data: [142, 78, 289, 12], itemStyle: { color: "#06b6d4", borderRadius: [8, 8, 0, 0] } }],
    grid: { left: "3%", right: "4%", bottom: "3%", containLabel: true },
    backgroundColor: "transparent",
  };

  const autoResSuccessOptions = {
    tooltip: { trigger: "axis" },
    xAxis: { type: "category", data: ["Webhook Retry", "Auto Refund", "Nodal SLA Poll", "Price Sync"], axisLabel: { color: textColor } },
    yAxis: { type: "value", min: 90, max: 100, axisLabel: { color: textColor }, splitLine: { lineStyle: { color: borderColor } } },
    series: [{ name: "Resolution Success %", type: "line", smooth: true, data: [99.2, 98.8, 97.4, 99.8], itemStyle: { color: "#8b5cf6" }, areaStyle: { color: "rgba(139, 92, 246, 0.15)" } }],
    grid: { left: "3%", right: "4%", bottom: "3%", containLabel: true },
    backgroundColor: "transparent",
  };

  const cardClass = "p-6 rounded-3xl bg-white dark:bg-[#0e1424] border border-slate-200/80 dark:border-slate-800 shadow-soft space-y-2";
  const titleClass = "text-sm font-bold text-slate-900 dark:text-white";

  return (
    <div className="space-y-6">
      <div className={`${cardClass} flex items-center space-x-3`}>
        <div className="p-3 rounded-2xl bg-emerald-500/10 text-emerald-500 border border-emerald-500/20">
          <BarChart3 className="h-6 w-6" />
        </div>
        <div>
          <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">Enterprise Analytics & ECharts Insights</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Real-time visual telemetry across volumes, failure rates, provider comparisons, and auto-resolution performance.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <div className={cardClass}><h3 className={titleClass}>Hourly Transactions Volume</h3><ReactECharts option={hourlyOptions} style={{ height: "260px" }} /></div>
        <div className={cardClass}><h3 className={titleClass}>Overall Success vs Failure Rate</h3><ReactECharts option={successFailureOptions} style={{ height: "260px" }} /></div>
        <div className={cardClass}><h3 className={titleClass}>Settlement Delay Weekly Trend</h3><ReactECharts option={delayTrendOptions} style={{ height: "260px" }} /></div>
        <div className={cardClass}><h3 className={titleClass}>Mismatch Categorization Share</h3><ReactECharts option={mismatchCategoryOptions} style={{ height: "260px" }} /></div>
        <div className={cardClass}><h3 className={titleClass}>Payment Provider SLA Comparison</h3><ReactECharts option={providerComparisonOptions} style={{ height: "260px" }} /></div>
        <div className={cardClass}><h3 className={titleClass}>Refund & Reversal Breakdown</h3><ReactECharts option={refundOptions} style={{ height: "260px" }} /></div>
        <div className={`${cardClass} md:col-span-2 lg:col-span-3`}><h3 className={titleClass}>Auto Resolution Workflow Accuracy Rate</h3><ReactECharts option={autoResSuccessOptions} style={{ height: "260px" }} /></div>
      </div>
    </div>
  );
};
