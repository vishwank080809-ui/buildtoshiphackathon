import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { LayoutDashboard, Users, RefreshCw, ShieldAlert, ChevronRight } from "lucide-react";
import { api } from "../api/client";
import { StatsCards } from "../components/admin/StatsCards";
import { DetectionTrendChart } from "../components/admin/DetectionTrendChart";
import { CategoryBreakdownChart } from "../components/admin/CategoryBreakdownChart";
import { TrustScoreHistogram } from "../components/admin/TrustScoreHistogram";
import { Spinner } from "../components/common/Spinner";
import { Toast } from "../components/common/Toast";

export function AdminDashboardPage() {
  const [stats, setStats] = useState({});
  const [trends, setTrends] = useState([]);
  const [categories, setCategories] = useState([]);
  const [recentSubmissions, setRecentSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState(null);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setErrorMsg(null);

      const [statsRes, trendsRes, catRes, subRes] = await Promise.all([
        api.get("/admin/stats"),
        api.get("/admin/trends"),
        api.get("/admin/categories"),
        api.get("/admin/submissions?limit=5")
      ]);

      setStats(statsRes.data);
      setTrends(trendsRes.data.trends || []);
      setCategories(catRes.data.categories || []);
      setRecentSubmissions(subRes.data.submissions || []);
    } catch (err) {
      console.error(err);
      setErrorMsg("Failed to fetch administrative analytics data.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  if (loading) {
    return <Spinner size="lg" text="Loading admin analytics dashboard..." className="min-h-[60vh]" />;
  }

  return (
    <div className="space-y-8 py-6 max-w-7xl mx-auto">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <h1 className="text-2xl font-extrabold text-white tracking-tight flex items-center space-x-2">
            <LayoutDashboard className="w-6 h-6 text-amber-400" />
            <span>Admin Analytics Dashboard</span>
          </h1>
          <p className="text-xs text-slate-400 font-mono mt-1">
            System-wide detection trends, AI token savings &amp; risk analytics
          </p>
        </div>

        <div className="flex items-center space-x-3">
          <Link
            to="/admin/users"
            className="inline-flex items-center space-x-2 px-3.5 py-2 rounded-lg text-xs font-semibold bg-amber-500/20 text-amber-300 border border-amber-500/30 hover:bg-amber-500/30 transition"
          >
            <Users className="w-4 h-4" />
            <span>Manage User Accounts</span>
          </Link>

          <button
            onClick={fetchDashboardData}
            className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition"
            title="Refresh Analytics"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Aggregate Stats Cards */}
      <StatsCards stats={stats} />

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <DetectionTrendChart data={trends} />
        <CategoryBreakdownChart data={categories} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Trust Score Histogram */}
        <div className="lg:col-span-1">
          <TrustScoreHistogram submissions={recentSubmissions} />
        </div>

        {/* Recent Flagged Submissions Table */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider font-mono">
              Recent Flagged Submissions (Redacted View)
            </h3>
            <span className="text-[11px] text-slate-500 font-mono">Admins never see raw PII</span>
          </div>

          <div className="overflow-x-auto rounded-xl border border-slate-800 glass-panel">
            <table className="w-full text-left border-collapse text-xs font-mono">
              <thead>
                <tr className="border-b border-slate-800 bg-slate-900/60 text-slate-400 uppercase">
                  <th className="py-2.5 px-3">Date</th>
                  <th className="py-2.5 px-3">Context</th>
                  <th className="py-2.5 px-3">Score</th>
                  <th className="py-2.5 px-3">Sanitized Preview</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {recentSubmissions.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="py-4 px-3 text-center text-slate-500">
                      No recent submissions recorded.
                    </td>
                  </tr>
                ) : (
                  recentSubmissions.map((sub) => (
                    <tr key={sub.id} className="hover:bg-slate-800/40 transition">
                      <td className="py-2.5 px-3 text-slate-300">
                        {new Date(sub.created_at).toLocaleDateString()}
                      </td>
                      <td className="py-2.5 px-3 text-slate-400 capitalize">
                        {sub.context_tag}
                      </td>
                      <td className="py-2.5 px-3">
                        <span className={sub.trust_score < 40 ? "text-rose-400 font-bold" : "text-amber-400"}>
                          {sub.trust_score}
                        </span>
                      </td>
                      <td className="py-2.5 px-3 text-emerald-300 max-w-xs truncate">
                        {sub.redacted_text}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {errorMsg && (
        <Toast message={errorMsg} type="error" onClose={() => setErrorMsg(null)} />
      )}
    </div>
  );
}
