import { useEffect, useState } from "react";
import API from "./api";
import { Network, RefreshCw, ArrowRight } from "lucide-react";

export default function EvidenceLinksPanel({ evidenceId, evidence = [] }) {
  const [links, setLinks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadLinks() {
    setLoading(true);
    setError("");

    try {
      const response = await API.get("/evidence-links", {
        params: { evidence_id: evidenceId },
      });
      const data = response.data;
      setLinks(Array.isArray(data) ? data : data.value || data.links || []);
    } catch (err) {
      setError(err.response?.data?.detail || "Unable to load record links.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadLinks();
  }, [evidenceId]);

  function getOtherId(link) {
    const sourceId = link.source_id || link.evidence_id || link.source_evidence_id;
    const targetId =
      link.target_id ||
      link.related_evidence_id ||
      link.linked_evidence_id ||
      link.target_evidence_id;

    if (String(sourceId) === String(evidenceId)) return targetId;
    if (String(targetId) === String(evidenceId)) return sourceId;

    return targetId || sourceId;
  }

  function getLinkType(link) {
    return link.relationship || link.relationship_type || link.link_type || "Related record";
  }

  function getExplanation(link) {
    return link.explanation || link.description || link.notes || "No explanation recorded.";
  }

  return (
    <section className="rounded-xl border border-white/10 bg-[#1C2924] p-4 space-y-4">
      <div className="flex justify-between items-center">
        <div className="flex items-center gap-2">
          <Network size={18} className="text-[#D6A342]" />
          <h3 className="font-medium">Evidence Relationships</h3>
        </div>
        <button
          onClick={loadLinks}
          className="p-2 rounded-lg hover:bg-white/5 text-[#A6B7AA]"
          title="Refresh"
        >
          <RefreshCw size={16} />
        </button>
      </div>

      <div className="rounded-xl border border-[#D6A342]/30 bg-[#111A18] p-4 text-center">
        <p className="text-xs text-[#A6B7AA]">Selected Record</p>
        <p className="text-lg font-semibold text-[#D6A342] mt-1">{evidenceId}</p>
      </div>

      {loading ? (
        <p className="text-sm text-[#A6B7AA]">Loading links...</p>
      ) : error ? (
        <p className="text-sm text-red-400">{error}</p>
      ) : links.length === 0 ? (
        <p className="text-sm text-[#A6B7AA]">
          No documented relationships for this record.
        </p>
      ) : (
        <div className="space-y-3">
          {links.map((link, index) => {
            const otherId = getOtherId(link);
            const otherRecord = evidence.find(
              (item) => String(item.evidence_id) === String(otherId)
            );

            return (
              <div
                key={link.id || index}
                className="rounded-xl border border-white/10 p-3 space-y-3"
              >
                <div className="flex items-center justify-center gap-3 flex-wrap">
                  <div className="rounded-lg bg-[#111A18] px-3 py-2 text-sm font-medium">
                    {evidenceId}
                  </div>
                  <ArrowRight size={16} className="text-[#D6A342]" />
                  <div className="rounded-lg bg-[#111A18] border border-[#D6A342]/20 px-3 py-2 text-sm font-medium text-[#D6A342]">
                    {otherId || "Unknown record"}
                  </div>
                </div>

                <div>
                  <p className="text-xs text-[#A6B7AA]">Recorded relationship</p>
                  <p className="text-sm mt-1">{getLinkType(link)}</p>
                </div>

                {otherRecord && (
                  <div>
                    <p className="text-xs text-[#A6B7AA]">Linked record type</p>
                    <p className="text-sm mt-1">{otherRecord.evidence_type}</p>
                  </div>
                )}

                <div>
                  <p className="text-xs text-[#A6B7AA]">Explanation</p>
                  <p className="text-sm leading-5 mt-1">{getExplanation(link)}</p>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <p className="text-xs text-[#A6B7AA] leading-5">
        Links reflect documented relationships only. They do not establish causation,
        authenticity or guilt.
      </p>
    </section>
  );
}
