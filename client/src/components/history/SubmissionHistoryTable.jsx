import React from "react";
import { Link } from "react-router-dom";
import { Zap, Brain, ShieldAlert, ChevronRight } from "lucide-react";

export function SubmissionHistoryTable({ submissions = [] }) {
  if (submissions.length === 0) {
    return (
      <div className="p-12 text-center glass-panel rounded-2xl">
        <p className="text-slate-400 font-medium">No past submissions found.</p>
        <Link
          to="/scan"
          className="mt-4 inline-block px-4 py-2 rounded-lg bg-brand-600 hover:bg-brand-500 text-white text-sm font-semibold transition shadow-glow"
        >
          Run Your First Scan
        </Link>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-slate-800 glass-panel">
      <table className="w-full text-left border-collapse text-sm">
        <thead>
          <tr className="border-b border-slate-800 bg-slate-900/60 text-slate-400 font-mono text-xs uppercase">
            <th className="py-3 px-4">Timestamp</th>
            <th className="py-3 px-4">Context</th>
            <th className="py-3 px-4">Trust Score</th>
            <th className="py-3 px-4">AI Tier</th>
            <th className="py-3 px-4">Cache Status</th>
            <th className="py-3 px-4">Threat Flags</th>
            <th className="py-3 px-4 text-right">Report</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-800/60">
          {submissions.map((sub) => {
            const formattedDate = new Date(sub.created_at).toLocaleString();

            let scoreColor = "text-emerald-400";
            if (sub.trust_score < 40) scoreColor = "text-rose-400 font-bold";
            else if (sub.trust_score < 75) scoreColor = "text-amber-400";

            return (
              <tr key={sub.id} className="hover:bg-slate-800/40 transition">
                <td className="py-3.5 px-4 font-mono text-xs text-slate-300">
                  {formattedDate}
                </td>

                <td className="py-3.5 px-4 font-mono text-xs text-slate-400 capitalize">
                  {sub.context_tag}
                </td>

                <td className="py-3.5 px-4 font-mono text-sm">
                  <span className={scoreColor}>{sub.trust_score} / 100</span>
                </td>

                <td className="py-3.5 px-4 font-mono text-xs">
                  {sub.tier2_invoked ? (
                    <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded bg-purple-950/60 text-purple-300 border border-purple-800/60">
                      <Brain className="w-3 h-3 text-purple-400" />
                      <span>Gemini Escalated</span>
                    </span>
                  ) : (
                    <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded bg-cyan-950/60 text-cyan-300 border border-cyan-800/60">
                      <Zap className="w-3 h-3 text-cyan-400" />
                      <span>Tier 1 Regex Only</span>
                    </span>
                  )}
                </td>

                <td className="py-3.5 px-4 font-mono text-xs">
                  {sub.cache_hit ? (
                    <span className="text-cyan-400 font-semibold">⚡ Cached</span>
                  ) : (
                    <span className="text-slate-500">Fresh Scan</span>
                  )}
                </td>

                <td className="py-3.5 px-4">
                  {sub.prompt_injection_detected ? (
                    <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded bg-rose-950/80 text-rose-300 border border-rose-800 font-mono text-xs">
                      <ShieldAlert className="w-3.5 h-3.5 text-rose-400" />
                      <span>Injection Flagged</span>
                    </span>
                  ) : (
                    <span className="text-slate-500 text-xs">Clean</span>
                  )}
                </td>

                <td className="py-3.5 px-4 text-right">
                  <Link
                    to={`/reports/${sub.id}`}
                    className="inline-flex items-center space-x-1 text-xs font-semibold text-brand-cyan hover:text-white transition"
                  >
                    <span>View Report</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </Link>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
