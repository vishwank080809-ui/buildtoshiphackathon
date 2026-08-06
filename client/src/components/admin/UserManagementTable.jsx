import React from "react";
import { RoleBadge } from "./RoleBadge";
import { Button } from "../common/Button";
import { Shield, ShieldOff, UserCheck, UserX } from "lucide-react";

export function UserManagementTable({ users = [], onRoleToggle, onStatusToggle, updatingId }) {
  if (users.length === 0) {
    return (
      <div className="p-8 text-center glass-panel rounded-xl text-slate-400">
        No registered users found.
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-slate-800 glass-panel">
      <table className="w-full text-left border-collapse text-sm">
        <thead>
          <tr className="border-b border-slate-800 bg-slate-900/60 text-slate-400 font-mono text-xs uppercase">
            <th className="py-3 px-4">User Email</th>
            <th className="py-3 px-4">Role</th>
            <th className="py-3 px-4">Account Status</th>
            <th className="py-3 px-4">Registered Date</th>
            <th className="py-3 px-4 text-right">Admin Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-800/60">
          {users.map((u) => {
            const isUpdating = updatingId === u.id;
            const regDate = new Date(u.created_at).toLocaleDateString();

            return (
              <tr key={u.id} className="hover:bg-slate-800/40 transition">
                <td className="py-3.5 px-4 font-medium text-slate-200 font-mono text-xs">
                  {u.email}
                </td>

                <td className="py-3.5 px-4">
                  <RoleBadge role={u.role} />
                </td>

                <td className="py-3.5 px-4">
                  {u.is_active ? (
                    <span className="inline-flex items-center space-x-1 px-2.5 py-0.5 rounded text-xs font-semibold bg-emerald-950/80 text-emerald-300 border border-emerald-800/80">
                      <UserCheck className="w-3.5 h-3.5 text-emerald-400" />
                      <span>Active</span>
                    </span>
                  ) : (
                    <span className="inline-flex items-center space-x-1 px-2.5 py-0.5 rounded text-xs font-semibold bg-rose-950/80 text-rose-300 border border-rose-800/80">
                      <UserX className="w-3.5 h-3.5 text-rose-400" />
                      <span>Deactivated</span>
                    </span>
                  )}
                </td>

                <td className="py-3.5 px-4 font-mono text-xs text-slate-400">
                  {regDate}
                </td>

                <td className="py-3.5 px-4 text-right space-x-2">
                  <Button
                    variant={u.role === "admin" ? "outline" : "cyan"}
                    size="sm"
                    loading={isUpdating}
                    onClick={() => onRoleToggle(u.id, u.role === "admin" ? "user" : "admin")}
                  >
                    {u.role === "admin" ? "Demote to User" : "Promote to Admin"}
                  </Button>

                  <Button
                    variant={u.is_active ? "danger" : "secondary"}
                    size="sm"
                    loading={isUpdating}
                    onClick={() => onStatusToggle(u.id, !u.is_active)}
                  >
                    {u.is_active ? "Deactivate" : "Activate"}
                  </Button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
