import React from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { Shield, ShieldAlert, Scan, History, LayoutDashboard, Settings, LogOut, User } from "lucide-react";
import { useAuth } from "../../hooks/useAuth";

export function Navbar() {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const isActive = (path) => location.pathname === path;

  return (
    <nav className="sticky top-0 z-40 w-full border-b border-slate-800/80 bg-slate-950/80 backdrop-blur-xl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          
          {/* Logo & Brand */}
          <Link to="/" className="flex items-center space-x-3 group">
            <div className="p-2 rounded-xl bg-gradient-to-tr from-brand-600 to-cyan-500 shadow-glow group-hover:scale-105 transition-transform duration-200">
              <Shield className="w-6 h-6 text-white" />
            </div>
            <div>
              <span className="text-xl font-extrabold tracking-tight text-white group-hover:text-brand-500 transition">
                Sentinel<span className="text-brand-cyan">PII</span>
              </span>
              <span className="hidden sm:inline-block ml-2 text-xs px-2 py-0.5 rounded-full bg-slate-800 border border-slate-700 text-slate-400 font-mono">
                v1.0
              </span>
            </div>
          </Link>

          {/* Nav Links */}
          <div className="flex items-center space-x-1 sm:space-x-4">
            {isAuthenticated ? (
              <>
                <Link
                  to="/scan"
                  className={`flex items-center space-x-2 px-3 py-2 rounded-lg text-sm font-medium transition ${
                    isActive("/scan")
                      ? "bg-brand-600/20 text-brand-cyan border border-brand-500/30"
                      : "text-slate-300 hover:text-white hover:bg-slate-800/60"
                  }`}
                >
                  <Scan className="w-4 h-4" />
                  <span>Scanner</span>
                </Link>

                <Link
                  to="/reports"
                  className={`flex items-center space-x-2 px-3 py-2 rounded-lg text-sm font-medium transition ${
                    isActive("/reports")
                      ? "bg-brand-600/20 text-brand-cyan border border-brand-500/30"
                      : "text-slate-300 hover:text-white hover:bg-slate-800/60"
                  }`}
                >
                  <History className="w-4 h-4" />
                  <span>History</span>
                </Link>

                {isAdmin && (
                  <Link
                    to="/admin"
                    className={`flex items-center space-x-2 px-3 py-2 rounded-lg text-sm font-medium transition ${
                      location.pathname.startsWith("/admin")
                        ? "bg-amber-500/20 text-amber-400 border border-amber-500/30"
                        : "text-amber-300/80 hover:text-amber-200 hover:bg-amber-950/40"
                    }`}
                  >
                    <LayoutDashboard className="w-4 h-4" />
                    <span>Admin</span>
                  </Link>
                )}

                <Link
                  to="/settings"
                  className={`p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800/60 transition ${
                    isActive("/settings") ? "text-white bg-slate-800" : ""
                  }`}
                  title="Settings"
                >
                  <Settings className="w-5 h-5" />
                </Link>

                {/* User Info & Logout */}
                <div className="pl-3 border-l border-slate-800 flex items-center space-x-3">
                  <div className="hidden md:flex flex-col text-right">
                    <span className="text-xs font-semibold text-slate-200">{user?.email}</span>
                    <span className="text-[10px] text-brand-cyan font-mono capitalize">{user?.role}</span>
                  </div>

                  <button
                    onClick={handleLogout}
                    className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-400 hover:text-rose-400 hover:bg-rose-950/30 border border-transparent hover:border-rose-900/50 transition"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Logout</span>
                  </button>
                </div>
              </>
            ) : (
              <div className="flex items-center space-x-3">
                <Link
                  to="/login"
                  className="px-4 py-2 text-sm font-medium text-slate-300 hover:text-white transition"
                >
                  Log In
                </Link>
                <Link
                  to="/register"
                  className="px-4 py-2 rounded-lg text-sm font-semibold text-white bg-gradient-to-r from-brand-600 to-indigo-600 hover:from-brand-500 hover:to-indigo-500 shadow-glow transition duration-200"
                >
                  Get Started
                </Link>
              </div>
            )}
          </div>

        </div>
      </div>
    </nav>
  );
}
