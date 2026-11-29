import { useEffect, useState } from "react";
import {
  Shield, LayoutDashboard, BriefcaseBusiness, ClipboardList, Database,
  Network, Clock3, Fingerprint, History, FileText, Settings, Search,
  Bell, ChevronDown, ArrowUpRight, AlertTriangle, CheckCircle2,
  Activity, Users, CircleDot
} from "lucide-react";
import { getEvidence, getCases, createCase, getCaseEvidence, getEvidenceAudit, getIntegrityHistory, getCaseActivity } from "./api";
import EvidenceRegistry from "./EvidenceRegistry";
import EvidenceMapPanel from "./EvidenceMapPanel";
import IntegrityDesk from "./IntegrityDesk";
import CaseNotesPanel from "./CaseNotesPanel";

const navigation = [
  { icon: LayoutDashboard, label: "Command Center" },
  { icon: BriefcaseBusiness, label: "Cases" },
  { icon: ClipboardList, label: "Task Desk" },
  { icon: Database, label: "Evidence Registry" },
  { icon: Network, label: "Evidence Map" },
  { icon: Clock3, label: "Timeline" },
  { icon: Fingerprint, label: "Integrity Desk" },
  { icon: History, label: "Audit Trail" },
  { icon: FileText, label: "Reports" },
  { icon: Settings, label: "Administration" },
];

