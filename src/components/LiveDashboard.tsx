import { useState, type FormEvent } from "react";
import {
  Inbox,
  Webhook,
  Mail,
  KeyRound,
  Check,
  Copy,
  Plus,
  RefreshCw,
  Trash2,
} from "lucide-react";
import type { SubmissionItem, WebhookEndpoint, WorkspaceState } from "../types/orbitform";

interface LiveDashboardProps {
  workspace: WorkspaceState;
  onUpdateWorkspace: (next: WorkspaceState) => void;
}

type TabId = "inbox" | "webhooks" | "mail" | "keys";

function formatRelative(iso: string): string {
  const diffSec = Math.max(1, Math.floor((Date.now() - new Date(iso).getTime()) / 1000));
  if (diffSec < 60) return `${diffSec}s ago`;
  const min = Math.floor(diffSec / 60);
  if (min < 60) return `${min}m ago`;
  const hr = Math.floor(min / 60);
  if (hr < 24) return `${hr}h ago`;
  return `${Math.floor(hr / 24)}d ago`;
}

export function LiveDashboard({ workspace, onUpdateWorkspace }: LiveDashboardProps) {
  const [tab, setTab] = useState<TabId>("inbox");
  const [selectedId, setSelectedId] = useState<string>(workspace.submissions[0]?.id ?? "");
  const [newHookName, setNewHookName] = useState("");
  const [newHookUrl, setNewHookUrl] = useState("");
  const [copiedKey, setCopiedKey] = useState(false);

  const selectedSubmission =
    workspace.submissions.find((s) => s.id === selectedId) ?? workspace.submissions[0] ?? null;

  const handleSelectSubmission = (item: SubmissionItem) => {
    setSelectedId(item.id);
    if (!item.read) {
      onUpdateWorkspace({
        ...workspace,
        submissions: workspace.submissions.map((s) => (s.id === item.id ? { ...s, read: true } : s)),
      });
    }
  };

  const handleDeleteSubmission = (id: string) => {
    const remaining = workspace.submissions.filter((s) => s.id !== id);
    onUpdateWorkspace({ ...workspace, submissions: remaining });
    if (selectedId === id) {
      setSelectedId(remaining[0]?.id ?? "");
    }
  };

  const handleToggleWebhook = (id: string) => {
    onUpdateWorkspace({
      ...workspace,
      webhooks: workspace.webhooks.map((w) => (w.id === id ? { ...w, enabled: !w.enabled } : w)),
    });
  };

  const handleAddWebhook = (e: FormEvent) => {
    e.preventDefault();
    if (!newHookUrl.trim()) return;
    const hook: WebhookEndpoint = {
      id: `wh_${Math.random().toString(36).slice(2, 8)}`,
      name: newHookName.trim() || "Endpoint",
      url: newHookUrl.trim(),
      enabled: true,
      events: ["submission.created"],
      lastStatus: 200,
      lastLatencyMs: 24,
      lastTriggeredAt: new Date().toISOString(),
    };
    onUpdateWorkspace({
      ...workspace,
      webhooks: [hook, ...workspace.webhooks],
    });
    setNewHookName("");
    setNewHookUrl("");
  };

  const handleRotateKey = () => {
    const randomHex = Array.from({ length: 16 }, () => Math.floor(Math.random() * 16).toString(16)).join("");
    onUpdateWorkspace({
      ...workspace,
      project: {
        ...workspace.project,
        accessKey: `orb_live_${randomHex}`,
      },
    });
  };

  const copyKey = () => {
    navigator.clipboard.writeText(workspace.project.accessKey);
    setCopiedKey(true);
    setTimeout(() => setCopiedKey(false), 1500);
  };

  return (
    <div className="rounded-3xl bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 shadow-[0_12px_40px_-15px_rgba(0,0,0,0.06)] dark:shadow-[0_12px_40px_-15px_rgba(0,0,0,0.4)] overflow-hidden">
      {/* Sleek Minimal Nav Bar */}
      <div className="px-6 py-3.5 border-b border-zinc-100 dark:border-zinc-800 flex items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          {(
            [
              { id: "inbox" as TabId, label: "Submissions", icon: Inbox },
              { id: "webhooks" as TabId, label: "Webhooks", icon: Webhook },
              { id: "mail" as TabId, label: "Email Settings", icon: Mail },
              { id: "keys" as TabId, label: "Access Keys", icon: KeyRound },
            ]
          ).map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                  active
                    ? "bg-zinc-100 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100"
                    : "text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-200"
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

        <span className="text-[11px] font-mono-code text-zinc-400">
          project: {workspace.project.name}
        </span>
      </div>

      {/* Tab Panels */}
      <div className="p-6">
        {/* SUBMISSIONS INBOX */}
        {tab === "inbox" && (
          <div className="grid grid-cols-1 md:grid-cols-[300px_1fr] gap-6">
            <div className="divide-y divide-zinc-100 dark:divide-zinc-800 max-h-[360px] overflow-y-auto pr-2">
              {workspace.submissions.map((sub) => {
                const isSelected = selectedSubmission?.id === sub.id;
                return (
                  <button
                    key={sub.id}
                    type="button"
                    onClick={() => handleSelectSubmission(sub)}
                    className={`w-full text-left p-3.5 rounded-2xl transition-all cursor-pointer ${
                      isSelected
                        ? "bg-zinc-100/90 dark:bg-zinc-800"
                        : "hover:bg-zinc-50 dark:hover:bg-zinc-800/50"
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs font-semibold text-zinc-900 dark:text-zinc-100 truncate">
                        {sub.payload.name}
                      </span>
                      <span className="text-[10px] text-zinc-400 font-mono-code">
                        {formatRelative(sub.createdAt)}
                      </span>
                    </div>
                    <p className="text-[11px] text-zinc-500 dark:text-zinc-400 truncate">
                      {sub.payload.email}
                    </p>
                    <p className="text-[11px] text-zinc-400 dark:text-zinc-500 truncate mt-1">
                      {sub.payload.message}
                    </p>
                  </button>
                );
              })}
            </div>

            {selectedSubmission ? (
              <div className="p-5 rounded-2xl bg-zinc-50/70 dark:bg-zinc-800/40 border border-zinc-100 dark:border-zinc-800 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-4 pb-3 border-b border-zinc-200/60 dark:border-zinc-700/60">
                    <div>
                      <h4 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                        {selectedSubmission.subject}
                      </h4>
                      <p className="text-[11px] font-mono-code text-zinc-400">
                        {selectedSubmission.id} · {selectedSubmission.status}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteSubmission(selectedSubmission.id)}
                      className="p-1.5 rounded-lg text-zinc-400 hover:text-red-500 hover:bg-zinc-100 dark:hover:bg-zinc-700 transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="space-y-3 text-xs">
                    <div>
                      <span className="text-zinc-400 font-medium">From: </span>
                      <span className="text-zinc-900 dark:text-zinc-100 font-medium">
                        {selectedSubmission.payload.name} ({selectedSubmission.payload.email})
                      </span>
                    </div>
                    <div>
                      <span className="text-zinc-400 font-medium">Message: </span>
                      <p className="mt-1 p-3 rounded-xl bg-white dark:bg-zinc-900 text-zinc-700 dark:text-zinc-300 leading-relaxed border border-zinc-100 dark:border-zinc-800">
                        {selectedSubmission.payload.message}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="pt-4 text-[11px] font-mono-code text-zinc-400 flex items-center justify-between">
                  <span>Dispatch: {selectedSubmission.resendId ?? "delivered"}</span>
                  <span>Webhook: {selectedSubmission.webhookStatus ?? "200 OK"}</span>
                </div>
              </div>
            ) : null}
          </div>
        )}

        {/* WEBHOOKS PANEL */}
        {tab === "webhooks" && (
          <div className="space-y-4">
            <form onSubmit={handleAddWebhook} className="flex gap-2.5">
              <input
                type="text"
                value={newHookName}
                onChange={(e) => setNewHookName(e.target.value)}
                placeholder="Hook name (e.g. Slack)"
                className="w-48 h-9 px-3.5 rounded-full text-xs border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100"
              />
              <input
                type="url"
                value={newHookUrl}
                onChange={(e) => setNewHookUrl(e.target.value)}
                placeholder="https://your-api.com/webhooks"
                required
                className="flex-1 h-9 px-3.5 rounded-full text-xs font-mono-code border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100"
              />
              <button
                type="submit"
                className="px-4 h-9 rounded-full bg-zinc-950 dark:bg-white text-white dark:text-zinc-950 text-xs font-medium flex items-center gap-1.5"
              >
                <Plus className="w-3 h-3" />
                <span>Add</span>
              </button>
            </form>

            <div className="divide-y divide-zinc-100 dark:divide-zinc-800 border border-zinc-100 dark:border-zinc-800 rounded-2xl overflow-hidden">
              {workspace.webhooks.map((h) => (
                <div key={h.id} className="p-4 flex items-center justify-between">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className={`w-2 h-2 rounded-full ${h.enabled ? "bg-emerald-500" : "bg-zinc-400"}`} />
                      <span className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">{h.name}</span>
                    </div>
                    <p className="text-[11px] font-mono-code text-zinc-400 mt-0.5">{h.url}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleToggleWebhook(h.id)}
                    className="px-3 py-1 rounded-full text-xs font-medium border border-zinc-200 dark:border-zinc-700 text-zinc-600 dark:text-zinc-300"
                  >
                    {h.enabled ? "Enabled" : "Paused"}
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* EMAIL SETTINGS */}
        {tab === "mail" && (
          <div className="space-y-4 max-w-lg">
            <div>
              <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">
                Target Forwarding Email
              </label>
              <input
                type="email"
                value={workspace.project.targetEmail}
                onChange={(e) =>
                  onUpdateWorkspace({
                    ...workspace,
                    project: { ...workspace.project, targetEmail: e.target.value },
                  })
                }
                className="w-full h-9 px-3.5 rounded-full text-xs font-mono-code border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100"
              />
            </div>
            <div className="pt-2 text-xs text-zinc-500 dark:text-zinc-400">
              Mails are sent via verified domain <code className="font-mono-code font-semibold">orbitform.space</code> with DKIM and SPF checks passing.
            </div>
          </div>
        )}

        {/* ACCESS KEYS */}
        {tab === "keys" && (
          <div className="space-y-4 max-w-lg">
            <div className="flex items-center justify-between p-3.5 rounded-2xl bg-zinc-50 dark:bg-zinc-800 border border-zinc-100 dark:border-zinc-700">
              <code className="text-xs font-mono-code text-zinc-900 dark:text-zinc-100">
                {workspace.project.accessKey}
              </code>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={copyKey}
                  className="px-3 py-1 rounded-full bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 text-xs font-medium flex items-center gap-1 text-zinc-700 dark:text-zinc-300"
                >
                  {copiedKey ? <Check className="w-3 h-3 text-emerald-500" /> : <Copy className="w-3 h-3" />}
                  <span>{copiedKey ? "Copied" : "Copy"}</span>
                </button>
                <button
                  type="button"
                  onClick={handleRotateKey}
                  className="px-3 py-1 rounded-full bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 text-xs font-medium flex items-center gap-1 text-zinc-700 dark:text-zinc-300"
                >
                  <RefreshCw className="w-3 h-3" />
                  <span>Rotate</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
