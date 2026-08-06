import React from "react";
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, Cell } from "recharts";
import { Card } from "../common/Card";

export function TrustScoreHistogram({ submissions = [] }) {
  // Compute histogram buckets: 0-39 (Red), 40-74 (Amber), 75-100 (Green)
  const buckets = [
    { range: "0–39 (High Risk)", count: 0, color: "#F43F5E" },
    { range: "40–74 (Warning)", count: 0, color: "#F59E0B" },
    { range: "75–100 (Clean)", count: 0, color: "#10B981" }
  ];

  for (const s of submissions) {
    if (s.trust_score < 40) buckets[0].count += 1;
    else if (s.trust_score < 75) buckets[1].count += 1;
    else buckets[2].count += 1;
  }

  return (
    <Card hover={false} className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider font-mono">
          Trust Score Distribution
        </h3>
        <span className="text-xs text-slate-500 font-mono">Payload Risk Profiling</span>
      </div>

      <div className="h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={buckets} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" />
            <XAxis dataKey="range" stroke="#64748B" fontSize={11} />
            <YAxis stroke="#64748B" fontSize={11} allowDecimals={false} />
            <Tooltip
              contentStyle={{ backgroundColor: "#0F172A", borderColor: "#334155", borderRadius: "8px" }}
              itemStyle={{ fontSize: "12px", color: "#F8FAFC" }}
            />
            <Bar dataKey="count" radius={[6, 6, 0, 0]}>
              {buckets.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
}
