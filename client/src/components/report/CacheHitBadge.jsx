import React from "react";
import { Zap, Coins } from "lucide-react";

export function CacheHitBadge({ isCacheHit = false }) {
  if (!isCacheHit) return null;

  return (
    <div className="inline-flex items-center space-x-2 px-3 py-1.5 rounded-xl bg-gradient-to-r from-cyan-950/80 to-teal-950/80 border border-cyan-500/40 text-cyan-300 shadow-glow-cyan">
      <Zap className="w-4 h-4 text-cyan-400 fill-cyan-400" />
      <span className="text-xs font-semibold font-mono">
        ⚡ Instant result — served from SHA-256 cache, zero AI tokens consumed
      </span>
    </div>
  );
}
