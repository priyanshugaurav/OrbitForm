import { useState, useMemo } from "react";
import {
  Search,
  CheckCircle2,
  Trash2,
  Copy,
  Check,
  Download,
  Code2,
  Mail,
} from "lucide-react";
import type { SubmissionItem, WorkspaceState, UserAccount } from "../../types/orbitform";
import { API_BASE } from "../../lib/api";

interface SubmissionsViewProps {
  user: UserAccount | null;
  workspace: WorkspaceState;
  onUpdateWorkspace: (next: WorkspaceState) => void;
}

function formatRelative(isoOrTimestamp: string): string {
  let ts = Number(isoOrTimestamp);
  if (isNaN(ts)) {
    ts = new Date(isoOrTimestamp).getTime();
  }
  const diffSec = Math.max(1, Math.floor((Date.now() - ts) / 1000));
  if (diffSec < 60) return `${diffSec}s ago`;
  const min = Math.floor(diffSec / 60);
  if (min < 60) return `${min}m ago`;
  const hr = Math.floor(min / 60);
  if (hr < 24) return `${hr}h ago`;
  return `${Math.floor(hr / 24)}d ago`;
}

export function SubmissionsView({ user, workspace, onUpdateWorkspace }: SubmissionsViewProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "delivered" | "blocked" | "unread">("all");
  const [selectedId, setSelectedId] = useState<string>(workspace.submissions[0]?.id ?? "");
  const [showRawJson, setShowRawJson] = useState(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const primaryEmail = user?.email || workspace.project.targetEmails?.[0] || "founder@orbitform.space";

  // Filtered submissions
  const filtered = useMemo(() => {
    return workspace.submissions.filter((item) => {
      if (statusFilter === "delivered" && item.status !== "delivered") return false;
      if (statusFilter === "blocked" && item.status !== "blocked") return false;
      if (statusFilter === "unread" && item.read) return false;

      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const nameMatch = (item.payload.name || "").toLowerCase().includes(q);
        const emailMatch = (item.payload.email || "").toLowerCase().includes(q);
        const msgMatch = (item.payload.message || "").toLowerCase().includes(q);
        const idMatch = item.id.toLowerCase().includes(q);
        return nameMatch || emailMatch || msgMatch || idMatch;
      }
      return true;
    });
  }, [workspace.submissions, statusFilter, searchQuery]);

  const selectedItem =
    workspace.submissions.find((s) => s.id === selectedId) ?? filtered[0] ?? workspace.submissions[0] ?? null;

  const handleSelect = (item: SubmissionItem) => {
    setSelectedId(item.id);
    if (!item.read) {
      onUpdateWorkspace({
        ...workspace,
        submissions: workspace.submissions.map((s) => (s.id === item.id ? { ...s, read: true } : s)),
      });
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await fetch(`${API_BASE}/api/submissions`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });
    } catch {}

    const remaining = workspace.submissions.filter((s) => s.id !== id);
    onUpdateWorkspace({
      ...workspace,
      submissions: remaining,
    });
    if (selectedId === id) {
      setSelectedId(remaining[0]?.id ?? "");
    }
  };

  const copyToClipboard = (text: string, keyId: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(keyId);
    setTimeout(() => setCopiedKey(null), 1600);
  };

  const exportCSV = () => {
    const headers = ["ID", "Created At", "Name", "Email", "Subject", "Message", "Status"];
    const rows = workspace.submissions.map((s) => [
      s.id,
      new Date(Number(s.createdAt) || Date.now()).toISOString(),
      `"${s.payload.name || ""}"`,
      `"${s.payload.email || ""}"`,
      `"${s.subject || ""}"`,
      `"${(s.payload.message || "").replace(/"/g, '""')}"`,
      s.status,
    ]);

    const csvContent =
      "data:text/csv;charset=utf-8," +
      [headers.join(","), ...rows.map((e) => e.join(","))].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `orbitform_inbox_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const filterTabs: Array<{ id: "all" | "delivered" | "blocked" | "unread"; label: string; count?: number }> = [
    { id: "all", label: "All", count: workspace.submissions.length },
    { id: "delivered", label: "Delivered", count: workspace.submissions.filter((s) => s.status === "delivered").length },
    { id: "blocked", label: "Shielded", count: workspace.submissions.filter((s) => s.status === "blocked").length },
    { id: "unread", label: "Unread", count: workspace.submissions.filter((s) => !s.read).length },
  ];

  return (
    <div className="space-y-6 animate-in fade-in">
      {/* Top Filter & Search Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        {/* Search */}
        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search leads..."
            className="w-full h-10 pl-10 pr-3 rounded-2xl text-xs border border-zinc-200/80 dark:border-white/5 bg-white dark:bg-[#18191d] text-zinc-900 dark:text-white placeholder:text-zinc-400 focus:outline-hidden focus:border-zinc-950 dark:focus:border-white transition-colors"
          />
        </div>

        {/* Filter Pills & Actions */}
        <div className="flex items-center gap-2">
          <div className="inline-flex items-center p-1 rounded-2xl border border-zinc-200/80 dark:border-white/5 bg-white dark:bg-[#18191d] text-xs">
            {filterTabs.map(({ id, label, count }) => (
              <button
                key={id}
                type="button"
                onClick={() => setStatusFilter(id)}
                className={`px-3 py-1.5 rounded-xl font-semibold transition-all cursor-pointer flex items-center gap-1.5 ${
                  statusFilter === id
                    ? "bg-zinc-950 text-white dark:bg-white dark:text-zinc-950 shadow-xs"
                    : "text-zinc-500 hover:text-zinc-900 dark:hover:text-white"
                }`}
              >
                <span>{label}</span>
                {count !== undefined && count > 0 && (
                  <span className={`text-[10px] px-1 rounded-md font-mono-code ${statusFilter === id ? "bg-white/20 dark:bg-black/20" : "bg-zinc-100 dark:bg-white/10"}`}>
                    {count}
                  </span>
                )}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={exportCSV}
            className="h-10 px-3.5 rounded-2xl border border-zinc-200/80 dark:border-white/5 bg-white dark:bg-[#18191d] text-xs font-semibold text-zinc-700 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-white transition-colors shadow-2xs flex items-center gap-1.5 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>CSV</span>
          </button>
        </div>
      </div>

      {/* Main Two-Pane Split Layout (Matches Reference Theme) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 min-h-[580px]">
        {/* Left Column: Submissions List */}
        <div className="lg:col-span-5 rounded-3xl bg-white dark:bg-[#18191d] border border-zinc-200/80 dark:border-white/5 p-4 shadow-xs flex flex-col">
          <div className="px-2 py-1 mb-2 flex items-center justify-between text-xs text-zinc-400 font-mono-code">
            <span>{filtered.length} submissions</span>
            <span className="flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
              Live Ingestion
            </span>
          </div>

          <div className="space-y-2 overflow-y-auto max-h-[640px] pr-1">
            {filtered.length === 0 ? (
              <div className="p-8 text-center text-zinc-400 text-xs">
                No submissions found.
              </div>
            ) : (
              filtered.map((item) => {
                const isSelected = item.id === selectedItem?.id;
                const isBlocked = item.status === "blocked";
                const initial = (item.payload.name || "A").charAt(0).toUpperCase();

                return (
                  <div
                    key={item.id}
                    onClick={() => handleSelect(item)}
                    className={`p-3.5 rounded-2xl border transition-all cursor-pointer relative ${
                      isSelected
                        ? "border-zinc-950 bg-zinc-950 text-white dark:border-white dark:bg-white dark:text-zinc-950 shadow-md"
                        : "border-transparent bg-zinc-50/60 dark:bg-white/[0.02] hover:bg-zinc-100 dark:hover:bg-white/[0.05] text-zinc-900 dark:text-zinc-100"
                    }`}
                  >
                    {!item.read && (
                      <span className="w-2 h-2 rounded-full bg-blue-500 absolute top-3.5 right-3.5" />
                    )}

                    <div className="flex items-center gap-2.5 mb-1.5">
                      <div className={`w-7 h-7 rounded-lg text-xs font-bold flex items-center justify-center shrink-0 ${
                        isSelected
                          ? "bg-white/20 text-white dark:bg-black/20 dark:text-black"
                          : "bg-zinc-200 dark:bg-white/10 text-zinc-800 dark:text-zinc-200"
                      }`}>
                        {initial}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="font-bold text-xs truncate">
                          {item.payload.name || "Anonymous"}
                        </div>
                        <div className={`text-[11px] truncate font-mono-code ${isSelected ? "text-zinc-300 dark:text-zinc-600" : "text-zinc-400"}`}>
                          {item.payload.email || "No email"}
                        </div>
                      </div>
                      <span className={`text-[10px] font-mono-code shrink-0 ${isSelected ? "text-zinc-300 dark:text-zinc-600" : "text-zinc-400"}`}>
                        {formatRelative(item.createdAt)}
                      </span>
                    </div>

                    <p className={`text-xs line-clamp-2 leading-relaxed mt-2 ${isSelected ? "text-zinc-200 dark:text-zinc-800" : "text-zinc-500 dark:text-zinc-400"}`}>
                      {item.payload.message || item.subject}
                    </p>

                    <div className="flex items-center justify-between mt-3 pt-2 border-t border-black/5 dark:border-white/5">
                      <span
                        className={`text-[9px] font-mono-code font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${
                          isBlocked
                            ? "bg-red-500/10 text-red-500 border border-red-500/20"
                            : isSelected
                            ? "bg-emerald-400/20 text-emerald-300 dark:text-emerald-700"
                            : "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                        }`}
                      >
                        {isBlocked ? "Shielded" : "Delivered"}
                      </span>
                      <span className={`text-[10px] font-mono-code ${isSelected ? "text-zinc-400 dark:text-zinc-500" : "text-zinc-400"}`}>
                        {item.id.slice(0, 10)}...
                      </span>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Right Column: Detailed Inspector */}
        <div className="lg:col-span-7 rounded-3xl bg-white dark:bg-[#18191d] border border-zinc-200/80 dark:border-white/5 p-6 shadow-xs flex flex-col justify-between">
          {selectedItem ? (
            <div className="space-y-6">
              {/* Header */}
              <div className="flex items-start justify-between gap-4 pb-4 border-b border-zinc-100 dark:border-white/5">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-zinc-950 text-white dark:bg-white dark:text-zinc-950 font-bold text-sm flex items-center justify-center shrink-0">
                    {(selectedItem.payload.name || "A").charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <h2 className="text-base font-bold text-zinc-900 dark:text-white">
                      {selectedItem.payload.name || "Anonymous Sender"}
                    </h2>
                    <div className="flex items-center gap-2 text-xs text-zinc-400 font-mono-code mt-0.5">
                      <span className="text-zinc-800 dark:text-zinc-200">{selectedItem.payload.email}</span>
                      <span>•</span>
                      <span>{formatRelative(selectedItem.createdAt)}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => copyToClipboard(JSON.stringify(selectedItem.payload, null, 2), "payload")}
                    className="p-2 rounded-xl bg-zinc-100 hover:bg-zinc-200 dark:bg-white/5 dark:hover:bg-white/10 text-zinc-600 dark:text-zinc-300 transition-colors cursor-pointer"
                    title="Copy JSON"
                  >
                    {copiedKey === "payload" ? <Check className="w-4 h-4 text-emerald-500" /> : <Copy className="w-4 h-4" />}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(selectedItem.id)}
                    className="p-2 rounded-xl bg-zinc-100 hover:bg-red-500/10 dark:bg-white/5 dark:hover:bg-red-500/10 text-zinc-400 hover:text-red-500 transition-colors cursor-pointer"
                    title="Delete Submission"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Delivery Status Card */}
              <div className="p-4 rounded-2xl bg-zinc-50 dark:bg-white/[0.02] border border-zinc-200/60 dark:border-white/5 space-y-2.5 text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-zinc-400 flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                    <span>Delivery Pipeline</span>
                  </span>
                  <span className="font-semibold text-emerald-600 dark:text-emerald-400 font-mono-code">
                    100% Verified Delivery
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-zinc-400 flex items-center gap-1.5">
                    <Mail className="w-3.5 h-3.5 text-zinc-400" />
                    <span>Mailed To Primary Inbox</span>
                  </span>
                  <span className="font-semibold text-zinc-800 dark:text-zinc-200 font-mono-code truncate max-w-xs">
                    {primaryEmail}
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-zinc-400 flex items-center gap-1.5">
                    <Code2 className="w-3.5 h-3.5 text-zinc-400" />
                    <span>Outbound Webhooks</span>
                  </span>
                  <span className="font-semibold text-zinc-700 dark:text-zinc-300 font-mono-code">
                    {selectedItem.webhookStatus}
                  </span>
                </div>
              </div>

              {/* Submitted Fields */}
              <div>
                <h4 className="text-xs font-bold text-zinc-400 uppercase tracking-wider mb-2 font-mono-code">
                  Form Payload
                </h4>
                <div className="rounded-2xl border border-zinc-200/80 dark:border-white/5 divide-y divide-zinc-100 dark:divide-white/5 overflow-hidden text-xs">
                  {Object.entries(selectedItem.payload).map(([k, val]) => (
                    <div key={k} className="p-3.5 flex items-start justify-between gap-4 bg-zinc-50/40 dark:bg-white/[0.01]">
                      <span className="w-24 shrink-0 font-mono-code uppercase text-[10px] text-zinc-400 font-bold">
                        {k}
                      </span>
                      <div className="flex-1 text-zinc-800 dark:text-zinc-200 break-words whitespace-pre-wrap leading-relaxed font-medium">
                        {String(val)}
                      </div>
                      <button
                        type="button"
                        onClick={() => copyToClipboard(String(val), k)}
                        className="text-zinc-400 hover:text-zinc-900 dark:hover:text-white cursor-pointer"
                        title="Copy field"
                      >
                        {copiedKey === k ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Raw JSON toggle */}
              <div>
                <button
                  type="button"
                  onClick={() => setShowRawJson((v) => !v)}
                  className="inline-flex items-center gap-1.5 text-xs font-mono-code text-zinc-400 hover:text-zinc-900 dark:hover:text-white transition-colors cursor-pointer"
                >
                  <Code2 className="w-3.5 h-3.5" />
                  <span>{showRawJson ? "Hide Raw JSON" : "Inspect Raw JSON"}</span>
                </button>

                {showRawJson && (
                  <pre className="mt-2 p-4 rounded-2xl bg-zinc-950 text-zinc-200 text-xs font-mono-code overflow-x-auto max-h-48 border border-white/5">
                    {JSON.stringify(selectedItem, null, 2)}
                  </pre>
                )}
              </div>
            </div>
          ) : (
            <div className="h-full flex items-center justify-center text-zinc-400 text-xs">
              Select a submission to inspect details.
            </div>
          )}

          <div className="pt-4 mt-6 border-t border-zinc-100 dark:border-white/5 flex items-center justify-between text-[11px] text-zinc-400 font-mono-code">
            <span>NanoJS Engine // C++17</span>
            <span>OrbitForm Mail Transport</span>
          </div>
        </div>
      </div>
    </div>
  );
}
