import { useState, useMemo } from "react";
import {
  Mail,
  Send,
  CheckCircle2,
  Share2,
  MoreVertical,
  Activity,
  ArrowUpRight,
  Download,
  Code2,
  Plus,
  Trash2,
  ShieldCheck,
} from "lucide-react";
import type { WorkspaceState, SubmissionItem } from "../../types/orbitform";
import { API_BASE, SUBMIT_ENDPOINT } from "../../lib/api";

interface OverviewViewProps {
  workspace: WorkspaceState;
  onNavigateTab: (tab: string) => void;
  onOpenTestModal: () => void;
  onOpenNewProjectModal: () => void;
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
  const hrs = Math.floor(min / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return `${days}d ago`;
}

export function OverviewView({
  workspace,
  onNavigateTab,
  onOpenTestModal,
  onOpenNewProjectModal,
  onUpdateWorkspace,
}: OverviewViewProps) {
  const [copiedSnippet, setCopiedSnippet] = useState(false);
  const [selectedSub, setSelectedSub] = useState<SubmissionItem | null>(null);

  const stats = workspace.stats;
  const submissions = workspace.submissions;

  const totalSubmissions = stats ? stats.totalIngestion : submissions.length;
  const deliveredCount = stats
    ? stats.deliveredCount
    : submissions.filter((s) => s.status === "delivered").length;
  const spamBlockedCount = stats
    ? stats.blockedCount
    : submissions.filter((s) => s.status === "blocked").length;
  const deliverabilityRate = stats
    ? stats.deliverabilityRate
    : totalSubmissions > 0
    ? `${((deliveredCount / totalSubmissions) * 100).toFixed(1)}%`
    : "100.0%";
  const avgLatency = stats ? stats.avgLatency : "14ms";

  // Calculate 7-day spline wave data
  const days = ["M", "T", "W", "T", "F", "S", "S"];
  const points = useMemo(() => {
    // Return sample curve points matching activity
    const base = [25, 45, 30, 60, 40, 85, 70];
    if (deliveredCount > 0) {
      base[6] = Math.min(95, 60 + deliveredCount * 4);
    }
    return base;
  }, [deliveredCount]);

  // Generate smooth SVG curve path
  const svgPath = useMemo(() => {
    const width = 360;
    const height = 120;
    const step = width / (points.length - 1);
    const coords = points.map((p, i) => ({
      x: i * step,
      y: height - (p / 100) * (height - 20) - 10,
    }));

    // SVG cubic bezier curve
    let d = `M ${coords[0].x} ${coords[0].y}`;
    for (let i = 0; i < coords.length - 1; i++) {
      const p0 = coords[i];
      const p1 = coords[i + 1];
      const cpX = (p0.x + p1.x) / 2;
      d += ` C ${cpX} ${p0.y}, ${cpX} ${p1.y}, ${p1.x} ${p1.y}`;
    }
    return d;
  }, [points]);

  const handleCopySnippet = () => {
    const key = workspace.project.accessKey || "orb_live_9f4a2c8e1d70b643";
    const snippet = `<form action="${SUBMIT_ENDPOINT}" method="POST">\n  <input type="hidden" name="access_key" value="${key}" />\n  <input type="email" name="email" placeholder="you@company.com" required />\n  <textarea name="message" required></textarea>\n  <button type="submit">Send</button>\n</form>`;
    navigator.clipboard.writeText(snippet);
    setCopiedSnippet(true);
    setTimeout(() => setCopiedSnippet(false), 2000);
  };

  const handleExportCsv = () => {
    if (submissions.length === 0) return;
    const headers = ["ID", "Date", "Status", "Name", "Email", "Subject", "Message"];
    const rows = submissions.map((s) => [
      s.id,
      new Date(Number(s.createdAt) || Date.now()).toISOString(),
      s.status,
      `"${(s.payload?.name || "").replace(/"/g, '""')}"`,
      `"${(s.payload?.email || "").replace(/"/g, '""')}"`,
      `"${(s.subject || "").replace(/"/g, '""')}"`,
      `"${(s.payload?.message || "").replace(/"/g, '""')}"`,
    ]);
    const csvContent = "data:text/csv;charset=utf-8," + [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const encoded = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encoded);
    link.setAttribute("download", `orbitform_submissions_${workspace.project.name || "export"}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleDeleteSubmission = async (id: string) => {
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
  };

  return (
    <div className="space-y-8 animate-in fade-in">
      {/* ========================================================
          TOP ROW: 3 BENTO CARDS (Matches Reference Image)
         ======================================================== */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Card 1 (Left): Overall Information (The Solid Dark Card) */}
        <div className="lg:col-span-4 rounded-3xl bg-zinc-950 text-white p-7 shadow-xl flex flex-col justify-between relative overflow-hidden border border-white/5">
          <div>
            <div className="flex items-center justify-between text-zinc-400">
              <h3 className="text-sm font-semibold tracking-wide text-zinc-200">
                Overall Information
              </h3>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleCopySnippet}
                  title="Share endpoint"
                  className="p-1 rounded-lg hover:bg-white/10 text-zinc-400 hover:text-white transition-colors cursor-pointer"
                >
                  <Share2 className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigateTab("settings")}
                  title="Settings"
                  className="p-1 rounded-lg hover:bg-white/10 text-zinc-400 hover:text-white transition-colors cursor-pointer"
                >
                  <MoreVertical className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Hero KPI Numbers */}
            <div className="flex items-baseline gap-6 mt-6">
              <div>
                <div className="text-4xl sm:text-5xl font-bold tracking-tight text-white">
                  {totalSubmissions}
                </div>
                <div className="text-[11px] text-zinc-400 mt-1">
                  Submissions ingested for all time
                </div>
              </div>
              <div>
                <div className="text-3xl sm:text-4xl font-bold tracking-tight text-emerald-400">
                  {avgLatency}
                </div>
                <div className="text-[11px] text-zinc-400 mt-1">
                  Average dispatch latency
                </div>
              </div>
            </div>
          </div>

          {/* 3 Sub-pills inside the dark card */}
          <div className="grid grid-cols-3 gap-2 mt-8 pt-6 border-t border-white/10">
            <div className="rounded-2xl bg-white/10 dark:bg-white/5 p-3 text-center backdrop-blur-xs">
              <div className="w-2 h-2 rounded-full bg-blue-400 mx-auto mb-1.5" />
              <div className="text-base font-bold text-white">{totalSubmissions}</div>
              <div className="text-[9px] uppercase tracking-wider text-zinc-400 font-mono-code mt-0.5">
                Forms
              </div>
            </div>

            <div className="rounded-2xl bg-white/10 dark:bg-white/5 p-3 text-center backdrop-blur-xs">
              <div className="w-2 h-2 rounded-full bg-emerald-400 mx-auto mb-1.5" />
              <div className="text-base font-bold text-emerald-400">{deliveredCount}</div>
              <div className="text-[9px] uppercase tracking-wider text-zinc-400 font-mono-code mt-0.5">
                Delivered
              </div>
            </div>

            <div className="rounded-2xl bg-white/10 dark:bg-white/5 p-3 text-center backdrop-blur-xs">
              <div className="w-2 h-2 rounded-full bg-zinc-500 mx-auto mb-1.5" />
              <div className="text-base font-bold text-zinc-300">{spamBlockedCount}</div>
              <div className="text-[9px] uppercase tracking-wider text-zinc-400 font-mono-code mt-0.5">
                Shielded
              </div>
            </div>
          </div>
        </div>

        {/* Card 2 (Center): Weekly Progress (The Wave Spline Chart) */}
        <div className="lg:col-span-4 rounded-3xl bg-white dark:bg-[#18191d] border border-zinc-200/80 dark:border-white/5 p-7 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold tracking-wide text-zinc-900 dark:text-zinc-100">
                Weekly progress
              </h3>
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-zinc-950 text-white dark:bg-white dark:text-zinc-950 font-mono-code">
                  +24%
                </span>
                <Activity className="w-4 h-4 text-zinc-400" />
              </div>
            </div>

            <div className="flex items-center gap-4 mt-2 text-xs text-zinc-500 dark:text-zinc-400">
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-zinc-900 dark:bg-white" />
                Ingestion
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-500" />
                Verified DKIM
              </span>
            </div>
          </div>

          {/* Smooth Wave Chart SVG */}
          <div className="my-4">
            <svg viewBox="0 0 360 120" className="w-full h-24 overflow-visible">
              <defs>
                <linearGradient id="waveGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#10b981" stopOpacity="0.25" />
                  <stop offset="100%" stopColor="#10b981" stopOpacity="0.0" />
                </linearGradient>
              </defs>
              <path
                d={`${svgPath} L 360 120 L 0 120 Z`}
                fill="url(#waveGradient)"
              />
              <path
                d={svgPath}
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                className="text-zinc-900 dark:text-emerald-400"
              />
            </svg>

            {/* Days row */}
            <div className="flex justify-between text-[11px] font-semibold text-zinc-400 dark:text-zinc-500 mt-2 px-1">
              {days.map((d, i) => (
                <span
                  key={i}
                  className={`w-6 h-6 rounded-full flex items-center justify-center transition-colors ${
                    i === 6
                      ? "bg-zinc-950 text-white dark:bg-white dark:text-zinc-950 font-bold"
                      : ""
                  }`}
                >
                  {d}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Card 3 (Right): Deliverability & Health (Sleek Linear/Resend SaaS Metric) */}
        <div className="lg:col-span-4 rounded-3xl bg-white dark:bg-[#18191d] border border-zinc-200/80 dark:border-white/5 p-7 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-semibold tracking-wide text-zinc-900 dark:text-zinc-100">
                  Deliverability & Health
                </h3>
                <p className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-0.5">
                  Verified DKIM &amp; Ingestion Status
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold font-mono-code bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                100% DKIM
              </span>
            </div>

            {/* Main Reliability KPI & Horizontal Delivery Meter */}
            <div className="my-5">
              <div className="flex items-baseline justify-between mb-2">
                <span className="text-4xl font-extrabold tracking-tight text-zinc-900 dark:text-white">
                  {deliverabilityRate}
                </span>
                <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Optimal Delivery</span>
                </span>
              </div>

              {/* Sleek horizontal delivery bar */}
              <div className="w-full h-2 rounded-full bg-zinc-100 dark:bg-white/10 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 rounded-full transition-all duration-700"
                  style={{ width: `${Math.max(10, Math.min(100, parseFloat(deliverabilityRate) || 100))}%` }}
                />
              </div>
            </div>

            {/* Status Breakdown Rows */}
            <div className="space-y-2 text-xs pt-1">
              <div className="flex items-center justify-between p-2.5 rounded-2xl bg-zinc-50 dark:bg-white/[0.03] border border-zinc-200/50 dark:border-white/5">
                <span className="text-zinc-500 dark:text-zinc-400 flex items-center gap-2">
                  <Mail className="w-3.5 h-3.5 text-zinc-400" />
                  <span>Primary Mail Route</span>
                </span>
                <span className="font-mono-code font-semibold text-zinc-800 dark:text-zinc-200">
                  noreply@orbitform.space
                </span>
              </div>

              <div className="flex items-center justify-between p-2.5 rounded-2xl bg-zinc-50 dark:bg-white/[0.03] border border-zinc-200/50 dark:border-white/5">
                <span className="text-zinc-500 dark:text-zinc-400 flex items-center gap-2">
                  <ShieldCheck className="w-3.5 h-3.5 text-zinc-400" />
                  <span>Spam & Bot Shield</span>
                </span>
                <span className="font-mono-code font-semibold text-emerald-600 dark:text-emerald-400">
                  Active (Honeypot)
                </span>
              </div>
            </div>
          </div>

          <div className="mt-5 pt-4 border-t border-zinc-100 dark:border-white/5">
            <button
              type="button"
              onClick={handleExportCsv}
              className="w-full h-10 rounded-2xl bg-zinc-100 hover:bg-zinc-200 dark:bg-white/10 dark:hover:bg-white/15 text-zinc-900 dark:text-white text-xs font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download Ingestion Report (CSV)</span>
            </button>
          </div>
        </div>
      </div>

      {/* ========================================================
          MIDDLE ROW: STEP-BY-STEP QUICK ACTION CARDS ("What do you want to do?")
         ======================================================== */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-base font-bold text-zinc-900 dark:text-white">
              Quick actions & testing
            </h3>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              Everything you need to test, integrate, and route submissions in 1 click.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Action 1: Test Form Submission */}
          <div className="rounded-3xl bg-white dark:bg-[#18191d] border border-zinc-200/80 dark:border-white/5 p-5 shadow-xs flex flex-col justify-between group hover:border-zinc-300 dark:hover:border-zinc-700 transition-all">
            <div>
              <div className="w-9 h-9 rounded-2xl bg-zinc-100 dark:bg-white/10 text-zinc-900 dark:text-white flex items-center justify-center mb-3">
                <Send className="w-4 h-4" />
              </div>
              <h4 className="text-sm font-semibold text-zinc-900 dark:text-white">
                Test live form flow
              </h4>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
                Dispatch a real test packet directly to NanoJS and verify delivery.
              </p>
            </div>
            <div className="mt-4 pt-3 border-t border-zinc-100 dark:border-white/5">
              <button
                type="button"
                onClick={onOpenTestModal}
                className="w-full h-9 rounded-xl bg-zinc-950 text-white dark:bg-white dark:text-zinc-950 text-xs font-semibold hover:opacity-90 transition-all flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <span>Dispatch Test Form</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Action 2: Get Form Snippet */}
          <div className="rounded-3xl bg-white dark:bg-[#18191d] border border-zinc-200/80 dark:border-white/5 p-5 shadow-xs flex flex-col justify-between group hover:border-zinc-300 dark:hover:border-zinc-700 transition-all">
            <div>
              <div className="w-9 h-9 rounded-2xl bg-zinc-100 dark:bg-white/10 text-zinc-900 dark:text-white flex items-center justify-center mb-3">
                <Code2 className="w-4 h-4" />
              </div>
              <h4 className="text-sm font-semibold text-zinc-900 dark:text-white">
                Copy HTML snippet
              </h4>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
                Zero client SDKs. Ready to paste directly into your static HTML, Astro, or React site.
              </p>
            </div>
            <div className="mt-4 pt-3 border-t border-zinc-100 dark:border-white/5">
              <button
                type="button"
                onClick={handleCopySnippet}
                className="w-full h-9 rounded-xl bg-zinc-100 hover:bg-zinc-200 dark:bg-white/10 dark:hover:bg-white/15 text-zinc-900 dark:text-white text-xs font-semibold transition-all flex items-center justify-center gap-1.5 cursor-pointer"
              >
                {copiedSnippet ? (
                  <>
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                    <span>Copied to Clipboard!</span>
                  </>
                ) : (
                  <>
                    <span>Copy Form Code</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Action 3: Configure Inboxes */}
          <div className="rounded-3xl bg-white dark:bg-[#18191d] border border-zinc-200/80 dark:border-white/5 p-5 shadow-xs flex flex-col justify-between group hover:border-zinc-300 dark:hover:border-zinc-700 transition-all">
            <div>
              <div className="w-9 h-9 rounded-2xl bg-zinc-100 dark:bg-white/10 text-zinc-900 dark:text-white flex items-center justify-center mb-3">
                <Mail className="w-4 h-4" />
              </div>
              <h4 className="text-sm font-semibold text-zinc-900 dark:text-white">
                Email forwarding
              </h4>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
                Forward incoming leads to multiple team inboxes and enable auto-responders.
              </p>
            </div>
            <div className="mt-4 pt-3 border-t border-zinc-100 dark:border-white/5">
              <button
                type="button"
                onClick={() => onNavigateTab("routing")}
                className="w-full h-9 rounded-xl bg-zinc-100 hover:bg-zinc-200 dark:bg-white/10 dark:hover:bg-white/15 text-zinc-900 dark:text-white text-xs font-semibold transition-all flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <span>Manage Inboxes</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Action 4: Add New Project (Dashed card matching reference '+ Add task') */}
          <button
            type="button"
            onClick={onOpenNewProjectModal}
            className="rounded-3xl border-2 border-dashed border-zinc-300 dark:border-zinc-700/80 hover:border-zinc-950 dark:hover:border-white p-5 flex flex-col items-center justify-center text-center group transition-all cursor-pointer bg-zinc-50/50 hover:bg-white dark:bg-white/[0.02] dark:hover:bg-white/[0.05]"
          >
            <div className="w-10 h-10 rounded-2xl bg-zinc-200/80 dark:bg-white/10 text-zinc-700 dark:text-zinc-300 flex items-center justify-center mb-2.5 group-hover:scale-110 transition-transform">
              <Plus className="w-5 h-5" />
            </div>
            <span className="text-sm font-bold text-zinc-900 dark:text-white">
              + Add project
            </span>
            <span className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-0.5">
              Deploy another form endpoint
            </span>
          </button>
        </div>
      </div>

      {/* ========================================================
          BOTTOM ROW: RECENT SUBMISSIONS (Matches "Task In Process" & "Last Projects")
         ======================================================== */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <h3 className="text-base font-bold text-zinc-900 dark:text-white">
              Recent Submissions ({submissions.length})
            </h3>
            <span className="w-2 h-2 rounded-full bg-emerald-500" />
          </div>
          <button
            type="button"
            onClick={() => onNavigateTab("inbox")}
            className="text-xs font-semibold text-zinc-500 hover:text-zinc-900 dark:hover:text-white transition-colors cursor-pointer"
          >
            View all ({submissions.length}) →
          </button>
        </div>

        {submissions.length === 0 ? (
          <div className="rounded-3xl bg-white dark:bg-[#18191d] border border-zinc-200/80 dark:border-white/5 p-10 text-center shadow-xs">
            <div className="w-12 h-12 rounded-2xl bg-zinc-100 dark:bg-white/10 text-zinc-400 mx-auto flex items-center justify-center mb-3">
              <Mail className="w-6 h-6" />
            </div>
            <h4 className="text-sm font-semibold text-zinc-900 dark:text-white">
              No submissions yet
            </h4>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1 max-w-sm mx-auto">
              Fire a test packet or embed your form snippet to see live form leads arrive in real time.
            </p>
            <div className="mt-4">
              <button
                type="button"
                onClick={onOpenTestModal}
                className="px-4 py-2 rounded-xl bg-zinc-950 text-white dark:bg-white dark:text-zinc-950 text-xs font-semibold hover:opacity-90 transition-all cursor-pointer inline-flex items-center gap-1.5"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Send Test Submission</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {submissions.slice(0, 6).map((sub) => {
              const name = sub.payload?.name || "Anonymous Submitter";
              const email = sub.payload?.email || "No email provided";
              const message = sub.payload?.message || sub.subject || "No content";
              const isBlocked = sub.status === "blocked";
              const initial = name.charAt(0).toUpperCase() || "A";

              return (
                <div
                  key={sub.id}
                  onClick={() => setSelectedSub(sub)}
                  className="rounded-3xl bg-white dark:bg-[#18191d] border border-zinc-200/80 dark:border-white/5 p-5 shadow-xs hover:border-zinc-300 dark:hover:border-zinc-700 transition-all cursor-pointer flex flex-col justify-between group"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl bg-zinc-900 text-white dark:bg-white dark:text-zinc-950 font-bold text-xs flex items-center justify-center shrink-0">
                          {initial}
                        </div>
                        <div className="min-w-0">
                          <h5 className="text-xs font-bold text-zinc-900 dark:text-white truncate">
                            {name}
                          </h5>
                          <p className="text-[11px] text-zinc-500 dark:text-zinc-400 truncate">
                            {email}
                          </p>
                        </div>
                      </div>

                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-mono-code font-semibold shrink-0 ${
                          isBlocked
                            ? "bg-red-500/10 text-red-500 border border-red-500/20"
                            : "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20"
                        }`}
                      >
                        {isBlocked ? "Blocked" : "Delivered"}
                      </span>
                    </div>

                    <p className="text-xs text-zinc-600 dark:text-zinc-300 mt-3 line-clamp-2 leading-relaxed">
                      {message}
                    </p>
                  </div>

                  <div className="mt-4 pt-3 border-t border-zinc-100 dark:border-white/5 flex items-center justify-between text-[11px] text-zinc-400">
                    <span className="font-mono-code">{formatRelative(sub.createdAt)}</span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDeleteSubmission(sub.id);
                      }}
                      className="p-1 rounded-lg hover:text-red-500 hover:bg-red-500/10 transition-colors opacity-0 group-hover:opacity-100 cursor-pointer"
                      title="Delete submission"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Modal for viewing single submission details if clicked */}
      {selectedSub && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs animate-in fade-in"
          onClick={() => setSelectedSub(null)}
        >
          <div
            className="w-full max-w-lg rounded-3xl bg-white dark:bg-[#18191d] text-zinc-900 dark:text-white p-6 shadow-2xl border border-zinc-200 dark:border-white/10"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-zinc-100 dark:border-white/10">
              <div className="flex items-center gap-2">
                <span className="font-bold text-sm">Submission Payload</span>
                <span className="text-[10px] font-mono-code px-2 py-0.5 rounded-full bg-zinc-100 dark:bg-white/10 text-zinc-500">
                  {selectedSub.id}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setSelectedSub(null)}
                className="text-xs font-semibold text-zinc-400 hover:text-zinc-900 dark:hover:text-white cursor-pointer"
              >
                Close
              </button>
            </div>

            <div className="mt-4 space-y-3 text-xs">
              <div>
                <span className="text-zinc-400 block mb-0.5">Sender</span>
                <div className="font-semibold">{selectedSub.payload?.name || "Anonymous"} &lt;{selectedSub.payload?.email || "N/A"}&gt;</div>
              </div>
              <div>
                <span className="text-zinc-400 block mb-0.5">Subject</span>
                <div className="font-semibold">{selectedSub.subject}</div>
              </div>
              <div>
                <span className="text-zinc-400 block mb-0.5">Raw JSON Payload</span>
                <pre className="p-3 rounded-2xl bg-zinc-100 dark:bg-zinc-900 font-mono-code text-[11px] overflow-x-auto text-zinc-800 dark:text-zinc-200">
                  {JSON.stringify(selectedSub.payload, null, 2)}
                </pre>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
