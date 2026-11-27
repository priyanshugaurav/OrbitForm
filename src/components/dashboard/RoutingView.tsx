import { useState, type FormEvent } from "react";
import {
  Mail,
  Plus,
  Trash2,
  Save,
  Check,
  ShieldCheck,
  AtSign,
} from "lucide-react";
import type { WorkspaceState, UserAccount } from "../../types/orbitform";
import { API_BASE } from "../../lib/api";

interface RoutingViewProps {
  user: UserAccount | null;
  workspace: WorkspaceState;
  onUpdateWorkspace: (next: WorkspaceState) => void;
}

export function RoutingView({ user, workspace, onUpdateWorkspace }: RoutingViewProps) {
  const loginEmail = user?.email || "founder@orbitform.space";
  const [newEmail, setNewEmail] = useState("");
  const [autoResponderEnabled, setAutoResponderEnabled] = useState(workspace.project.autoResponder);
  const [autoMsg, setAutoMsg] = useState(workspace.project.autoResponderMsg || workspace.project.autoResponderMessage || "Thanks for reaching out! We received your message and will reply shortly.");
  const [savedFeedback, setSavedFeedback] = useState(false);

  const rawTargets = workspace.project.targetEmails || [];
  // Ensure the user's login email is always in target list
  const targetList = Array.from(new Set([loginEmail, ...rawTargets]));

  const handleAddEmail = async (e: FormEvent) => {
    e.preventDefault();
    if (!newEmail.trim() || !newEmail.includes("@")) return;
    const updated = Array.from(new Set([...targetList, newEmail.trim()]));

    try {
      await fetch(`${API_BASE}/api/project`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          accessKey: workspace.project.accessKey,
          targetEmails: updated,
        }),
      });
    } catch {}

    onUpdateWorkspace({
      ...workspace,
      project: {
        ...workspace.project,
        targetEmails: updated,
      },
    });
    setNewEmail("");
  };

  const handleRemoveEmail = async (email: string) => {
    if (email === loginEmail) return; // Prevent removing primary login email
    const updated = targetList.filter((e) => e !== email);
    const finalTargets = updated.length > 0 ? updated : [loginEmail];

    try {
      await fetch(`${API_BASE}/api/project`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          accessKey: workspace.project.accessKey,
          targetEmails: finalTargets,
        }),
      });
    } catch {}

    onUpdateWorkspace({
      ...workspace,
      project: {
        ...workspace.project,
        targetEmails: finalTargets,
      },
    });
  };

  const handleSaveSettings = async () => {
    try {
      await fetch(`${API_BASE}/api/project`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          accessKey: workspace.project.accessKey,
          autoResponder: autoResponderEnabled,
          autoResponderMsg: autoMsg,
        }),
      });
    } catch {}

    onUpdateWorkspace({
      ...workspace,
      project: {
        ...workspace.project,
        autoResponder: autoResponderEnabled,
        autoResponderMsg: autoMsg,
      },
    });
    setSavedFeedback(true);
    setTimeout(() => setSavedFeedback(false), 1800);
  };

  return (
    <div className="space-y-6 max-w-4xl animate-in fade-in">
      {/* Header */}
      <div>
        <h2 className="text-xl font-bold text-zinc-900 dark:text-white">
          Email Routing & Inboxes
        </h2>
        <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
          Every form submission is automatically formatted and forwarded directly to your verified inboxes.
        </p>
      </div>

      {/* Card 1: Primary Login Email Forwarding */}
      <div className="rounded-3xl bg-white dark:bg-[#18191d] border border-zinc-200/80 dark:border-white/5 p-6 shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-zinc-950 text-white dark:bg-white dark:text-zinc-950 flex items-center justify-center">
              <Mail className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-zinc-900 dark:text-white">
                Primary Forwarding Inbox
              </h3>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                Submissions automatically arrive here with one-click reply-to submitter.
              </p>
            </div>
          </div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 font-mono-code">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            Active Route
          </span>
        </div>

        <div className="p-4 rounded-2xl bg-zinc-50 dark:bg-white/[0.02] border border-zinc-200/60 dark:border-white/5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <AtSign className="w-4 h-4 text-zinc-400" />
            <div>
              <span className="text-sm font-bold text-zinc-900 dark:text-white font-mono-code">
                {loginEmail}
              </span>
              <span className="text-[10px] text-zinc-400 block mt-0.5">
                Connected with your OrbitForm Account
              </span>
            </div>
          </div>
          <span className="text-[11px] font-mono-code px-2 py-0.5 rounded-lg bg-zinc-200 dark:bg-white/10 text-zinc-700 dark:text-zinc-300 font-semibold">
            Default
          </span>
        </div>
      </div>

      {/* Card 2: Additional Inboxes (Team Forwarding) */}
      <div className="rounded-3xl bg-white dark:bg-[#18191d] border border-zinc-200/80 dark:border-white/5 p-6 shadow-xs space-y-4">
        <div>
          <h3 className="text-sm font-bold text-zinc-900 dark:text-white">
            Team Inboxes & Additional Recipients
          </h3>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
            Forward simultaneously to multiple team members or CRM email dropboxes.
          </p>
        </div>

        {/* Add Email Input */}
        <form onSubmit={handleAddEmail} className="flex gap-2">
          <input
            type="email"
            value={newEmail}
            onChange={(e) => setNewEmail(e.target.value)}
            placeholder="Add team email (e.g. sales@startup.com)..."
            className="flex-1 h-10 px-4 rounded-xl text-xs border border-zinc-200 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-900/60 text-zinc-900 dark:text-white placeholder:text-zinc-400 focus:outline-hidden focus:border-zinc-950 dark:focus:border-white transition-colors font-mono-code"
          />
          <button
            type="submit"
            className="h-10 px-4 rounded-xl bg-zinc-950 text-white dark:bg-white dark:text-zinc-950 text-xs font-semibold hover:opacity-90 transition-all flex items-center gap-1.5 cursor-pointer shadow-xs"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add</span>
          </button>
        </form>

        {/* Inboxes List */}
        <div className="space-y-2 pt-2">
          {targetList.map((email) => {
            const isPrimary = email === loginEmail;
            return (
              <div
                key={email}
                className="p-3 rounded-2xl bg-zinc-50/60 dark:bg-white/[0.02] border border-zinc-200/50 dark:border-white/5 flex items-center justify-between"
              >
                <div className="flex items-center gap-2.5">
                  <Mail className="w-3.5 h-3.5 text-zinc-400" />
                  <span className="text-xs font-semibold text-zinc-800 dark:text-zinc-200 font-mono-code">
                    {email}
                  </span>
                  {isPrimary && (
                    <span className="text-[10px] font-mono-code px-1.5 py-0.2 rounded-md bg-zinc-200 dark:bg-white/10 text-zinc-500">
                      Primary
                    </span>
                  )}
                </div>

                {!isPrimary && (
                  <button
                    type="button"
                    onClick={() => handleRemoveEmail(email)}
                    className="p-1 rounded-lg text-zinc-400 hover:text-red-500 hover:bg-red-500/10 transition-colors cursor-pointer"
                    title="Remove email"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Card 3: Auto-Responder Configuration */}
      <div className="rounded-3xl bg-white dark:bg-[#18191d] border border-zinc-200/80 dark:border-white/5 p-6 shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-zinc-900 dark:text-white">
              Automated Lead Auto-Responder
            </h3>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
              Send an instant confirmation email to anyone who submits your form.
            </p>
          </div>

          <label className="relative inline-flex items-center cursor-pointer">
            <input
              type="checkbox"
              checked={autoResponderEnabled}
              onChange={(e) => setAutoResponderEnabled(e.target.checked)}
              className="sr-only peer"
            />
            <div className="w-11 h-6 bg-zinc-200 peer-focus:outline-hidden rounded-full peer dark:bg-zinc-800 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-zinc-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-zinc-950 dark:peer-checked:bg-white dark:peer-checked:after:bg-zinc-950" />
          </label>
        </div>

        {autoResponderEnabled && (
          <div className="space-y-3 pt-2 animate-in fade-in">
            <textarea
              rows={3}
              value={autoMsg}
              onChange={(e) => setAutoMsg(e.target.value)}
              placeholder="Thanks for reaching out! We received your submission and will get back to you shortly."
              className="w-full p-3.5 rounded-2xl text-xs border border-zinc-200 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-900/60 text-zinc-900 dark:text-white placeholder:text-zinc-400 focus:outline-hidden focus:border-zinc-950 dark:focus:border-white transition-colors"
            />
          </div>
        )}

        <div className="pt-2 flex justify-end">
          <button
            type="button"
            onClick={handleSaveSettings}
            className="h-10 px-4 rounded-xl bg-zinc-950 text-white dark:bg-white dark:text-zinc-950 text-xs font-semibold hover:opacity-90 transition-all flex items-center gap-1.5 cursor-pointer shadow-xs"
          >
            {savedFeedback ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Save className="w-3.5 h-3.5" />}
            <span>{savedFeedback ? "Saved!" : "Save Routing Preferences"}</span>
          </button>
        </div>
      </div>

      {/* Card 4: Mail Transport Identity & Verification */}
      <div className="rounded-3xl bg-white dark:bg-[#18191d] border border-zinc-200/80 dark:border-white/5 p-6 shadow-xs flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-zinc-100 dark:bg-white/10 text-zinc-800 dark:text-zinc-200 flex items-center justify-center shrink-0">
            <ShieldCheck className="w-5 h-5 text-emerald-500" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-sm font-bold text-zinc-900 dark:text-white font-mono-code">
                orbitform.space
              </span>
              <span className="text-[10px] font-mono-code px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-bold">
                100% DKIM & SPF Verified
              </span>
            </div>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
              Sender: <code className="font-mono-code">noreply@orbitform.space</code> • Reply-To dynamically mapped to submitter.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
