import { useEffect, useState } from "react";
import API from "./api";

export default function EvidenceMapPanel({ evidenceId }) {
  const [links, setLinks] = useState([]);
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadMap() {
    setLoading(true);
    setError("");

    try {
      const [linkResponse, evidenceResponse] = await Promise.all([
        API.get("/evidence-links", { params: { evidence_id: evidenceId } }),
        API.get("/evidence"),
      ]);

      setLinks(linkResponse.data);
      setRecords(evidenceResponse.data);
    } catch (err) {
      setError("Evidence map could not be loaded.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadMap();
  }, [evidenceId]);

  if (loading) {
    return <p className="text-sm text-[#A6B7AA]">Loading evidence map...</p>;
  }

  if (error) {
    return <p className="text-sm text-red-400">{error}</p>;
  }

  const relatedLinks = links.filter(
    (link) =>
      link.source_id === evidenceId || link.target_id === evidenceId
  );

  const linkedIds = [
    ...new Set(
      relatedLinks.map((link) =>
        link.source_id === evidenceId ? link.target_id : link.source_id
      )
    ),
  ];

  const selectedRecord = records.find(
    (record) => record.evidence_id === evidenceId
  );

  const linkedRecords = records.filter((record) =>
    linkedIds.includes(record.evidence_id)
  );

  return (
    <div className="rounded-xl border border-white/10 bg-[#1C2924] p-4 space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="font-medium">Evidence Map</h3>
        <button
          onClick={loadMap}
          className="text-sm text-[#D6A342]"
        >
          Refresh
        </button>
      </div>

      {relatedLinks.length === 0 ? (
        <p className="text-sm text-[#A6B7AA]">
          No documented relationships found for this evidence record.
        </p>
      ) : (
        <div className="space-y-3">
          <div className="rounded-xl border border-[#D6A342]/40 bg-[#26312E] p-3">
            <p className="text-xs text-[#D6A342]">Selected Record</p>
            <p className="font-semibold">{selectedRecord?.evidence_id}</p>
            <p className="text-sm text-[#A6B7AA]">
              {selectedRecord?.evidence_type}
            </p>
          </div>

          {relatedLinks.map((link, index) => {
            const otherId =
              link.source_id === evidenceId
                ? link.target_id
                : link.source_id;

            const otherRecord = records.find(
              (record) => record.evidence_id === otherId
            );

            return (
              <div key={index} className="space-y-2">
                <div className="flex justify-center text-[#D6A342]">
                  ↓
                </div>

                <div className="rounded-xl border border-white/10 bg-[#111A18] p-3">
                  <p className="text-xs text-[#D6A342]">
                    {link.relationship}
                  </p>
                  <p className="font-semibold">{otherId}</p>
                  <p className="text-sm text-[#A6B7AA]">
                    {otherRecord?.evidence_type || "Record"}
                  </p>
                  <p className="mt-2 text-xs text-[#A6B7AA]">
                    {link.explanation}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <p className="text-xs text-[#82966C]">
        This map displays documented links only. Relationships do not
        establish conclusions about the evidence.
      </p>
    </div>
  );
}
