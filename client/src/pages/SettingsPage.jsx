import React from "react";
import { useAuth } from "../hooks/useAuth";
import { Card } from "../components/common/Card";
import { Button } from "../components/common/Button";
import { Shield, User, Key, LogOut } from "lucide-react";
import { RoleBadge } from "../components/admin/RoleBadge";

export function SettingsPage() {
  const { user, logout } = useAuth();

  return (
    <div className="space-y-6 py-6 max-w-3xl mx-auto">
      <div>
        <h1 className="text-2xl font-extrabold text-white tracking-tight flex items-center space-x-2">
          <Shield className="w-6 h-6 text-brand-cyan" />
          <span>Account Settings &amp; Security</span>
        </h1>
        <p className="text-xs text-slate-400 font-mono mt-1">
          Profile details &amp; JWT authentication session
        </p>
      </div>

      <Card hover={false} className="space-y-6">
        <div className="flex items-center space-x-4 border-b border-slate-800 pb-4">
          <div className="p-4 rounded-full bg-brand-600/20 border border-brand-500/30 text-brand-cyan">
            <User className="w-8 h-8" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-white">{user?.email}</h2>
            <div className="mt-1">
              <RoleBadge role={user?.role} />
            </div>
          </div>
        </div>

        <div className="space-y-4 text-xs font-mono">
          <div className="flex items-center justify-between p-3 rounded-lg bg-slate-900 border border-slate-800">
            <span className="text-slate-400">User Account ID</span>
            <span className="text-slate-200">{user?.id}</span>
          </div>

          <div className="flex items-center justify-between p-3 rounded-lg bg-slate-900 border border-slate-800">
            <span className="text-slate-400">Session Security</span>
            <span className="text-emerald-400 font-bold">HMAC-SHA256 JWT Signed</span>
          </div>

          <div className="flex items-center justify-between p-3 rounded-lg bg-slate-900 border border-slate-800">
            <span className="text-slate-400">Account Status</span>
            <span className="text-emerald-400 font-bold">ACTIVE</span>
          </div>
        </div>

        <div className="pt-4 border-t border-slate-800 flex justify-end">
          <Button variant="danger" onClick={logout}>
            <LogOut className="w-4 h-4 mr-2" />
            <span>Log Out of Session</span>
          </Button>
        </div>
      </Card>
    </div>
  );
}
