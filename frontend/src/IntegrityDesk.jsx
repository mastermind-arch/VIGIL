import { useState, useEffect } from "react";
import API from "./api";
import {
  ShieldCheck,
  ShieldAlert,
  Loader2,
  Fingerprint,
  History,
  RefreshCw,
} from "lucide-react";

export default function IntegrityDesk() {
  const [filename, setFilename] = useState("integrity_test.txt");
  const [expectedHash, setExpectedHash] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [history, setHistory] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(false);

  const loadHistory = async () => {
    setHistoryLoading(true);
    try {
      const response = await API.get("/integrity/history");
      setHistory(response.data);
    } catch (err) {
      console.error("Could not load verification history", err);
    } finally {
      setHistoryLoading(false);
    }
  };

  useEffect(() => {
    loadHistory();
  }, []);

  const verifyFile = async () => {
    setLoading(true);
    setResult(null);
    setError("");

    try {
      const response = await API.post("/integrity/verify", {
        filename,
        expected_hash: expectedHash.trim(),
      });
      setResult(response.data);
      await loadHistory();
    } catch (err) {
      setError(
        err.response?.data?.detail ||
        "Verification failed. Please check the filename and hash."
      );
      await loadHistory();
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (timestamp) => {
    try {
      return new Date(timestamp).toLocaleString();
    } catch {
      return timestamp;
    }
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-white/10 bg-[#1C342B] p-6">
        <div className="mb-5 flex items-center gap-3">
          <div className="rounded-xl bg-[#D6A342]/10 p-3">
            <Fingerprint size={24} className="text-[#D6A342]" />
          </div>
          <div>
            <h2 className="text-xl font-semibold text-[#E8EDE8]">
              Integrity Verification
            </h2>
            <p className="text-sm text-[#A6B7AA]">
              SHA-256 hash comparison
            </p>
          </div>
        </div>

        <div className="space-y-4">
          <div>
            <label className="mb-2 block text-sm text-[#A6B7AA]">
              Test filename
            </label>
            <input
              value={filename}
              onChange={(e) => setFilename(e.target.value)}
              placeholder="integrity_test.txt"
              className="w-full rounded-xl border border-white/10 bg-[#111A18] px-4 py-3 text-[#E8EDE8] outline-none focus:border-[#D6A342]"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm text-[#A6B7AA]">
              Expected SHA-256 hash
            </label>
            <textarea
              value={expectedHash}
              onChange={(e) => setExpectedHash(e.target.value)}
              placeholder="Paste the expected SHA-256 hash here..."
              rows={3}
              className="w-full resize-none rounded-xl border border-white/10 bg-[#111A18] px-4 py-3 font-mono text-sm text-[#E8EDE8] outline-none focus:border-[#D6A342]"
            />
          </div>

          <button
            onClick={verifyFile}
            disabled={loading || !filename.trim() || !expectedHash.trim()}
            className="flex items-center justify-center gap-2 rounded-xl bg-[#D6A342] px-5 py-3 font-semibold text-[#111A18] transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading ? (
              <>
                <Loader2 size={18} className="animate-spin" />
                Verifying...
              </>
            ) : (
              <>
                <ShieldCheck size={18} />
                Verify Integrity
              </>
            )}
          </button>
        </div>
      </div>

      {error && (
        <div className="rounded-2xl border border-red-400/20 bg-red-400/5 p-5 text-red-300">
          <div className="flex items-center gap-2 font-semibold">
            <ShieldAlert size={20} />
            Verification Error
          </div>
          <p className="mt-2 text-sm">{String(error)}</p>
        </div>
      )}

      {result && (
        <div
          className={`rounded-2xl border p-6 ${
            result.verified
              ? "border-emerald-400/20 bg-emerald-400/5"
              : "border-amber-400/20 bg-amber-400/5"
          }`}
        >
          <div className="mb-4 flex items-center gap-3">
            {result.verified ? (
              <ShieldCheck size={28} className="text-emerald-400" />
            ) : (
              <ShieldAlert size={28} className="text-amber-400" />
            )}

            <div>
              <h3 className="font-semibold text-[#E8EDE8]">
                {result.verified ? "Integrity Verified" : "Hash Mismatch"}
              </h3>
              <p className="text-sm text-[#A6B7AA]">{result.message}</p>
            </div>
          </div>

          <div className="space-y-3">
            <div>
              <p className="mb-1 text-xs text-[#A6B7AA]">Filename</p>
              <p className="text-sm text-[#E8EDE8]">{result.filename}</p>
            </div>

            <div>
              <p className="mb-1 text-xs text-[#A6B7AA]">Calculated SHA-256</p>
              <div className="break-all rounded-xl bg-[#111A18] p-4 font-mono text-xs text-[#E8EDE8]">
                {result.actual_sha256}
              </div>
            </div>

            <div className="flex items-center gap-2 text-sm">
              <span className="text-[#A6B7AA]">Result:</span>
              <span
                className={`font-semibold ${
                  result.verified ? "text-emerald-400" : "text-amber-400"
                }`}
              >
                {result.verified ? "HASH MATCH" : "HASH MISMATCH"}
              </span>
            </div>
          </div>
        </div>
      )}

      <div className="rounded-2xl border border-white/10 bg-[#1C342B] p-6">
        <div className="mb-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-[#D6A342]/10 p-3">
              <History size={22} className="text-[#D6A342]" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-[#E8EDE8]">
                Verification History
              </h2>
              <p className="text-sm text-[#A6B7AA]">
                Recorded verification attempts
              </p>
            </div>
          </div>

          <button
            onClick={loadHistory}
            disabled={historyLoading}
            className="rounded-xl border border-white/10 p-3 text-[#A6B7AA] transition hover:bg-white/5 hover:text-white disabled:opacity-50"
            title="Refresh history"
          >
            <RefreshCw
              size={18}
              className={historyLoading ? "animate-spin" : ""}
            />
          </button>
        </div>

        {historyLoading && history.length === 0 ? (
          <div className="flex items-center gap-2 py-8 text-sm text-[#A6B7AA]">
            <Loader2 size={18} className="animate-spin" />
            Loading history...
          </div>
        ) : history.length === 0 ? (
          <p className="py-6 text-sm text-[#A6B7AA]">
            No verification records available.
          </p>
        ) : (
          <div className="space-y-4">
            {[...history].reverse().map((entry, index) => (
              <div
                key={`${entry.timestamp}-${index}`}
                className="rounded-xl border border-white/10 bg-[#111A18] p-4"
              >
                <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    {entry.verified ? (
                      <ShieldCheck size={19} className="text-emerald-400" />
                    ) : (
                      <ShieldAlert size={19} className="text-amber-400" />
                    )}
                    <span
                      className={`text-sm font-semibold ${
                        entry.verified
                          ? "text-emerald-400"
                          : "text-amber-400"
                      }`}
                    >
                      {entry.verified ? "HASH MATCH" : "HASH MISMATCH"}
                    </span>
                  </div>

                  <span className="text-xs text-[#82966C]">
                    {formatDate(entry.timestamp)}
                  </span>
                </div>

                <p className="mb-3 text-sm font-medium text-[#E8EDE8]">
                  {entry.filename}
                </p>

                <div className="space-y-3">
                  <div>
                    <p className="mb-1 text-xs text-[#A6B7AA]">
                      Calculated SHA-256
                    </p>
                    <div className="break-all rounded-lg bg-[#26312E] p-3 font-mono text-xs text-[#E8EDE8]">
                      {entry.actual_sha256}
                    </div>
                  </div>

                  <div>
                    <p className="mb-1 text-xs text-[#A6B7AA]">
                      Expected SHA-256
                    </p>
                    <div className="break-all rounded-lg bg-[#26312E] p-3 font-mono text-xs text-[#A6B7AA]">
                      {entry.expected_sha256}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <p className="text-xs text-[#82966C]">
        Demo mode: verification is restricted to files within VIGIL's permitted
        data directory. History is demonstration data and is not a tamper-proof
        audit record. Use synthetic test files only.
      </p>
    </div>
  );
}
