import { useEffect, useState } from "react";
import { X, FileText, ShieldCheck, Clock, AlertCircle, Search, Plus } from "lucide-react";
import API from "./api";
import StatusUpdatePanel from "./StatusUpdatePanel";
import AuditTrailPanel from "./AuditTrailPanel";
import EvidenceLinksPanel from "./EvidenceLinksPanel";
import TimelinePanel from "./TimelinePanel";
import EvidenceMapPanel from "./EvidenceMapPanel";

export default function EvidenceRegistry({ evidence, loading }) {
  const [records, setRecords] = useState(evidence);
  const [selected, setSelected] = useState(null);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [priorityFilter, setPriorityFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    evidence_id: "",
    evidence_type: "email",
    source: "",
    description: "",
  });

  useEffect(() => {
    setRecords(evidence);
  }, [evidence]);

  const types = [...new Set(records.map((item) => item.evidence_type))];

  const filteredEvidence = records.filter((item) => {
    const matchesSearch =
      `${item.evidence_id} ${item.source || ""} ${item.description || ""}`
        .toLowerCase()
        .includes(search.toLowerCase());

    return (
      matchesSearch &&
      (statusFilter === "all" || item.preservation_status === statusFilter) &&
      (priorityFilter === "all" || item.priority === priorityFilter) &&
      (typeFilter === "all" || item.evidence_type === typeFilter)
    );
  });

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    setError("");

    try {
      const response = await API.post("/evidence", form);
      setRecords((prev) => [response.data, ...prev]);
      setShowForm(false);
      setForm({
        evidence_id: "",
        evidence_type: "email",
        source: "",
        description: "",
      });
    } catch (err) {
      setError(err.response?.data?.detail || "Unable to register record. Check the fields and try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="rounded-2xl border border-white/10 bg-[#1C2924] overflow-hidden">
      <div className="p-6 border-b border-white/10 flex flex-wrap justify-between items-center gap-4">
        <div>
          <h3 className="text-2xl font-semibold">Evidence Registry</h3>
          <p className="text-sm text-[#A6B7AA] mt-2">
            Search, filter and inspect registered records.
          </p>
        </div>
        <button
          onClick={() => setShowForm(true)}
          className="flex items-center gap-2 rounded-xl bg-[#D6A342] text-[#111A18] px-4 py-3 font-medium hover:opacity-90"
        >
          <Plus size={18} /> Register Record
        </button>
      </div>

      <div className="p-5 flex flex-wrap gap-3">
        <div className="flex items-center gap-2 flex-1 min-w-[220px] rounded-xl border border-white/10 bg-[#111A18] px-3">
          <Search size={18} className="text-[#A6B7AA]" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search ID, source or description..."
            className="w-full bg-transparent outline-none py-3 text-sm"
          />
        </div>

        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-xl border border-white/10 bg-[#111A18] px-3 py-3 text-sm">
          <option value="all">All Statuses</option>
          <option value="pending">Pending</option>
          <option value="requested">Requested</option>
          <option value="preserved">Preserved</option>
          <option value="reviewed">Reviewed</option>
        </select>

        <select value={priorityFilter} onChange={(e) => setPriorityFilter(e.target.value)}
          className="rounded-xl border border-white/10 bg-[#111A18] px-3 py-3 text-sm">
          <option value="all">All Priorities</option>
          <option value="high">High</option>
          <option value="medium">Medium</option>
          <option value="low">Low</option>
        </select>

        <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)}
          className="rounded-xl border border-white/10 bg-[#111A18] px-3 py-3 text-sm">
          <option value="all">All Types</option>
          {types.map((type) => (
            <option key={type} value={type}>{type}</option>
          ))}
        </select>
      </div>

      <div className="px-5 pb-4 text-xs text-[#A6B7AA]">
        Showing {filteredEvidence.length} of {records.length} records
      </div>

      {loading ? (
        <div className="p-8 text-[#A6B7AA]">Loading records...</div>
      ) : filteredEvidence.length === 0 ? (
        <div className="p-8 text-[#A6B7AA]">No matching records found.</div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-white/5 text-[#A6B7AA]">
              <tr>
                {["Record ID", "Type", "Source", "Status", "Priority", "Created"].map((heading) => (
                  <th key={heading} className="px-5 py-4 font-medium whitespace-nowrap">{heading}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filteredEvidence.map((item) => (
                <tr key={item.evidence_id} onClick={() => setSelected(item)}
                  className="border-t border-white/5 hover:bg-white/[0.05] cursor-pointer transition">
                  <td className="px-5 py-4 font-medium text-[#D6A342]">{item.evidence_id}</td>
                  <td className="px-5 py-4">{item.evidence_type}</td>
                  <td className="px-5 py-4 text-[#A6B7AA]">{item.source}</td>
                  <td className="px-5 py-4">
                    <span className="px-2 py-1 rounded-lg bg-white/5 text-[#A6B7AA]">{item.preservation_status}</span>
                  </td>
                  <td className="px-5 py-4">
                    <span className={`px-2 py-1 rounded-lg ${
                      item.priority === "high" ? "bg-[#D6A342]/10 text-[#D6A342]" : "bg-white/5 text-[#A6B7AA]"
                    }`}>{item.priority}</span>
                  </td>
                  <td className="px-5 py-4 text-xs text-[#82966C] whitespace-nowrap">{item.created_at}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Registration Form */}
      {showForm && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/70 p-4">
          <div className="w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl border border-white/10 bg-[#111A18] shadow-2xl">
            <div className="flex items-center justify-between p-6 border-b border-white/10">
              <div>
                <p className="text-xs uppercase tracking-widest text-[#D6A342]">New Record</p>
                <h2 className="text-xl font-semibold mt-1">Evidence Registration</h2>
              </div>
              <button onClick={() => setShowForm(false)} className="p-2 rounded-xl hover:bg-white/10">
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="text-sm text-[#A6B7AA]">Record ID</label>
                <input required value={form.evidence_id}
                  onChange={(e) => setForm({...form, evidence_id: e.target.value})}
                  placeholder="e.g. EV-201"
                  className="mt-2 w-full rounded-xl border border-white/10 bg-[#1C2924] p-3 outline-none focus:border-[#D6A342]" />
              </div>

              <div>
                <label className="text-sm text-[#A6B7AA]">Evidence Type</label>
                <select value={form.evidence_type}
                  onChange={(e) => setForm({...form, evidence_type: e.target.value})}
                  className="mt-2 w-full rounded-xl border border-white/10 bg-[#1C2924] p-3">
                  <option value="email">Email</option>
                  <option value="sms">SMS</option>
                  <option value="call_record">Call Record</option>
                  <option value="web_content">Web Content</option>
                  <option value="document">Document</option>
                  <option value="other">Other</option>
                </select>
              </div>

              <div>
                <label className="text-sm text-[#A6B7AA]">Source</label>
                <input required value={form.source}
                  onChange={(e) => setForm({...form, source: e.target.value})}
                  placeholder="Source description"
                  className="mt-2 w-full rounded-xl border border-white/10 bg-[#1C2924] p-3 outline-none focus:border-[#D6A342]" />
              </div>

              <div>
                <label className="text-sm text-[#A6B7AA]">Description</label>
                <textarea required rows={4} value={form.description}
                  onChange={(e) => setForm({...form, description: e.target.value})}
                  placeholder="Describe the record (use synthetic test data)..."
                  className="mt-2 w-full rounded-xl border border-white/10 bg-[#1C2924] p-3 outline-none focus:border-[#D6A342]" />
              </div>

              {error && <p className="text-sm text-red-400">{error}</p>}

              <p className="text-xs text-[#A6B7AA] leading-5">
                Use synthetic data for this development demo. Priority and status are assigned by the backend rules.
              </p>

              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowForm(false)}
                  className="flex-1 rounded-xl border border-white/10 px-4 py-3 hover:bg-white/5">Cancel</button>
                <button type="submit" disabled={saving}
                  className="flex-1 rounded-xl bg-[#D6A342] text-[#111A18] px-4 py-3 font-semibold disabled:opacity-50">
                  {saving ? "Saving..." : "Register Record"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Details Drawer */}
      {selected && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/60">
          <div className="w-full max-w-xl h-full overflow-y-auto bg-[#111A18] border-l border-white/10 shadow-2xl">
            <div className="flex items-center justify-between p-6 border-b border-white/10">
              <div>
                <p className="text-xs uppercase tracking-widest text-[#D6A342]">Evidence Details</p>
                <h2 className="text-2xl font-semibold mt-1">{selected.evidence_id}</h2>
              </div>
              <button onClick={() => setSelected(null)} className="p-2 rounded-xl hover:bg-white/10">
                <X size={20} />
              </button>
            </div>

            <div className="p-6 space-y-5">
              <div className="flex items-start gap-3">
                <FileText className="text-[#D6A342] mt-1" size={20} />
                <div><p className="text-xs text-[#A6B7AA]">Record Type</p><p className="mt-1 font-medium">{selected.evidence_type}</p></div>
              </div>

              <div className="rounded-xl border border-white/10 bg-[#1C2924] p-4">
                <p className="text-xs text-[#A6B7AA] mb-2">Description</p>
                <p className="text-sm leading-6">{selected.description || "No description available."}</p>
              </div>

              <div className="flex items-start gap-3">
                <ShieldCheck className="text-[#82966C] mt-1" size={20} />
                <div><p className="text-xs text-[#A6B7AA]">Source</p><p className="mt-1">{selected.source || "Not specified"}</p></div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="rounded-xl border border-white/10 bg-[#1C2924] p-4">
                  <p className="text-xs text-[#A6B7AA]">Preservation Status</p>
                  <p className="mt-2 font-medium capitalize">{selected.preservation_status}</p>
                </div>
                <div className="rounded-xl border border-white/10 bg-[#1C2924] p-4">
                  <p className="text-xs text-[#A6B7AA]">Priority</p>
                  <p className="mt-2 font-medium capitalize text-[#D6A342]">{selected.priority}</p>
                </div>
              </div>

              <div className="rounded-xl border border-white/10 bg-[#1C2924] p-4">
                <div className="flex items-center gap-2 mb-2">
                  <AlertCircle size={16} className="text-[#D6A342]" />
                  <p className="text-xs text-[#A6B7AA]">Priority Explanation</p>
                </div>
                <p className="text-sm leading-6">{selected.priority_reason || "No priority explanation recorded."}</p>
              </div>

              <AuditTrailPanel evidenceId={selected.evidence_id} />

              <EvidenceLinksPanel evidenceId={selected.evidence_id} evidence={records} />
<TimelinePanel evidenceId={selected.evidence_id} />
<EvidenceMapPanel evidenceId={selected.evidence_id} />

              <StatusUpdatePanel
  record={selected}
  onUpdated={(updatedRecord) => {
    setRecords((prev) =>
      prev.map((item) =>
        item.evidence_id === updatedRecord.evidence_id
          ? updatedRecord
          : item
      )
    );
    setSelected(updatedRecord);
  }}
/>

              <div className="flex items-start gap-3">
                <Clock className="text-[#82966C] mt-1" size={20} />
                <div><p className="text-xs text-[#A6B7AA]">Record Created</p><p className="mt-1 text-sm">{selected.created_at || "Not available"}</p></div>
              </div>

              <div className="pt-3 border-t border-white/10">
                <p className="text-xs text-[#A6B7AA] leading-5">
                  Stored record information only. Rule-based priority is guidance, not an investigative conclusion.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
