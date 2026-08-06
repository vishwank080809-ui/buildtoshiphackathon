import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Users, ArrowLeft, RefreshCw } from "lucide-react";
import { api } from "../api/client";
import { UserManagementTable } from "../components/admin/UserManagementTable";
import { Spinner } from "../components/common/Spinner";
import { Toast } from "../components/common/Toast";

export function AdminUsersPage() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  const [errorMsg, setErrorMsg] = useState(null);
  const [toastMsg, setToastMsg] = useState(null);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      setErrorMsg(null);
      const res = await api.get("/admin/users");
      setUsers(res.data.users || []);
    } catch (err) {
      console.error(err);
      setErrorMsg("Failed to load users list.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleRoleToggle = async (userId, newRole) => {
    try {
      setUpdatingId(userId);
      setErrorMsg(null);
      const res = await api.patch(`/admin/users/${userId}/role`, { role: newRole });
      setToastMsg(`Role updated to ${newRole}`);
      // Refresh list
      setUsers((prev) =>
        prev.map((u) => (u.id === userId ? { ...u, role: newRole } : u))
      );
    } catch (err) {
      console.error(err);
      setErrorMsg(err.response?.data?.error || "Failed to update user role.");
    } finally {
      setUpdatingId(null);
    }
  };

  const handleStatusToggle = async (userId, newActiveState) => {
    try {
      setUpdatingId(userId);
      setErrorMsg(null);
      const res = await api.patch(`/admin/users/${userId}/status`, { is_active: newActiveState });
      setToastMsg(`Account status updated to ${newActiveState ? "active" : "deactivated"}`);
      setUsers((prev) =>
        prev.map((u) => (u.id === userId ? { ...u, is_active: newActiveState } : u))
      );
    } catch (err) {
      console.error(err);
      setErrorMsg(err.response?.data?.error || "Failed to update user status.");
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="space-y-6 py-6 max-w-6xl mx-auto">
      
      <div className="flex items-center justify-between border-b border-slate-800 pb-4">
        <div>
          <Link
            to="/admin"
            className="inline-flex items-center space-x-1.5 text-xs font-semibold text-slate-400 hover:text-white transition mb-2"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Admin Dashboard</span>
          </Link>
          <h1 className="text-2xl font-extrabold text-white tracking-tight flex items-center space-x-2">
            <Users className="w-6 h-6 text-amber-400" />
            <span>User Management &amp; Role Access</span>
          </h1>
          <p className="text-xs text-slate-400 font-mono mt-1">
            Promote/demote roles and activate/deactivate platform user accounts
          </p>
        </div>

        <button
          onClick={fetchUsers}
          className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition"
          title="Refresh List"
        >
          <RefreshCw className="w-4 h-4" />
        </button>
      </div>

      {loading ? (
        <Spinner size="lg" text="Loading user accounts..." />
      ) : (
        <UserManagementTable
          users={users}
          onRoleToggle={handleRoleToggle}
          onStatusToggle={handleStatusToggle}
          updatingId={updatingId}
        />
      )}

      {toastMsg && (
        <Toast message={toastMsg} type="success" onClose={() => setToastMsg(null)} />
      )}

      {errorMsg && (
        <Toast message={errorMsg} type="error" onClose={() => setErrorMsg(null)} />
      )}
    </div>
  );
}
