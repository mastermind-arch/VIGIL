import { useEffect, useState } from "react";
import API from "./api";
import { History, RefreshCw } from "lucide-react";

export default function AuditTrailPanel({ evidenceId }) {
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadAudit() {
    setLoading(true);
    setError("");

    try {
      const response = await API.get(`/evidence/${evidenceId}/audit`);
      const data = response.data;
      setEntries(Array.isArray(data) ? data : data.entries || data.audit_logs || []);
    } catch (err) {
      setError(err.response?.data?.detail || "Unable to load audit history.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAudit();
  }, [evidenceId]);

  return (
    <div className="rounded-xl border border-white/10 bg-[#1C2924] p-4 space-y-4">
      <div className="flex justify-between items-center">
        <div className="flex items-center gap-2">
          <History size={18} className="text-[#D6A342]" />
          <h3 className="font-medium">Audit Trail</h3>
        </div>
        <button
          onClick={loadAudit}
          className="p-2 rounded-lg hover:bg-white/5 text-[#A6B7AA]"
          title="Refresh audit history"
        >
          <RefreshCw size={16} />
        </button>
      </div>

      {loading ? (
        <p className="text-sm text-[#A6B7AA]">Loading audit history...</p>
      ) : error ? (
        <p className="text-sm text-red-400">{error}</p>
      ) : entries.length === 0 ? (
        <p className="text-sm text-[#A6B7AA]">No audit entries available.</p>
      ) : (
        <div className="space-y-3">
          {entries.map((entry, index) => (
            <div key={entry.id || index} className="border-l-2 border-[#D6A342]/40 pl-3 py-1">
              <p className="text-sm font-medium">
                {entry.action || entry.event || entry.operation || "Recorded action"}
              </p>
              <p className="text-xs text-[#A6B7AA] mt-1">
                {entry.timestamp || entry.created_at || entry.time || "Time unavailable"}
              </p>
              {entry.details && (
                <p className="text-sm text-[#A6B7AA] mt-2">{entry.details}</p>
              )}
              {entry.description && (
                <p className="text-sm text-[#A6B7AA] mt-2">{entry.description}</p>
              )}
              {entry.user && (
                <p className="text-xs text-[#82966C] mt-2">Actor: {entry.user}</p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
