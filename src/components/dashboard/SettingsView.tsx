import { useState } from "react";
import {
  KeyRound,
  Copy,
  Check,
  RefreshCw,
  Eye,
  EyeOff,
  Save,
  Trash2,
  Code2,
  FolderGit2,
} from "lucide-react";
import type { WorkspaceState } from "../../types/orbitform";
import { API_BASE, SUBMIT_ENDPOINT } from "../../lib/api";

interface SettingsViewProps {
  workspace: WorkspaceState;
  onUpdateWorkspace: (next: WorkspaceState) => void;
}

export function SettingsView({ workspace, onUpdateWorkspace }: SettingsViewProps) {
  const [showKey, setShowKey] = useState(false);
  const [copiedKey, setCopiedKey] = useState(false);
  const [copiedSnippet, setCopiedSnippet] = useState<string | null>(null);
  const [activeSnippetTab, setActiveSnippetTab] = useState<"html" | "react" | "curl">("html");

  const [projectName, setProjectName] = useState(workspace.project.name);
  const [projectDomain, setProjectDomain] = useState(workspace.project.domain || "orbitform.space");
  const [redirectUrl, setRedirectUrl] = useState("");
  const [saveFeedback, setSaveFeedback] = useState(false);

  const currentKey = workspace.project.accessKey;

  const handleCopyKey = () => {
    navigator.clipboard.writeText(currentKey);
    setCopiedKey(true);
    setTimeout(() => setCopiedKey(false), 1600);
  };

  const handleCopySnippet = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedSnippet(id);
    setTimeout(() => setCopiedSnippet(null), 1600);
  };

  const handleRotateKey = async () => {
    if (!confirm("Rotate this access key? Any live forms using the old key will stop submitting until updated.")) return;
    const randomHex = Array.from({ length: 16 }, () => Math.floor(Math.random() * 16).toString(16)).join("");
    const newKey = `orb_live_${randomHex}`;

    try {
      await fetch(`${API_BASE}/api/project`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: workspace.activeProjectId,
          accessKey: newKey,
        }),
      });
    } catch {}

    const updatedProjects = (workspace.projects || []).map((p) =>
      p.id === workspace.activeProjectId ? { ...p, accessKey: newKey } : p
    );

    onUpdateWorkspace({
      ...workspace,
      projects: updatedProjects,
      project: {
        ...workspace.project,
        accessKey: newKey,
      },
    });
  };

  const handleSaveProject = async () => {
    const updatedName = projectName.trim() || "orbitform-prod";
    const updatedDomain = projectDomain.trim() || "orbitform.space";

    try {
      await fetch(`${API_BASE}/api/project`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: workspace.activeProjectId,
          name: updatedName,
          domain: updatedDomain,
        }),
      });
    } catch {}

    const updatedProjects = (workspace.projects || []).map((p) =>
      p.id === workspace.activeProjectId
        ? { ...p, name: updatedName, domain: updatedDomain }
        : p
    );

    onUpdateWorkspace({
      ...workspace,
      projects: updatedProjects,
      project: {
        ...workspace.project,
        name: updatedName,
        domain: updatedDomain,
      },
    });
    setSaveFeedback(true);
    setTimeout(() => setSaveFeedback(false), 1800);
  };

  const handleDeleteCurrentProject = async () => {
    if ((workspace.projects || []).length <= 1) {
      alert("You cannot delete the only project in your workspace.");
      return;
    }
    if (!confirm(`Are you sure you want to permanently delete "${workspace.project.name}"?`)) return;

    try {
      await fetch(`${API_BASE}/api/projects`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: workspace.activeProjectId }),
      });
    } catch {}

    const nextProjects = (workspace.projects || []).filter((p) => p.id !== workspace.activeProjectId);
    const nextActive = nextProjects[0];
    onUpdateWorkspace({
      ...workspace,
      projects: nextProjects,
      activeProjectId: nextActive.id,
      project: {
        name: nextActive.name,
        domain: nextActive.domain,
        fromEmail: nextActive.fromEmail || `noreply@${nextActive.domain}`,
        targetEmail: nextActive.targetEmails[0] || "founder@orbitform.space",
        targetEmails: nextActive.targetEmails,
        autoResponder: nextActive.autoResponder ?? false,
        autoResponderMessage: nextActive.autoResponderMsg || "Thanks for reaching out!",
        autoResponderMsg: nextActive.autoResponderMsg || "Thanks for reaching out!",
        blockDisposable: nextActive.blockDisposable ?? true,
        privacyMode: false,
        accessKey: nextActive.accessKey,
        resendApiKey: nextActive.resendApiKey,
      },
    });
  };

  const htmlSnippet = `<form action="${SUBMIT_ENDPOINT}" method="POST">
  <input type="hidden" name="access_key" value="${currentKey}" />
  <input type="checkbox" name="botcheck" style="display:none" />

  <input type="text" name="name" placeholder="Name" required />
  <input type="email" name="email" placeholder="you@domain.com" required />
  <textarea name="message" placeholder="Message" required></textarea>

  <button type="submit">Send Message</button>
</form>`;

  const reactSnippet = `// React / Next.js Component
const handleSubmit = async (e) => {
  e.preventDefault();
  const formData = new FormData(e.currentTarget);
  formData.append("access_key", "${currentKey}");

  const res = await fetch("${SUBMIT_ENDPOINT}", {
    method: "POST",
    body: formData,
  });
  const data = await res.json();
  if (data.success) alert("Message dispatched!");
};`;

  const curlSnippet = `curl -X POST ${SUBMIT_ENDPOINT} \\
  -H "Content-Type: application/json" \\
  -d '{
    "access_key": "${currentKey}",
    "name": "Jane Doe",
    "email": "jane@example.com",
    "message": "Hello from OrbitForm C++ Engine!"
  }'`;

  return (
    <div className="space-y-6 max-w-5xl animate-in fade-in">
      {/* Header */}
      <div>
        <h2 className="text-xl font-bold text-zinc-900 dark:text-white">
          Project Settings
        </h2>
        <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
          Manage your access tokens, domain configuration, and integration code.
        </p>
      </div>

      {/* Bento Grid layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Card 1 (Span 7): Access Key */}
        <div className="lg:col-span-7 rounded-3xl bg-white dark:bg-[#18191d] border border-zinc-200/80 dark:border-white/5 p-6 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-2xl bg-zinc-100 dark:bg-white/10 text-zinc-800 dark:text-zinc-200 flex items-center justify-center">
                  <KeyRound className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-zinc-900 dark:text-white">
                    Project Access Key
                  </h3>
                  <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                    Client-side token for HTML forms &amp; API requests
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={handleRotateKey}
                className="h-8 px-3 rounded-xl border border-zinc-200 dark:border-white/10 hover:border-zinc-300 dark:hover:border-zinc-700 bg-zinc-50 dark:bg-white/5 text-[11px] font-semibold text-zinc-700 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-white flex items-center gap-1.5 transition-colors cursor-pointer"
                title="Rotate secret access key"
              >
                <RefreshCw className="w-3 h-3" />
                <span>Rotate</span>
              </button>
            </div>

            {/* Token display box */}
            <div className="flex items-center gap-2 font-mono-code text-xs mt-3">
              <div className="flex-1 h-11 px-3.5 rounded-2xl bg-zinc-50 dark:bg-white/[0.04] border border-zinc-200/80 dark:border-white/5 flex items-center justify-between">
                <span className="text-zinc-800 dark:text-zinc-200 truncate pr-2 select-all font-semibold">
                  {showKey ? currentKey : `${currentKey.slice(0, 12)}••••••••••••••••`}
                </span>
                <button
                  type="button"
                  onClick={() => setShowKey((v) => !v)}
                  className="text-zinc-400 hover:text-zinc-900 dark:hover:text-white transition-colors cursor-pointer shrink-0"
                  title={showKey ? "Hide key" : "Reveal key"}
                >
                  {showKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>

              <button
                type="button"
                onClick={handleCopyKey}
                className="h-11 px-4 rounded-2xl bg-zinc-950 text-white dark:bg-white dark:text-zinc-950 font-bold text-xs hover:opacity-90 transition-all flex items-center gap-1.5 cursor-pointer shadow-xs shrink-0"
              >
                {copiedKey ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedKey ? "Copied" : "Copy"}</span>
              </button>
            </div>
          </div>

          <div className="pt-4 mt-4 border-t border-zinc-100 dark:border-white/5 flex items-center justify-between text-[11px] text-zinc-400 font-mono-code">
            <span className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
              Status: Live &amp; Ingesting
            </span>
            <span>Target: api.orbitform.space</span>
          </div>
        </div>

        {/* Card 2 (Span 5): Project Identity */}
        <div className="lg:col-span-5 rounded-3xl bg-white dark:bg-[#18191d] border border-zinc-200/80 dark:border-white/5 p-6 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2.5 mb-4">
              <div className="w-9 h-9 rounded-2xl bg-zinc-100 dark:bg-white/10 text-zinc-800 dark:text-zinc-200 flex items-center justify-center">
                <FolderGit2 className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-zinc-900 dark:text-white">
                  Project Identity
                </h3>
                <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                  Label and routing metadata
                </p>
              </div>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block text-[11px] font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider mb-1">
                  Project Name
                </label>
                <input
                  type="text"
                  value={projectName}
                  onChange={(e) => setProjectName(e.target.value)}
                  className="w-full h-10 px-3.5 rounded-2xl bg-zinc-50 dark:bg-white/[0.04] border border-zinc-200/80 dark:border-white/5 text-zinc-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-zinc-400 dark:focus:ring-zinc-600 font-medium"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider mb-1">
                  Connected Domain
                </label>
                <input
                  type="text"
                  value={projectDomain}
                  onChange={(e) => setProjectDomain(e.target.value)}
                  className="w-full h-10 px-3.5 rounded-2xl bg-zinc-50 dark:bg-white/[0.04] border border-zinc-200/80 dark:border-white/5 text-zinc-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-zinc-400 dark:focus:ring-zinc-600 font-medium"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider mb-1">
                  Redirect URL (Optional)
                </label>
                <input
                  type="url"
                  placeholder="https://mysite.com/thanks"
                  value={redirectUrl}
                  onChange={(e) => setRedirectUrl(e.target.value)}
                  className="w-full h-10 px-3.5 rounded-2xl bg-zinc-50 dark:bg-white/[0.04] border border-zinc-200/80 dark:border-white/5 text-zinc-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-zinc-400 dark:focus:ring-zinc-600 font-medium"
                />
              </div>
            </div>
          </div>

          <div className="pt-4 mt-4 border-t border-zinc-100 dark:border-white/5 flex items-center justify-end">
            <button
              type="button"
              onClick={handleSaveProject}
              className="h-9 px-4 rounded-2xl bg-zinc-950 text-white dark:bg-white dark:text-zinc-950 font-bold text-xs hover:opacity-90 transition-all flex items-center gap-1.5 cursor-pointer shadow-xs"
            >
              <Save className="w-3.5 h-3.5" />
              <span>{saveFeedback ? "Saved!" : "Save Changes"}</span>
            </button>
          </div>
        </div>

        {/* Card 3 (Span 12): Quick Embed Code Snippets */}
        <div className="lg:col-span-12 rounded-3xl bg-white dark:bg-[#18191d] border border-zinc-200/80 dark:border-white/5 p-6 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-2xl bg-zinc-100 dark:bg-white/10 text-zinc-800 dark:text-zinc-200 flex items-center justify-center">
                <Code2 className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-zinc-900 dark:text-white">
                  Drop-in Integration Snippets
                </h3>
                <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                  Pre-configured with your active access key
                </p>
              </div>
            </div>

            {/* Language switch pills */}
            <div className="flex items-center gap-1 p-1 rounded-2xl bg-zinc-100 dark:bg-white/[0.04] border border-zinc-200/60 dark:border-white/5">
              <button
                type="button"
                onClick={() => setActiveSnippetTab("html")}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                  activeSnippetTab === "html"
                    ? "bg-white dark:bg-white/10 text-zinc-950 dark:text-white shadow-2xs"
                    : "text-zinc-500 hover:text-zinc-900 dark:hover:text-white"
                }`}
              >
                HTML Form
              </button>
              <button
                type="button"
                onClick={() => setActiveSnippetTab("react")}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                  activeSnippetTab === "react"
                    ? "bg-white dark:bg-white/10 text-zinc-950 dark:text-white shadow-2xs"
                    : "text-zinc-500 hover:text-zinc-900 dark:hover:text-white"
                }`}
              >
                React / Next.js
              </button>
              <button
                type="button"
                onClick={() => setActiveSnippetTab("curl")}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                  activeSnippetTab === "curl"
                    ? "bg-white dark:bg-white/10 text-zinc-950 dark:text-white shadow-2xs"
                    : "text-zinc-500 hover:text-zinc-900 dark:hover:text-white"
                }`}
              >
                cURL CLI
              </button>
            </div>
          </div>

          {/* Snippet viewer */}
          <div className="relative group">
            <button
              type="button"
              onClick={() => {
                const text =
                  activeSnippetTab === "html"
                    ? htmlSnippet
                    : activeSnippetTab === "react"
                    ? reactSnippet
                    : curlSnippet;
                handleCopySnippet(text, activeSnippetTab);
              }}
              className="absolute top-3 right-3 h-8 px-3 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer backdrop-blur-md"
            >
              {copiedSnippet === activeSnippetTab ? (
                <Check className="w-3.5 h-3.5 text-emerald-400" />
              ) : (
                <Copy className="w-3.5 h-3.5" />
              )}
              <span>{copiedSnippet === activeSnippetTab ? "Copied" : "Copy"}</span>
            </button>

            <pre className="p-4 sm:p-5 rounded-2xl bg-zinc-950 text-zinc-300 font-mono-code text-xs overflow-x-auto leading-relaxed border border-zinc-800">
              <code>
                {activeSnippetTab === "html" && htmlSnippet}
                {activeSnippetTab === "react" && reactSnippet}
                {activeSnippetTab === "curl" && curlSnippet}
              </code>
            </pre>
          </div>
        </div>

        {/* Card 4 (Span 12): Danger Zone */}
        {(workspace.projects || []).length > 1 && (
          <div className="lg:col-span-12 rounded-3xl bg-rose-500/[0.03] border border-rose-500/20 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-2xl bg-rose-500/10 text-rose-500 flex items-center justify-center shrink-0">
                <Trash2 className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-rose-500 uppercase tracking-wider">
                  Danger Zone
                </h4>
                <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-0.5">
                  Permanently delete &ldquo;{workspace.project.name}&rdquo; and all associated submission records.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleDeleteCurrentProject}
              className="h-9 px-4 rounded-2xl bg-rose-500 hover:bg-rose-600 text-white font-bold text-xs flex items-center gap-1.5 transition-colors cursor-pointer shrink-0"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Delete Project</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
