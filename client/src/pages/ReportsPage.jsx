import React, { useState, useEffect } from "react";
import { History, RefreshCw } from "lucide-react";
import { api } from "../api/client";
import { SubmissionHistoryTable } from "../components/history/SubmissionHistoryTable";
import { Pagination } from "../components/history/Pagination";
import { Spinner } from "../components/common/Spinner";
import { Toast } from "../components/common/Toast";

export function ReportsPage() {
  const [submissions, setSubmissions] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState(null);

  const fetchSubmissions = async (page = 1) => {
    try {
      setLoading(true);
      setErrorMsg(null);
      const res = await api.get(`/submissions?page=${page}&limit=10`);
      setSubmissions(res.data.submissions);
      setPagination(res.data.pagination);
    } catch (err) {
      console.error(err);
      setErrorMsg("Failed to load submission history.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSubmissions(1);
  }, []);

  return (
    <div className="space-y-6 py-6 max-w-6xl mx-auto">
      <div className="flex items-center justify-between border-b border-slate-800 pb-4">
        <div>
          <h1 className="text-2xl font-extrabold text-white tracking-tight flex items-center space-x-2">
            <History className="w-6 h-6 text-brand-cyan" />
            <span>Submission History &amp; Audit Log</span>
          </h1>
          <p className="text-xs text-slate-400 font-mono mt-1">
            Paginated audit trail of caller's scans
          </p>
        </div>

        <button
          onClick={() => fetchSubmissions(pagination.page)}
          className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition"
          title="Refresh List"
        >
          <RefreshCw className="w-4 h-4" />
        </button>
      </div>

      {loading ? (
        <Spinner size="lg" text="Loading scan audit logs..." />
      ) : (
        <>
          <SubmissionHistoryTable submissions={submissions} />
          <Pagination
            currentPage={pagination.page}
            totalPages={pagination.totalPages}
            onPageChange={(p) => fetchSubmissions(p)}
          />
        </>
      )}

      {errorMsg && (
        <Toast message={errorMsg} type="error" onClose={() => setErrorMsg(null)} />
      )}
    </div>
  );
}
