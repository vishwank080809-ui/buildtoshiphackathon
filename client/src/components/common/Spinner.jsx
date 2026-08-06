import React from "react";
import { Loader2 } from "lucide-react";

export function Spinner({ size = "md", className = "", text = "" }) {
  const sizes = {
    sm: "w-4 h-4",
    md: "w-8 h-8",
    lg: "w-12 h-12"
  };

  return (
    <div className={`flex flex-col items-center justify-center space-y-3 p-4 ${className}`}>
      <Loader2 className={`${sizes[size] || sizes.md} animate-spin text-brand-500`} />
      {text && <p className="text-sm font-medium text-slate-400">{text}</p>}
    </div>
  );
}
