import React from "react";

export function Card({ children, className = "", hover = true }) {
  return (
    <div
      className={`glass-panel rounded-xl p-6 shadow-xl ${
        hover ? "glass-panel-hover" : ""
      } ${className}`}
    >
      {children}
    </div>
  );
}
