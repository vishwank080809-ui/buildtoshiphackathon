import React from "react";
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, Cell } from "recharts";
import { Card } from "../common/Card";

const CATEGORY_COLORS = {
  email: "#06B6D4",
  phone_number: "#3B82F6",
  credit_card: "#EF4444",
  api_key: "#F59E0B",
  ip_address: "#10B981",
  ssn_or_gov_id: "#DC2626",
  physical_address: "#8B5CF6",
  personal_name_context: "#EC4899",
  financial_context: "#F97316",
  prompt_injection: "#F43F5E",
  other_sensitive: "#64748B"
};

export function CategoryBreakdownChart({ data = [] }) {
  return (
    <Card hover={false} className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider font-mono">
          Detections by Category
        </h3>
        <span className="text-xs text-slate-500 font-mono">Structural vs AI Contextual</span>
      </div>

      <div className="h-72 w-full">
        {data.length === 0 ? (
          <div className="h-full flex items-center justify-center text-slate-500 text-sm">
            No category breakdown available yet.
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} margin={{ top: 10, right: 30, left: 0, bottom: 40 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" />
              <XAxis
                dataKey="category"
                stroke="#64748B"
                fontSize={10}
                interval={0}
                angle={-25}
                textAnchor="end"
              />
              <YAxis stroke="#64748B" fontSize={11} allowDecimals={false} />
              <Tooltip
                contentStyle={{ backgroundColor: "#0F172A", borderColor: "#334155", borderRadius: "8px" }}
                itemStyle={{ fontSize: "12px", color: "#F8FAFC" }}
              />
              <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                {data.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={CATEGORY_COLORS[entry.category] || "#6366F1"} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>
    </Card>
  );
}
