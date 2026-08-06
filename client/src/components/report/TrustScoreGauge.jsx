import React from "react";

export function TrustScoreGauge({ score = 100 }) {
  const normalizedScore = Math.max(0, Math.min(100, score));

  // Determine color scheme
  let strokeColor = "#10B981"; // Green (≥75)
  let textColor = "text-emerald-400";
  let label = "SAFE / LOW RISK";
  let bgGlow = "shadow-emerald-500/20";

  if (normalizedScore < 40) {
    strokeColor = "#F43F5E"; // Red (<40)
    textColor = "text-rose-400";
    label = "CRITICAL / HIGH RISK";
    bgGlow = "shadow-rose-500/20";
  } else if (normalizedScore < 75) {
    strokeColor = "#F59E0B"; // Amber (40-74)
    textColor = "text-amber-400";
    label = "WARNING / MODERATE RISK";
    bgGlow = "shadow-amber-500/20";
  }

  const radius = 54;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (normalizedScore / 100) * circumference;

  return (
    <div className={`flex flex-col items-center justify-center p-6 rounded-2xl glass-panel ${bgGlow}`}>
      <div className="relative w-36 h-36 flex items-center justify-center">
        <svg className="w-full h-full transform -rotate-90" viewBox="0 0 120 120">
          {/* Background Track */}
          <circle
            cx="60"
            cy="60"
            r={radius}
            stroke="#1E293B"
            strokeWidth="10"
            fill="transparent"
          />
          {/* Animated Gauge Progress */}
          <circle
            cx="60"
            cy="60"
            r={radius}
            stroke={strokeColor}
            strokeWidth="10"
            fill="transparent"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            className="transition-all duration-1000 ease-out"
          />
        </svg>

        <div className="absolute flex flex-col items-center justify-center text-center">
          <span className={`text-4xl font-extrabold tracking-tight ${textColor}`}>
            {normalizedScore}
          </span>
          <span className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold mt-0.5">
            Trust Score
          </span>
        </div>
      </div>

      <div className="mt-3 text-center">
        <span className={`px-3 py-1 rounded-full text-xs font-bold font-mono tracking-wide bg-slate-900 border border-slate-800 ${textColor}`}>
          {label}
        </span>
      </div>
    </div>
  );
}
