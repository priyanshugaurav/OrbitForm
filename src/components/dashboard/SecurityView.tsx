import { useState, type FormEvent } from "react";
import {
  Plus,
  Trash2,
  Globe,
  Lock,
  Filter,
} from "lucide-react";
import type { WorkspaceState } from "../../types/orbitform";
import { API_BASE } from "../../lib/api";

interface SecurityViewProps {
  workspace: WorkspaceState;
  onUpdateWorkspace: (next: WorkspaceState) => void;
}

const DEFAULT_DISPOSABLES = [
  "10minutemail.com",
  "guerrillamail.com",
  "temp-mail.org",
  "mailinator.com",
  "yopmail.com",
  "throwawaymail.com",
  "burnermail.io",
  "tempmail.com",
  "getnada.com",
];

export function SecurityView({ workspace, onUpdateWorkspace }: SecurityViewProps) {
  const [blockDisposable, setBlockDisposable] = useState(workspace.project.blockDisposable);
  const [disposableList, setDisposableList] = useState<string[]>(DEFAULT_DISPOSABLES);
  const [newDomain, setNewDomain] = useState("");
  const [allowedOrigins, setAllowedOrigins] = useState<string[]>(["https://orbitform.space", "http://localhost:5173"]);
  const [newOrigin, setNewOrigin] = useState("");

  const syncBackend = async (patch: Record<string, unknown>) => {
    try {
      await fetch(`${API_BASE}/api/project`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          accessKey: workspace.project.accessKey,
          ...patch,
        }),
      });
    } catch {}
  };

  const handleToggleDisposable = () => {
    const nextVal = !blockDisposable;
    setBlockDisposable(nextVal);
    onUpdateWorkspace({
      ...workspace,
      project: {
        ...workspace.project,
        blockDisposable: nextVal,
      },
    });
    syncBackend({ blockDisposable: nextVal });
  };

  const handleAddDomain = (e: FormEvent) => {
    e.preventDefault();
    if (!newDomain.trim()) return;
    const clean = newDomain.trim().toLowerCase();
    if (!disposableList.includes(clean)) {
      const updated = [...disposableList, clean];
      setDisposableList(updated);
      syncBackend({ disposableDomains: updated });
    }
    setNewDomain("");
  };

  const handleRemoveDomain = (domain: string) => {
    const updated = disposableList.filter((d) => d !== domain);
    setDisposableList(updated);
    syncBackend({ disposableDomains: updated });
  };

  const handleAddOrigin = (e: FormEvent) => {
    e.preventDefault();
    if (!newOrigin.trim()) return;
    const clean = newOrigin.trim();
    if (!allowedOrigins.includes(clean)) {
      const updated = [...allowedOrigins, clean];
      setAllowedOrigins(updated);
      syncBackend({ allowedOrigins: updated });
    }
    setNewOrigin("");
  };

  const handleRemoveOrigin = (orig: string) => {
    const updated = allowedOrigins.filter((o) => o !== orig);
    setAllowedOrigins(updated);
    syncBackend({ allowedOrigins: updated });
  };

  return (
    <div className="space-y-6 max-w-4xl animate-in fade-in">
      {/* Header */}
      <div>
        <h2 className="text-xl font-bold text-zinc-900 dark:text-white">
          Spam Shield & Security
        </h2>
        <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
          Zero-CAPTCHA spam prevention, honeypot traps, and disposable email deflections.
        </p>
      </div>

      {/* Card 1: Honeypot Anti-Bot Shield */}
      <div className="rounded-3xl bg-white dark:bg-[#18191d] border border-zinc-200/80 dark:border-white/5 p-6 shadow-xs flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-zinc-100 dark:bg-white/10 text-zinc-800 dark:text-zinc-200 flex items-center justify-center shrink-0">
            <Lock className="w-5 h-5 text-emerald-500" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-sm font-bold text-zinc-900 dark:text-white">
                Invisible Honeypot Shield
              </span>
              <span className="text-[10px] font-mono-code px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-bold">
                Active & Enforced
              </span>
            </div>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
              Silently drops automated web scrapers without showing annoying CAPTCHAs to legitimate users.
            </p>
          </div>
        </div>
      </div>

      {/* Card 2: Disposable Domain Filter */}
      <div className="rounded-3xl bg-white dark:bg-[#18191d] border border-zinc-200/80 dark:border-white/5 p-6 shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-zinc-100 dark:bg-white/10 text-zinc-800 dark:text-zinc-200 flex items-center justify-center shrink-0">
              <Filter className="w-5 h-5 text-indigo-500" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-zinc-900 dark:text-white">
                Temporary & Disposable Email Filter
              </h3>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                Block fake inquiries from 10minutemail, GuerrillaMail, and temporary inboxes.
              </p>
            </div>
          </div>

          <label className="relative inline-flex items-center cursor-pointer">
            <input
              type="checkbox"
              checked={blockDisposable}
              onChange={handleToggleDisposable}
              className="sr-only peer"
            />
            <div className="w-11 h-6 bg-zinc-200 peer-focus:outline-hidden rounded-full peer dark:bg-zinc-800 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-zinc-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-zinc-950 dark:peer-checked:bg-white dark:peer-checked:after:bg-zinc-950" />
          </label>
        </div>

        {/* Add custom domain */}
        <form onSubmit={handleAddDomain} className="flex gap-2 pt-2">
          <input
            type="text"
            value={newDomain}
            onChange={(e) => setNewDomain(e.target.value)}
            placeholder="Add disposable domain (e.g. junkmail.org)..."
            className="flex-1 h-10 px-4 rounded-xl text-xs font-mono-code border border-zinc-200 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-900/60 text-zinc-900 dark:text-white placeholder:text-zinc-400 focus:outline-hidden focus:border-zinc-950 dark:focus:border-white transition-colors"
          />
          <button
            type="submit"
            className="h-10 px-4 rounded-xl bg-zinc-950 text-white dark:bg-white dark:text-zinc-950 text-xs font-semibold hover:opacity-90 transition-all flex items-center gap-1.5 cursor-pointer shadow-xs"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Block</span>
          </button>
        </form>

        {/* Disposable Domains Pill List */}
        <div className="flex flex-wrap gap-2 pt-1">
          {disposableList.map((domain) => (
            <span
              key={domain}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-mono-code bg-zinc-100 dark:bg-white/5 border border-zinc-200/60 dark:border-white/5 text-zinc-700 dark:text-zinc-300"
            >
              <span>{domain}</span>
              <button
                type="button"
                onClick={() => handleRemoveDomain(domain)}
                className="text-zinc-400 hover:text-red-500 transition-colors cursor-pointer"
              >
                ×
              </button>
            </span>
          ))}
        </div>
      </div>

      {/* Card 3: Allowed Origins (CORS Guard) */}
      <div className="rounded-3xl bg-white dark:bg-[#18191d] border border-zinc-200/80 dark:border-white/5 p-6 shadow-xs space-y-4">
        <div>
          <h3 className="text-sm font-bold text-zinc-900 dark:text-white">
            Allowed Domains (CORS Protection)
          </h3>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
            Restrict form submissions strictly to your registered domains.
          </p>
        </div>

        <form onSubmit={handleAddOrigin} className="flex gap-2">
          <input
            type="text"
            value={newOrigin}
            onChange={(e) => setNewOrigin(e.target.value)}
            placeholder="https://mysite.com"
            className="flex-1 h-10 px-4 rounded-xl text-xs font-mono-code border border-zinc-200 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-900/60 text-zinc-900 dark:text-white placeholder:text-zinc-400 focus:outline-hidden focus:border-zinc-950 dark:focus:border-white transition-colors"
          />
          <button
            type="submit"
            className="h-10 px-4 rounded-xl bg-zinc-950 text-white dark:bg-white dark:text-zinc-950 text-xs font-semibold hover:opacity-90 transition-all flex items-center gap-1.5 cursor-pointer shadow-xs"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Allow Origin</span>
          </button>
        </form>

        <div className="space-y-2 pt-1">
          {allowedOrigins.map((origin) => (
            <div
              key={origin}
              className="p-3 rounded-2xl bg-zinc-50/60 dark:bg-white/[0.02] border border-zinc-200/50 dark:border-white/5 flex items-center justify-between"
            >
              <div className="flex items-center gap-2">
                <Globe className="w-3.5 h-3.5 text-zinc-400" />
                <span className="text-xs font-mono-code text-zinc-800 dark:text-zinc-200 font-semibold">
                  {origin}
                </span>
              </div>
              <button
                type="button"
                onClick={() => handleRemoveOrigin(origin)}
                className="text-zinc-400 hover:text-red-500 p-1 transition-colors cursor-pointer"
                title="Remove origin"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
