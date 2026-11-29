import { useEffect, useState } from "react";
import API from "./api";
import { RefreshCw, Network } from "lucide-react";

export default function EvidenceMapPanel({ evidenceId }) {
  const [links, setLinks] = useState([]);
  const [records, setRecords] = useState([]);
  const [selectedId, setSelectedId] = useState(evidenceId || "");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadRecords() {
    try {
      const response = await API.get("/evidence");
      const data = response.data;
      const recordList = Array.isArray(data) ? data : data.value || [];
      setRecords(recordList);

      if (!evidenceId && !selectedId && recordList.length) {
        setSelectedId(recordList[0].evidence_id);
      }
    } catch {
      setError("Records could not be loaded.");
    }
  }

  async function loadLinks(id = selectedId) {
    if (!id) return;
    setLoading(true);
    setError("");

    try {
      const response = await API.get("/evidence-links", {
        params: { evidence_id: id },
      });
      const data = response.data;
      setLinks(Array.isArray(data) ? data : data.value || data.links || []);
    } catch {
      setError("Evidence map could not be loaded.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadRecords();
  }, []);

  useEffect(() => {
    if (selectedId) loadLinks(selectedId);
  }, [selectedId]);

  const relatedLinks = links.filter(
    (link) =>
      String(link.source_id) === String(selectedId) ||
      String(link.target_id) === String(selectedId)
  );

  const selectedRecord = records.find(
    (record) => String(record.evidence_id) === String(selectedId)
  );

  return (
    <section className="rounded-xl border border-white/10 bg-[#1C2924] p-5 space-y-5">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div className="flex items-center gap-2">
          <Network size={18} className="text-[#D6A342]" />
          <h3 className="font-medium">Evidence Network</h3>
        </div>
        <button
          onClick={() => loadLinks(selectedId)}
          className="p-2 rounded-lg hover:bg-white/5 text-[#D6A342]"
          title="Refresh"
        >
          <RefreshCw size={16} />
        </button>
      </div>

      {!evidenceId && (
        <div>
          <label className="text-sm text-[#A6B7AA] block mb-2">
            Select a record
          </label>
          <select
            value={selectedId}
            onChange={(e) => setSelectedId(e.target.value)}
            className="w-full rounded-xl border border-white/10 bg-[#111A18] p-3 text-white"
          >
            <option value="">Choose a record</option>
            {records.map((record) => (
              <option key={record.evidence_id} value={record.evidence_id}>
                {record.evidence_id} — {record.evidence_type}
              </option>
            ))}
          </select>
        </div>
      )}

      {error ? (
        <p className="text-sm text-red-400">{error}</p>
      ) : loading ? (
        <p className="text-sm text-[#A6B7AA]">Loading evidence map...</p>
      ) : !selectedId ? (
        <p className="text-sm text-[#A6B7AA]">Select a record to view its network.</p>
      ) : relatedLinks.length === 0 ? (
        <div className="rounded-xl bg-[#111A18] p-5 text-center">
          <p className="text-sm text-[#A6B7AA]">
            No documented relationships found for this record.
          </p>
        </div>
      ) : (
        <div className="rounded-xl bg-[#111A18] border border-white/5 p-5">
          <div className="flex flex-col items-center gap-3">
            <div className="w-full max-w-xs rounded-2xl border-2 border-[#D6A342] bg-[#26312E] p-4 text-center">
              <p className="text-xs uppercase tracking-wider text-[#D6A342]">
                Selected Record
              </p>
              <p className="text-xl font-bold mt-2">{selectedId}</p>
              <p className="text-sm text-[#A6B7AA] mt-1">
                {selectedRecord?.evidence_type || "Evidence"}
              </p>
            </div>

            {relatedLinks.map((link, index) => {
              const otherId =
                String(link.source_id) === String(selectedId)
                  ? link.target_id
                  : link.source_id;

              const otherRecord = records.find(
                (record) => String(record.evidence_id) === String(otherId)
              );

              return (
                <div key={link.id || index} className="w-full flex flex-col items-center">
                  <div className="h-10 w-px bg-[#D6A342]" />
                  <div className="rounded-full border border-[#D6A342]/40 bg-[#26312E] px-3 py-1 text-xs text-[#D6A342]">
                    {link.relationship || "related_to"}
                  </div>
                  <div className="h-10 w-px bg-[#D6A342]" />

                  <div className="w-full max-w-xs rounded-2xl border border-white/10 bg-[#1C2924] p-4 text-center">
                    <p className="text-xs uppercase tracking-wider text-[#82966C]">
                      Linked Record
                    </p>
                    <p className="text-lg font-semibold mt-2">{otherId}</p>
                    <p className="text-sm text-[#A6B7AA] mt-1">
                      {otherRecord?.evidence_type || "Record"}
                    </p>
                    {otherRecord?.description && (
                      <p className="text-xs text-[#A6B7AA] mt-2">
                        {otherRecord.description}
                      </p>
                    )}
                  </div>

                  {link.explanation && (
                    <div className="w-full max-w-xs mt-3 rounded-lg bg-[#26312E]/60 p-3">
                      <p className="text-xs text-[#A6B7AA]">
                        {link.explanation}
                      </p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      <p className="text-xs text-[#82966C] leading-5">
        This visualization displays documented relationships only.
        Connections do not establish causation, authenticity or guilt.
      </p>
    </section>
  );
}
