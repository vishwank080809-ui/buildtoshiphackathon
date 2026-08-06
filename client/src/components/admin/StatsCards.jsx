import React from "react";
import { Scan, Brain, Zap, Coins, ShieldAlert, Activity } from "lucide-react";
import { Card } from "../common/Card";

export function StatsCards({ stats = {} }) {
  const cards = [
    {
      title: "Total Submissions",
      value: stats.total_submissions ?? 0,
      icon: <Scan className="w-5 h-5 text-brand-500" />,
      color: "border-brand-500/30"
    },
    {
      title: "AI Invocations (Tier 2)",
      value: stats.total_ai_invocations ?? 0,
      icon: <Brain className="w-5 h-5 text-purple-400" />,
      color: "border-purple-500/30"
    },
    {
      title: "Cache Hits (Instant)",
      value: stats.total_cache_hits ?? 0,
      icon: <Zap className="w-5 h-5 text-cyan-400" />,
      color: "border-cyan-500/30"
    },
    {
      title: "Estimated Tokens Saved",
      value: (stats.estimated_tokens_saved ?? 0).toLocaleString(),
      icon: <Coins className="w-5 h-5 text-amber-400" />,
      color: "border-amber-500/30"
    },
    {
      title: "Prompt Injections Flagged",
      value: stats.total_prompt_injections ?? 0,
      icon: <ShieldAlert className="w-5 h-5 text-rose-400" />,
      color: "border-rose-500/30"
    },
    {
      title: "Avg System Trust Score",
      value: `${stats.average_trust_score ?? 100} / 100`,
      icon: <Activity className="w-5 h-5 text-emerald-400" />,
      color: "border-emerald-500/30"
    }
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
      {cards.map((card, idx) => (
        <Card key={idx} className={`border ${card.color}`}>
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
              {card.title}
            </span>
            <div className="p-2 rounded-lg bg-slate-900 border border-slate-800">
              {card.icon}
            </div>
          </div>
          <div className="mt-3">
            <span className="text-2xl font-extrabold text-white tracking-tight font-mono">
              {card.value}
            </span>
          </div>
        </Card>
      ))}
    </div>
  );
}
