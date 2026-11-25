import { useEffect, useState } from "react";
import API from "./api";

export default function TimelinePanel({ evidenceId }) {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadTimeline() {
    setLoading(true);
    setError("");

    try {
      const response = await API.get(`/evidence/${evidenceId}/audit`);
      setEvents(response.data);
    } catch (err) {
      setError("Timeline could not be loaded.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadTimeline();
  }, [evidenceId]);

  if (loading) {
    return <p className="text-sm text-[#A6B7AA]">Loading timeline...</p>;
  }

  if (error) {
    return <p className="text-sm text-red-400">{error}</p>;
  }

  return (
    <div className="rounded-xl border border-white/10 bg-[#1C2924] p-4 space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="font-medium">Evidence Timeline</h3>
        <button
          onClick={loadTimeline}
          className="text-sm text-[#D6A342]"
        >
          Refresh
        </button>
      </div>

      {events.length === 0 ? (
        <p className="text-sm text-[#A6B7AA]">
          No recorded activity available.
        </p>
      ) : (
        <div className="space-y-4">
          {events.map((event, index) => (
            <div key={index} className="flex gap-3">
              <div className="flex flex-col items-center">
                <div className="h-2.5 w-2.5 rounded-full bg-[#D6A342]" />
                {index !== events.length - 1 && (
                  <div className="w-px flex-1 bg-white/10 mt-2" />
                )}
              </div>

              <div className="pb-3 space-y-1">
                <p className="text-sm font-medium text-[#E8EDE8]">
                  {event.action || "Recorded Activity"}
                </p>
                <p className="text-sm text-[#A6B7AA]">
                  {event.details || "No additional details."}
                </p>
                <p className="text-xs text-[#82966C]">
                  {event.timestamp || "Timestamp unavailable"}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
