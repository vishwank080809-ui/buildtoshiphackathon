import React from "react";
import { Shield, User } from "lucide-react";

export function RoleBadge({ role = "user" }) {
  if (role === "admin") {
    return (
      <span className="inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-md text-xs font-bold bg-amber-950/80 text-amber-300 border border-amber-800 font-mono">
        <Shield className="w-3 h-3 text-amber-400" />
        <span>ADMIN</span>
      </span>
    );
  }

  return (
    <span className="inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-md text-xs font-semibold bg-slate-800 text-slate-300 border border-slate-700 font-mono">
      <User className="w-3 h-3 text-slate-400" />
      <span>USER</span>
    </span>
  );
}