function App() {
  const [evidence, setEvidence] = useState([]);
  const [cases, setCases] = useState([]);
  const [caseOverviewData, setCaseOverviewData] = useState({});
  const [dashboardActivity, setDashboardActivity] = useState([]);
  const [reportCaseId, setReportCaseId] = useState("");
  const [reportEvidence, setReportEvidence] = useState([]);
  const [reportActivity, setReportActivity] = useState([]);
  const [reportLoading, setReportLoading] = useState(false);

  useEffect(() => {
    const loadReportData = async () => {
      if (!reportCaseId) {
        setReportEvidence([]);
        setReportActivity([]);
        return;
      }

      setReportLoading(true);
      try {
        const evidenceData = await getCaseEvidence(reportCaseId);
        const activityData = await getCaseActivity(reportCaseId);
        setReportEvidence(evidenceData);
        setReportActivity(activityData);
      } catch {
        setReportEvidence([]);
        setReportActivity([]);
      } finally {
        setReportLoading(false);
      }
    };

    loadReportData();
  }, [reportCaseId]);
  const [showCaseForm, setShowCaseForm] = useState(false);
  const [newCaseId, setNewCaseId] = useState("");
  const [newCaseTitle, setNewCaseTitle] = useState("");
  const [newCaseDescription, setNewCaseDescription] = useState("");
  const [caseMessage, setCaseMessage] = useState("");
const [selectedCaseId, setSelectedCaseId] = useState("");
const [caseEvidence, setCaseEvidence] = useState([]);
const [caseEvidenceLoading, setCaseEvidenceLoading] = useState(false);
const [caseEvidenceMessage, setCaseEvidenceMessage] = useState("");
const [caseActivity, setCaseActivity] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activePage, setActivePage] = useState("Command Center");
  const [openedCase, setOpenedCase] = useState(null);
  const [caseAudits, setCaseAudits] = useState({});
  const [integrityHistory, setIntegrityHistory] = useState([]);

  useEffect(() => {
    const loadEvidence = async () => {
      try {
        const data = await getEvidence();
        const caseData = await getCases();
        setEvidence(data);
        setCases(caseData);
        setError("");
      } catch {
        setError("Unable to load evidence from the backend.");
      } finally {
        setLoading(false);
      }
    };
    loadEvidence();
  }, []);

  const loadCaseEvidence = async (caseId) => {
    if (!caseId) {
      setCaseEvidence([]);
      setCaseAudits({});
      setCaseActivity([]);
      return;
    }

    setCaseEvidenceLoading(true);
    setCaseEvidenceMessage("");

    try {
      const data = await getCaseEvidence(caseId);
      setCaseEvidence(data);

      const activity = await getCaseActivity(caseId);
      setCaseActivity(activity);

      const auditResults = await Promise.all(
        data.map(async (item) => {
          try {
            const audit = await getEvidenceAudit(item.evidence_id);
            return [item.evidence_id, audit];
          } catch {
            return [item.evidence_id, []];
          }
        })
      );

      setCaseAudits(Object.fromEntries(auditResults));
    } catch (err) {
      setCaseEvidence([]);
      setCaseAudits({});
      setCaseActivity([]);
      setCaseEvidenceMessage("Unable to load linked evidence.");
    } finally {
      setCaseEvidenceLoading(false);
    }
  };

  const handleLinkEvidence = async (evidenceId) => {
    if (!selectedCaseId) return;

    setCaseEvidenceMessage("");

    try {
      const { linkEvidenceToCase } = await import("./api");
      await linkEvidenceToCase(selectedCaseId, evidenceId);
      setCaseEvidenceMessage("Evidence linked successfully.");
      await loadCaseEvidence(selectedCaseId);
    } catch (err) {
      setCaseEvidenceMessage(
        err?.response?.data?.detail || "Unable to link evidence."
      );
    }
  };

  const handleCreateCase = async (event) => {
    event.preventDefault();
    setCaseMessage("");

    if (!newCaseId.trim() || !newCaseTitle.trim()) {
      setCaseMessage("Case ID and title are required.");
      return;
    }

    try {
      await createCase({
        case_id: newCaseId.trim(),
        title: newCaseTitle.trim(),
        description: newCaseDescription.trim(),
        status: "open",
      });

      const refreshedCases = await getCases();
      setCases(refreshedCases);
      setNewCaseId("");
      setNewCaseTitle("");
      setNewCaseDescription("");
      setShowCaseForm(false);
      setCaseMessage("Case created successfully.");
    } catch (error) {
      setCaseMessage(
        error?.response?.data?.detail || "Unable to create case."
      );
    }
  };

  useEffect(() => {
    const loadOverview = async () => {
      if (!cases.length) {
        setCaseOverviewData({});
        return;
      }

      try {
        const results = await Promise.all(
          cases.map(async (caseItem) => {
            const linked = await getCaseEvidence(caseItem.case_id);
            return [caseItem.case_id, {
              total: linked.length,
              pending: linked.filter((item) => item.preservation_status === "pending").length,
              requested: linked.filter((item) => item.preservation_status === "requested").length,
              preserved: linked.filter((item) => item.preservation_status === "preserved").length,
            }];
          })
        );
        setCaseOverviewData(Object.fromEntries(results));
      } catch {
        setCaseOverviewData({});
      }
    };

    loadOverview();
  }, [cases]);
  useEffect(() => {
    const loadDashboardActivity = async () => {
      if (!cases.length) {
        setDashboardActivity([]);
        return;
      }

      try {
        const results = await Promise.all(
          cases.map(async (caseItem) => {
            try {
              const activity = await getCaseActivity(caseItem.case_id);
              return activity.map((entry) => ({
                ...entry,
                case_id: caseItem.case_id,
                case_title: caseItem.title,
              }));
            } catch {
              return [];
            }
          })
        );

        const combined = results.flat().sort(
          (a, b) => new Date(b.timestamp) - new Date(a.timestamp)
        );

        setDashboardActivity(combined.slice(0, 5));
      } catch {
        setDashboardActivity([]);
      }
    };

    loadDashboardActivity();
  }, [cases]);
  const pendingCount = evidence.filter(
    (item) => item.preservation_status === "pending"
  ).length;

  const requestedCount = evidence.filter(
    (item) => item.preservation_status === "requested"
  ).length;

  const highPriorityCount = evidence.filter(
    (item) => item.priority === "high"
  ).length;

  const metrics = [
    { title: "Active Cases", value: cases.length, subtitle: "Live cases from database", icon: BriefcaseBusiness },
    { title: "Evidence Records", value: loading ? "..." : evidence.length, subtitle: "Live records from database", icon: Database },
    { title: "Open Tasks", value: "0", subtitle: "Task module not connected", icon: ClipboardList },
    { title: "Pending Preservation", value: loading ? "..." : pendingCount, subtitle: "Records awaiting action", icon: CheckCircle2 },
  ];

  return (
    <div className="min-h-screen bg-[#111A18] text-[#E8EDE8] flex">
      <aside className="w-64 shrink-0 border-r border-white/10 bg-[#17221E] p-5 flex flex-col">
        <div className="flex items-center gap-3 mb-9">
          <div className="h-10 w-10 rounded-xl bg-[#D6A342] flex items-center justify-center text-[#111A18]">
            <Shield size={22} />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-wider">VIGIL</h1>
            <p className="text-xs text-[#A6B7AA]">Evidence Workflow</p>
          </div>
        </div>

        <p className="text-xs uppercase tracking-widest text-[#82966C] mb-4">Workspace</p>
        <nav className="space-y-1.5">
          {navigation.map(({ icon: Icon, label }) => (
            <button
              key={label}
              onClick={() => setActivePage(label)}
              className={`w-full text-left flex items-center gap-3 rounded-xl px-3 py-3 text-sm transition ${
                activePage === label
                  ? "bg-[#284438] text-white"
                  : "text-[#A6B7AA] hover:bg-white/5 hover:text-white"
              }`}
            >
              <Icon size={18} />
              {label}
            </button>
          ))}
        </nav>

        <div className="mt-auto pt-8">
          <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
            <div className="flex items-center gap-2 text-[#D6A342]">
              <Shield size={16} />
              <p className="text-sm font-medium">Demo Workspace</p>
            </div>
            <p className="text-xs text-[#A6B7AA] mt-2 leading-5">
              Synthetic data only. Human review is essential.
            </p>
          </div>
        </div>
      </aside>

      <main className="flex-1 min-w-0">
        <header className="h-[76px] border-b border-white/10 flex items-center justify-between px-8">
          <div>
            <h2 className="text-base font-semibold">{activePage}</h2>
            <p className="text-xs text-[#A6B7AA] mt-1">Operational workspace</p>
          </div>
          <div className="flex items-center gap-5">
            <button className="text-[#A6B7AA] hover:text-white"><Search size={19}/></button>
            <button className="text-[#A6B7AA] hover:text-white"><Bell size={19}/></button>
            <div className="flex items-center gap-3 border-l border-white/10 pl-5">
              <div className="h-9 w-9 rounded-full bg-[#284438] flex items-center justify-center text-sm font-semibold">V</div>
              <div>
                <p className="text-sm font-medium">VIGIL Operator</p>
                <p className="text-xs text-[#A6B7AA]">Demo workspace</p>
              </div>
              <ChevronDown size={16}/>
            </div>
          </div>
        </header>

        {activePage === "Integrity Desk" ? (
          <div className="p-8 max-w-[1700px] mx-auto">
            <IntegrityDesk />
          </div>
        ) : activePage === "Evidence Registry" ? (
          <div className="p-8 max-w-[1700px] mx-auto">
            {error && <p className="text-red-300 mb-4">{error}</p>}
            <EvidenceRegistry evidence={evidence} loading={loading} />
          </div>
        ) : activePage === "Evidence Map" ? (
          <div className="p-8 max-w-[1700px] mx-auto">
            <EvidenceMapPanel />
          </div>
        ) : activePage === "Command Center" ? (
          <div className="p-8 max-w-[1700px] mx-auto">
            <div className="flex flex-wrap justify-between items-end gap-4 mb-7">
              <div>
                <div className="flex items-center gap-2 text-[#D6A342] text-xs font-semibold tracking-widest">
                  <Activity size={15}/> OPERATIONS
                </div>
                <h3 className="text-3xl font-semibold mt-3">Command Center</h3>
                <p className="text-sm text-[#A6B7AA] mt-2">Overview of recorded activity and workflow status.</p>
              </div>
              <span className="text-xs border border-[#D6A342]/30 bg-[#D6A342]/10 text-[#D6A342] px-3 py-2 rounded-lg">
                SYNTHETIC DEMO DATA
              </span>
            </div>

            {error && (
              <div className="rounded-xl border border-red-400/20 bg-red-400/5 p-4 text-sm text-red-300 mb-5">
                {error} Check whether the backend server is running.
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
              {metrics.map(({ title, value, subtitle, icon: Icon }) => (
                <div key={title} className="rounded-2xl border border-white/10 bg-[#1C2924] p-5 hover:border-[#D6A342]/30 transition">
                  <div className="flex justify-between items-start">
                    <p className="text-sm text-[#A6B7AA]">{title}</p>
                    <Icon size={19} className="text-[#D6A342]"/>
                  </div>
                  <h4 className="text-3xl font-semibold mt-5">{value}</h4>
                  <p className="text-xs text-[#82966C] mt-2">{subtitle}</p>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 2xl:grid-cols-3 gap-5 mt-6">
              <section className="2xl:col-span-2 rounded-2xl border border-white/10 bg-[#1C2924] overflow-hidden">
                <div className="p-6 flex justify-between items-center border-b border-white/10">
                  <div>
                    <h4 className="font-semibold">Case Overview</h4>
                    <p className="text-xs text-[#A6B7AA] mt-1">Registered case workspace</p>
                  </div>
                  <button className="text-xs text-[#D6A342] flex items-center gap-1">View workspace <ArrowUpRight size={14}/></button>
                </div>
                <div className="p-6 border-b border-white/5">
                  {cases.length === 0 ? (
                    <div className="py-8 text-center">
                      <BriefcaseBusiness size={30} className="mx-auto text-[#82966C]"/>
                      <p className="text-sm font-medium mt-4">No cases registered yet</p>
                      <p className="text-xs text-[#A6B7AA] mt-2">Cases will appear here after they are recorded.</p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {cases.slice(0, 5).map((caseItem) => {
                        const overview = caseOverviewData[caseItem.case_id];
                        return (
                          <div key={caseItem.case_id} className="rounded-xl border border-white/5 bg-white/[0.02] p-4">
                            <div className="flex flex-wrap items-start justify-between gap-4">
                              <div className="min-w-0">
                                <p className="text-xs text-[#D6A342] font-medium">{caseItem.case_id}</p>
                                <p className="text-sm font-medium mt-1">{caseItem.title}</p>
                                <p className="text-xs text-[#A6B7AA] mt-1">{caseItem.description}</p>
                              </div>
                              <div className="flex items-center gap-3">
                                <span className="px-3 py-1 h-fit rounded-full border border-[#82966C]/30 text-xs text-[#A6B7AA]">{caseItem.status}</span>
                                <button
                                  onClick={() => {
                                    setOpenedCase(caseItem);
                                    loadCaseEvidence(caseItem.case_id);
                                  }}
                                  className="px-3 py-1.5 rounded-lg bg-[#D6A342]/10 border border-[#D6A342]/30 text-[#D6A342] text-xs hover:bg-[#D6A342]/20"
                                >
                                  Open Case
                                </button>
                              </div>
                            </div>
                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-4">
                              {[
                                ["Linked Evidence", overview?.total ?? "..."],
                                ["Pending", overview?.pending ?? "..."],
                                ["Requested", overview?.requested ?? "..."],
                                ["Preserved", overview?.preserved ?? "..."],
                              ].map(([label, value]) => (
                                <div key={label} className="rounded-lg bg-[#111A18] border border-white/5 p-3">
                                  <p className="text-[11px] text-[#A6B7AA]">{label}</p>
                                  <p className="text-lg font-semibold mt-1">{value}</p>
                                </div>
                              ))}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
                <div className="p-4 text-xs text-[#82966C]">{cases.length} case(s) loaded from the database.</div>
              </section>

              <section className="rounded-2xl border border-white/10 bg-[#1C2924] p-6">
                <div className="flex items-center gap-2">
                  <AlertTriangle size={18} className="text-[#D6A342]"/>
                  <h4 className="font-semibold">Review & Follow-ups</h4>
                </div>
                <div className="mt-5 space-y-3">
                  <div className="rounded-xl border border-[#D6A342]/20 bg-[#D6A342]/5 p-4">
                    <div className="flex justify-between items-center">
                      <p className="text-sm font-medium">Pending Preservation</p>
                      <CircleDot size={15} className="text-[#D6A342]"/>
                    </div>
                    <p className="text-xs text-[#A6B7AA] mt-2">{loading ? "Loading..." : `${pendingCount} records pending`}</p>
                  </div>
                  <div className="rounded-xl border border-white/5 bg-white/[0.03] p-4">
                    <p className="text-sm font-medium">Preservation Requested</p>
                    <p className="text-xs text-[#A6B7AA] mt-2">{loading ? "Loading..." : `${requestedCount} records`}</p>
                  </div>
                  <div className="rounded-xl border border-white/5 bg-white/[0.03] p-4">
                    <p className="text-sm font-medium">High Priority Records</p>
                    <p className="text-xs text-[#A6B7AA] mt-2">{loading ? "Loading..." : `${highPriorityCount} records`}</p>
                  </div>
                </div>
              </section>
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-2 gap-5 mt-6">
              <section className="rounded-2xl border border-white/10 bg-[#1C2924] p-6">
                <div className="flex items-center justify-between">
                  <h4 className="font-semibold">Recent Evidence Records</h4>
                  <History size={18} className="text-[#D6A342]"/>
                </div>
                <div className="mt-5 space-y-4">
                  {loading ? (
                    <p className="text-sm text-[#A6B7AA]">Loading records...</p>
                  ) : evidence.length === 0 ? (
                    <p className="text-sm text-[#A6B7AA]">No evidence records available.</p>
                  ) : evidence.slice(-5).reverse().map((item) => (
                    <div key={item.evidence_id} className="flex gap-4 items-start border-b border-white/5 pb-4 last:border-0">
                      <div className="mt-1 h-2 w-2 rounded-full bg-[#D6A342]"/>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium">{item.evidence_id}</p>
                        <p className="text-xs text-[#A6B7AA] mt-1">{item.evidence_type} Ã‚Â· {item.description}</p>
                      </div>
                      <span className="text-xs text-[#82966C] shrink-0">{item.preservation_status}</span>
                    </div>
                  ))}
                </div>
              </section>

                            <section className="rounded-2xl border border-white/10 bg-[#1C2924] p-6">
                <div className="flex items-center justify-between">
                  <h4 className="font-semibold">Recent Activity</h4>
                  <Activity size={18} className="text-[#D6A342]"/>
                </div>
                <div className="mt-5 space-y-4">
                  {dashboardActivity.length === 0 ? (
                    <p className="text-sm text-[#A6B7AA]">No recent activity recorded.</p>
                  ) : dashboardActivity.map((entry, index) => (
                    <div key={`${entry.evidence_id}-${entry.timestamp}-${index}`} className="border-b border-white/5 pb-4 last:border-0">
                      <div className="flex items-start gap-3">
                        <div className="mt-1 h-2 w-2 rounded-full bg-[#D6A342] shrink-0"/>
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-medium">{entry.action || "Activity recorded"}</p>
                          <p className="text-xs text-[#A6B7AA] mt-1">{entry.details || "No details available."}</p>
                          <p className="text-xs text-[#D6A342] mt-2">{entry.evidence_id} · {entry.case_id}</p>
                          <p className="text-[10px] text-[#82966C] mt-1">{entry.timestamp || "Timestamp unavailable"}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            </div>

            <section className="rounded-2xl border border-white/10 bg-[#1C2924] p-6 mt-6">
              <h4 className="font-semibold">Operational Principles</h4>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-5">
                {[
                  ["Traceability", "Documented actions and record history."],
                  ["Integrity", "Integrity verification with recorded results."],
                  ["Human Review", "Workflow indicators do not replace judgement."],
                ].map(([title, desc]) => (
                  <div key={title} className="rounded-xl border border-white/10 p-4">
                    <p className="text-[#D6A342] text-sm font-medium">{title}</p>
                    <p className="text-sm text-[#A6B7AA] mt-2">{desc}</p>
                  </div>
                ))}
              </div>
            </section>
          </div>
         ) : activePage === "Cases" ? (
          openedCase ? (
            <div className="p-8 max-w-[1700px] mx-auto">
              <button
                onClick={() => setOpenedCase(null)}
                className="mb-6 px-4 py-2 rounded-lg border border-white/10 text-sm text-[#A6B7AA] hover:bg-white/5"
              >
                â† Back to Cases
              </button>

              <section className="rounded-2xl border border-white/10 bg-[#1C2924] p-6 mb-6">
                <div className="flex flex-wrap justify-between gap-4">
                  <div>
                    <p className="text-xs tracking-widest text-[#D6A342]">CASE DETAIL</p>
                    <h2 className="text-2xl font-semibold mt-2">{openedCase.title}</h2>
                    <p className="text-sm text-[#A6B7AA] mt-2">{openedCase.case_id}</p>
                  </div>
                  <span className="px-3 py-2 h-fit rounded-full border border-[#82966C]/30 text-sm text-[#A6B7AA]">
                    {openedCase.status}
                  </span>
                </div>
                <p className="text-sm text-[#A6B7AA] mt-6">
                  {openedCase.description || "No description provided."}
                </p>
                <p className="text-xs text-[#82966C] mt-4">
                  Created: {openedCase.created_at}
                </p>
              </section>

              <section className="rounded-2xl border border-white/10 bg-[#1C2924] p-6">
                <h3 className="font-semibold mb-6">Linked Evidence</h3>

                {caseEvidenceLoading ? (
                  <p className="text-sm text-[#A6B7AA]">Loading linked evidence...</p>
                ) : caseEvidenceMessage ? (
                  <p className="text-sm text-red-300">{caseEvidenceMessage}</p>
                ) : caseEvidence.length === 0 ? (
                  <p className="text-sm text-[#A6B7AA]">No evidence linked to this case yet.</p>
                ) : (
                  <div className="space-y-4">
                    {caseEvidence.map((item, index) => (
                      <div key={`${item.evidence_id}-${index}`} className="rounded-xl border border-white/10 p-5">
                        <p className="text-xs text-[#D6A342] font-medium">{item.evidence_id}</p>
                        <h4 className="font-medium mt-2">{item.evidence_type || "Evidence record"}</h4>
                        <p className="text-sm text-[#A6B7AA] mt-3">{item.description || "No description."}</p>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-4 text-xs">
                          <p><span className="text-[#82966C]">Source:</span> {item.source || "Not specified"}</p>
                          <p><span className="text-[#82966C]">Priority:</span> {item.priority || "Not assessed"}</p>
                          <p><span className="text-[#82966C]">Preservation:</span> {item.preservation_status || "Unknown"}</p>
                          <p><span className="text-[#82966C]">Linked:</span> {item.linked_at || "Unknown"}</p>
                        </div>
                        <div className="mt-5 border-t border-white/10 pt-4">
                          <h5 className="text-sm font-medium text-[#D6A342] mb-3">Audit History</h5>
                          {(caseAudits[item.evidence_id] || []).length === 0 ? (
                            <p className="text-xs text-[#A6B7AA]">No audit records available.</p>
                          ) : (
                            <div className="space-y-3">
                              {caseAudits[item.evidence_id].map((entry, auditIndex) => (
                                <div key={auditIndex} className="rounded-lg bg-[#111A18] p-3 border border-white/5">
                                  <p className="text-xs text-[#D6A342]">{entry.action || "Action"}</p>
                                  <p className="text-xs text-[#A6B7AA] mt-1">{entry.details || "No details recorded."}</p>
                                  <p className="text-[10px] text-[#82966C] mt-2">{entry.timestamp || "Timestamp unavailable"}</p>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>

              <section className="rounded-2xl border border-white/10 bg-[#1C2924] p-6 mt-6">
                <div className="flex items-center gap-3 mb-6">
                  <Activity size={18} className="text-[#D6A342]" />
                  <h3 className="font-semibold">Case Activity Timeline</h3>
                </div>

                {caseEvidenceLoading ? (
                  <p className="text-sm text-[#A6B7AA]">Loading case activity...</p>
                ) : caseActivity.length === 0 ? (
                  <p className="text-sm text-[#A6B7AA]">No recorded activity for this case yet.</p>
                ) : (
                  <div className="relative border-l border-[#D6A342]/30 ml-2 space-y-6">
                    {caseActivity.map((entry, index) => (
                      <div key={`${entry.evidence_id}-${entry.timestamp}-${index}`} className="relative pl-6">
                        <div className="absolute -left-[5px] top-1.5 h-2.5 w-2.5 rounded-full bg-[#D6A342]" />
                        <div className="rounded-xl border border-white/5 bg-[#111A18] p-4">
                          <div className="flex flex-wrap justify-between gap-2">
                            <span className="text-xs font-medium text-[#D6A342]">{entry.action || "Activity"}</span>
                            <span className="text-xs text-[#82966C]">{entry.timestamp || "Timestamp unavailable"}</span>
                          </div>
                          <p className="text-sm text-white mt-2">{entry.details || "No details recorded."}</p>
                          <p className="text-xs text-[#A6B7AA] mt-3">Evidence: {entry.evidence_id}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>

              <CaseNotesPanel caseId={openedCase.case_id} />
            </div>
          ) : (

          <div className="p-8 max-w-[1700px] mx-auto">
            <div className="flex flex-wrap justify-between items-center gap-4 mb-8">
              <div>
                <h2 className="text-2xl font-semibold">Case Management</h2>
                <p className="text-sm text-[#A6B7AA] mt-2">Manage registered demonstration cases.</p>
              </div>
              <button
                onClick={() => setActivePage("Command Center")}
                className="px-4 py-2 rounded-xl border border-white/10 text-sm hover:bg-white/5"
              >
                Back to Command Center
              </button>
            </div>

            <section className="rounded-2xl border border-white/10 bg-[#1C2924] p-6 mb-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h3 className="font-semibold">Create New Case</h3>
                  <p className="text-xs text-[#A6B7AA] mt-1">Register a synthetic demonstration case.</p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowCaseForm((value) => !value)}
                  className="px-4 py-2 rounded-xl bg-[#D6A342] text-[#111A18] text-sm font-medium"
                >
                  {showCaseForm ? "Cancel" : "+ Create Case"}
                </button>
              </div>

              {showCaseForm && (
                <form onSubmit={handleCreateCase} className="mt-6 space-y-4">
                  <div>
                    <label className="block text-xs text-[#A6B7AA] mb-2">Case ID</label>
                    <input
                      value={newCaseId}
                      onChange={(event) => setNewCaseId(event.target.value)}
                      placeholder="e.g. VIGIL-DEMO-002"
                      className="w-full rounded-xl bg-[#111A18] border border-white/10 px-4 py-3 text-sm outline-none focus:border-[#D6A342]"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[#A6B7AA] mb-2">Case Title</label>
                    <input
                      value={newCaseTitle}
                      onChange={(event) => setNewCaseTitle(event.target.value)}
                      placeholder="Enter case title"
                      className="w-full rounded-xl bg-[#111A18] border border-white/10 px-4 py-3 text-sm outline-none focus:border-[#D6A342]"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[#A6B7AA] mb-2">Description</label>
                    <textarea
                      value={newCaseDescription}
                      onChange={(event) => setNewCaseDescription(event.target.value)}
                      placeholder="Describe the synthetic demonstration case"
                      rows={3}
                      className="w-full rounded-xl bg-[#111A18] border border-white/10 px-4 py-3 text-sm outline-none focus:border-[#D6A342]"
                    />
                  </div>
                  <button
                    type="submit"
                    className="px-5 py-3 rounded-xl bg-[#D6A342] text-[#111A18] text-sm font-semibold"
                  >
                    Save Case
                  </button>
                </form>
              )}

              {caseMessage && (
                <p className="text-sm text-[#D6A342] mt-4">{caseMessage}</p>
              )}
            </section>

            <section className="rounded-2xl border border-white/10 bg-[#1C2924] p-6 mb-6">
              <h3 className="font-semibold mb-5">Case Evidence Association</h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-[#A6B7AA] mb-2">Select Case</label>
                  <select
                    value={selectedCaseId}
                    onChange={(event) => {
                      const caseId = event.target.value;
                      setSelectedCaseId(caseId);
                      loadCaseEvidence(caseId);
                    }}
                    className="w-full rounded-xl bg-[#111A18] border border-white/10 px-4 py-3 text-sm"
                  >
                    <option value="">Choose a case...</option>
                    {cases.map((caseItem) => (
                      <option key={caseItem.case_id} value={caseItem.case_id}>
                        {caseItem.case_id} â€” {caseItem.title}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs text-[#A6B7AA] mb-2">Select Evidence</label>
                  <select
                    id="case-evidence-select"
                    className="w-full rounded-xl bg-[#111A18] border border-white/10 px-4 py-3 text-sm"
                    defaultValue=""
                    disabled={!selectedCaseId || evidence.length === 0}
                  >
                    <option value="">Choose evidence...</option>
                    {evidence.map((item) => (
                      <option key={item.evidence_id} value={item.evidence_id}>
                        {item.evidence_id} â€” {item.evidence_type}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <button
                onClick={() => {
                  const select = document.getElementById("case-evidence-select");
                  if (select && select.value) handleLinkEvidence(select.value);
                }}
                disabled={!selectedCaseId || evidence.length === 0}
                className="mt-4 px-5 py-3 rounded-xl bg-[#D6A342] text-[#111A18] text-sm font-semibold disabled:opacity-40"
              >
                Link Evidence to Case
              </button>

              {caseEvidenceMessage && (
                <p className="text-sm text-[#D6A342] mt-3">{caseEvidenceMessage}</p>
              )}

              <div className="mt-6">
                <h4 className="text-sm font-medium mb-3">Linked Evidence</h4>
                {caseEvidenceLoading ? (
                  <p className="text-sm text-[#A6B7AA]">Loading linked evidence...</p>
                ) : !selectedCaseId ? (
                  <p className="text-sm text-[#A6B7AA]">Select a case to view its linked evidence.</p>
                ) : caseEvidence.length === 0 ? (
                  <p className="text-sm text-[#A6B7AA]">No evidence linked to this case yet.</p>
                ) : (
                  <div className="space-y-2">
                    {caseEvidence.map((item) => (
                      <div key={item.evidence_id} className="rounded-xl border border-white/10 bg-[#24332C] p-5 space-y-3">
                        <div className="flex items-center justify-between gap-3">
                          <span className="font-semibold text-[#D6A342]">{item.evidence_id}</span>
                          <span className="text-xs text-[#82966C]">{item.linked_at}</span>
                        </div>
                        <div className="text-sm text-white/80">
                          <p><strong>Type:</strong> {item.evidence_type || "N/A"}</p>
                          <p><strong>Description:</strong> {item.description || "N/A"}</p>
                          <p><strong>Source:</strong> {item.source || "N/A"}</p>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          <span className="rounded-lg bg-white/5 px-3 py-1 text-xs">Status: {item.preservation_status || "N/A"}</span>
                          <span className="rounded-lg bg-white/5 px-3 py-1 text-xs">Priority: {item.priority || "N/A"}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </section>
            <section className="rounded-2xl border border-white/10 bg-[#1C2924] p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="font-semibold">Registered Cases</h3>
                <span className="text-xs text-[#D6A342]">{cases.length} total</span>
              </div>

              {cases.length === 0 ? (
                <div className="text-center py-12">
                  <BriefcaseBusiness size={32} className="mx-auto text-[#82966C]"/>
                  <p className="mt-4 text-sm">No cases registered.</p>
                  <p className="text-xs text-[#A6B7AA] mt-2">Registered cases will appear here.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {cases.map((caseItem) => (
                    <div key={caseItem.case_id} className="rounded-xl border border-white/10 p-5">
                      <div className="flex flex-wrap justify-between gap-4">
                        <div>
                          <p className="text-xs text-[#D6A342] font-medium">{caseItem.case_id}</p>
                          <h4 className="font-medium mt-2">{caseItem.title}</h4>
                        </div>
                        <span className="px-3 py-1 h-fit rounded-full border border-[#82966C]/30 text-xs text-[#A6B7AA]">
                          {caseItem.status}
                        </span>
                      </div>
                      <p className="text-sm text-[#A6B7AA] mt-4">{caseItem.description || "No description provided."}</p>
                      <p className="text-xs text-[#82966C] mt-4">Created: {caseItem.created_at}</p>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
          )
        ) : activePage === "Reports" ? (
          <div className="p-8 max-w-[1700px] mx-auto">
            <section className="rounded-2xl border border-white/10 bg-[#1C2924] p-6">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h3 className="text-lg font-semibold">Case Reports</h3>
                  <p className="text-sm text-[#A6B7AA] mt-1">Generate a report from registered synthetic case records.</p>
                </div>
                <FileText size={22} className="text-[#D6A342]"/>
              </div>

              <label className="block text-sm text-[#A6B7AA] mb-2">Select a case</label>
              <select
                value={reportCaseId}
                onChange={(e) => setReportCaseId(e.target.value)}
                className="w-full max-w-xl rounded-xl bg-[#111A18] border border-white/10 p-3 text-sm text-white"
              >
                <option value="">Choose a case...</option>
                {cases.map((caseItem) => (
                  <option key={caseItem.case_id} value={caseItem.case_id}>
                    {caseItem.case_id} — {caseItem.title}
                  </option>
                ))}
              </select>

              {!reportCaseId ? (
                <p className="text-sm text-[#A6B7AA] mt-6">Select a case to prepare its report.</p>
              ) : reportLoading ? (
                <p className="text-sm text-[#A6B7AA] mt-6">Loading report data...</p>
              ) : (
                (() => {
                  const selectedReportCase = cases.find((item) => item.case_id === reportCaseId);
                  const statusCounts = reportEvidence.reduce((acc, item) => {
                    const status = item.preservation_status || "unknown";
                    acc[status] = (acc[status] || 0) + 1;
                    return acc;
                  }, {});
                  return (
                    <div className="mt-6 space-y-6" id="vigil-report">
                      <div className="flex justify-end">
                        <button
                          onClick={() => window.print()}
                          className="px-4 py-2 rounded-lg bg-[#D6A342] text-[#17231D] text-sm font-medium"
                        >
                          Print / Save PDF
                        </button>
                      </div>
                      <div className="rounded-xl border border-white/10 bg-[#111A18] p-6 space-y-5">
                        <div className="border-b border-white/10 pb-4">
                          <p className="text-xs tracking-widest text-[#D6A342]">VIGIL · CASE REPORT</p>
                          <h2 className="text-2xl font-semibold mt-2">{selectedReportCase?.title || "Case Report"}</h2>
                          <p className="text-sm text-[#A6B7AA] mt-2">{reportCaseId}</p>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                          <div className="rounded-xl bg-white/5 p-4">
                            <p className="text-xs text-[#A6B7AA]">Case Status</p>
                            <p className="text-lg font-semibold mt-2">{selectedReportCase?.status || "N/A"}</p>
                          </div>
                          <div className="rounded-xl bg-white/5 p-4">
                            <p className="text-xs text-[#A6B7AA]">Linked Records</p>
                            <p className="text-lg font-semibold mt-2">{reportEvidence.length}</p>
                          </div>
                          <div className="rounded-xl bg-white/5 p-4">
                            <p className="text-xs text-[#A6B7AA]">Activity Entries</p>
                            <p className="text-lg font-semibold mt-2">{reportActivity.length}</p>
                          </div>
                        </div>
                        <section>
                          <h3 className="font-semibold">Case Information</h3>
                          <p className="text-sm text-[#A6B7AA] mt-3">{selectedReportCase?.description || "No description provided."}</p>
                          <p className="text-xs text-[#A6B7AA] mt-3">Created: {selectedReportCase?.created_at || "N/A"}</p>
                        </section>
                        <section>
                          <h3 className="font-semibold mb-3">Preservation Status Summary</h3>
                          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                            {Object.entries(statusCounts).map(([status, count]) => (
                              <div key={status} className="rounded-lg bg-white/5 p-3">
                                <p className="text-xs text-[#A6B7AA] capitalize">{status.replace(/_/g, " ")}</p>
                                <p className="text-xl font-semibold mt-1">{count}</p>
                              </div>
                            ))}
                            {reportEvidence.length === 0 && <p className="text-sm text-[#A6B7AA]">No linked records.</p>}
                          </div>
                        </section>
                        <section>
                          <h3 className="font-semibold mb-3">Linked Evidence Records</h3>
                          {reportEvidence.length === 0 ? (
                            <p className="text-sm text-[#A6B7AA]">No evidence linked to this case.</p>
                          ) : (
                            <div className="space-y-3">
                              {reportEvidence.map((item, index) => (
                                <div key={item.evidence_id || index} className="rounded-lg border border-white/10 p-4">
                                  <div className="flex flex-wrap justify-between gap-2">
                                    <p className="font-medium">{item.evidence_id || "Record"}</p>
                                    <span className="text-xs text-[#A6B7AA]">{item.preservation_status || "N/A"}</span>
                                  </div>
                                  <p className="text-sm text-[#A6B7AA] mt-2">{item.description || item.title || "No description available."}</p>
                                  <p className="text-xs text-[#82966C] mt-2">Priority: {item.priority || "N/A"}</p>
                                </div>
                              ))}
                            </div>
                          )}
                        </section>
                        <section>
                          <h3 className="font-semibold mb-3">Case Activity History</h3>
                          {reportActivity.length === 0 ? (
                            <p className="text-sm text-[#A6B7AA]">No activity recorded.</p>
                          ) : (
                            <div className="space-y-3">
                              {reportActivity.map((entry, index) => (
                                <div key={`${entry.timestamp}-${index}`} className="border-l-2 border-[#D6A342]/50 pl-4 py-2">
                                  <p className="text-sm font-medium">{entry.action}</p>
                                  <p className="text-xs text-[#A6B7AA] mt-1">{entry.details}</p>
                                  <p className="text-xs text-[#82966C] mt-1">{entry.evidence_id} · {entry.timestamp}</p>
                                </div>
                              ))}
                            </div>
                          )}
                        </section>
                        <p className="text-xs text-[#82966C] border-t border-white/10 pt-4">
                          Synthetic demonstration report. This summary reflects records available in VIGIL and is not a certification of evidentiary authenticity or legal admissibility.
                        </p>
                      </div>
                    </div>
                  );
                })()
              )}
            </section>
          </div>
        ) : (
          <div className="p-8 max-w-[1700px] mx-auto">
            <section className="rounded-2xl border border-white/10 bg-[#1C2924] p-10 text-center">
              <Shield size={32} className="mx-auto text-[#D6A342]"/>
              <h3 className="text-xl font-semibold mt-4">{activePage}</h3>
              <p className="text-sm text-[#A6B7AA] mt-3">
                This module is planned and will be implemented in the next development stages.
              </p>
            </section>
          </div>
        )}
      </main>
    </div>
  );
}

export default App;



























