import { useEffect, useState } from "react";
import { getCaseNotes, addCaseNote } from "./api";

export default function CaseNotesPanel({ caseId }) {
  const [notes, setNotes] = useState([]);
  const [noteText, setNoteText] = useState("");
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const loadNotes = async () => {
    setLoading(true);
    try {
      const data = await getCaseNotes(caseId);
      setNotes(data);
      setError("");
    } catch {
      setError("Unable to load case notes.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadNotes();
  }, [caseId]);

  const handleAddNote = async (e) => {
    e.preventDefault();
    if (!noteText.trim()) return;

    setSaving(true);
    try {
      await addCaseNote(caseId, noteText.trim());
      setNoteText("");
      await loadNotes();
    } catch {
      setError("Unable to save note.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="rounded-2xl border border-white/10 bg-[#1C2924] p-6 mt-6">
      <div className="flex flex-wrap justify-between items-center gap-3 mb-6">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-[#D6A342]/10">
            <span className="text-[#D6A342] text-lg">✎</span>
          </div>
          <div>
            <h3 className="font-semibold text-white">Case Notes & Observations</h3>
            <p className="text-xs text-[#A6B7AA] mt-1">
              Record and review documented observations.
            </p>
          </div>
        </div>
        <span className="px-3 py-1 rounded-full border border-[#D6A342]/20 bg-[#D6A342]/10 text-[#D6A342] text-xs">
          {notes.length} notes
        </span>
      </div>

      <form onSubmit={handleAddNote} className="space-y-3">
        <textarea
          value={noteText}
          onChange={(e) => setNoteText(e.target.value)}
          placeholder="Record a documented observation..."
          rows={4}
          className="w-full rounded-xl border border-white/10 bg-[#111A18] p-4 text-sm text-white placeholder:text-[#82966C] outline-none focus:border-[#D6A342]/50 resize-y"
        />
        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving || !noteText.trim()}
            className="px-5 py-2.5 rounded-xl bg-[#D6A342] text-[#111A18] text-sm font-semibold hover:bg-[#e3b45b] disabled:opacity-40 disabled:cursor-not-allowed transition"
          >
            {saving ? "Saving..." : "+ Add Note"}
          </button>
        </div>
      </form>

      {error && (
        <p className="mt-4 text-sm text-red-400">{error}</p>
      )}

      {loading && (
        <p className="text-sm text-[#A6B7AA] mt-4">Loading notes...</p>
      )}

      {!loading && notes.length === 0 && (
        <div className="mt-5 rounded-xl border border-dashed border-white/10 p-6 text-center">
          <p className="text-sm text-[#A6B7AA]">
            No notes recorded for this case yet.
          </p>
        </div>
      )}

      {notes.length > 0 && (
        <div className="mt-6 space-y-3">
          {notes.map((item) => (
            <article
              key={item.id}
              className="rounded-xl border border-white/5 bg-[#111A18] p-4"
            >
              <p className="text-sm text-white whitespace-pre-wrap leading-relaxed">
                {item.note}
              </p>
              <div className="flex justify-between items-center mt-4 pt-3 border-t border-white/5">
                <span className="text-xs text-[#82966C]">Recorded observation</span>
                <span className="text-xs text-[#A6B7AA]">{item.created_at}</span>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
