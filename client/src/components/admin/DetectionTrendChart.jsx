import React from "react";
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid, Legend } from "recharts";
import { Card } from "../common/Card";

export function DetectionTrendChart({ data = [] }) {
  return (
    <Card hover={false} className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider font-mono">
          Detection Trends Over Time
        </h3>
        <span className="text-xs text-slate-500 font-mono">Daily Submissions & Invocations</span>
      </div>

      <div className="h-72 w-full">
        {data.length === 0 ? (
          <div className="h-full flex items-center justify-center text-slate-500 text-sm">
            No trend data available yet.
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" />
              <XAxis dataKey="date" stroke="#64748B" fontSize={11} />
              <YAxis stroke="#64748B" fontSize={11} allowDecimals={false} />
              <Tooltip
                contentStyle={{ backgroundColor: "#0F172A", borderColor: "#334155", borderRadius: "8px" }}
                itemStyle={{ fontSize: "12px" }}
              />
              <Legend wrapperStyle={{ fontSize: "12px" }} />
              <Line type="monotone" dataKey="submissions" name="Total Scans" stroke="#6366F1" strokeWidth={2} dot={{ r: 4 }} />
              <Line type="monotone" dataKey="aiInvocations" name="AI Invocations" stroke="#A855F7" strokeWidth={2} dot={{ r: 4 }} />
              <Line type="monotone" dataKey="cacheHits" name="Cache Hits" stroke="#06B6D4" strokeWidth={2} dot={{ r: 4 }} />
              <Line type="monotone" dataKey="injections" name="Injections" stroke="#F43F5E" strokeWidth={2} dot={{ r: 4 }} />
            </LineChart>
          </ResponsiveContainer>
        )}
      </div>
    </Card>
  );
}
