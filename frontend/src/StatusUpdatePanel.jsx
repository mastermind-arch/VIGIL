import { useState } from "react";
import API from "./api";

export default function StatusUpdatePanel({ record, onUpdated }) {
  const [status, setStatus] = useState(record.preservation_status);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function updateStatus() {
    setSaving(true);
    setMessage("");
    setError("");

    try {
      const response = await API.patch(
        `/evidence/${record.evidence_id}/status`,
        { preservation_status: status }
      );

      onUpdated(response.data);
      setMessage("Status update request completed.");
    } catch (err) {
      const detail = err.response?.data?.detail;
      setError(
        typeof detail === "string"
          ? detail
          : Array.isArray(detail)
            ? detail.map((item) => item.msg || JSON.stringify(item)).join("; ")
            : detail
              ? JSON.stringify(detail)
              : "Status update failed."
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="rounded-xl border border-white/10 bg-[#1C2924] p-4 space-y-3">
      <h3 className="font-medium">Preservation Status Update</h3>

      <select
        value={status}
        onChange={(e) => setStatus(e.target.value)}
        className="w-full rounded-xl border border-white/10 bg-[#111A18] p-3 text-sm"
      >
        <option value="pending">Pending</option>
        <option value="requested">Requested</option>
        <option value="preserved">Preserved</option>
        <option value="reviewed">Reviewed</option>
      </select>

      <button
        onClick={updateStatus}
        disabled={saving || status === record.preservation_status}
        className="w-full rounded-xl bg-[#D6A342] text-[#111A18] font-semibold p-3 disabled:opacity-40"
      >
        {saving ? "Updating..." : "Update Status"}
      </button>

      {message && <p className="text-sm text-green-400">{message}</p>}
      {error && <p className="text-sm text-red-400">{error}</p>}

      <p className="text-xs text-[#A6B7AA]">
        Updates are subject to backend workflow validation and audit logging.
      </p>
    </div>
  );
}


