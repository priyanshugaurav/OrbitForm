import { useState, type FormEvent } from "react";
import { X, Plus, FolderPlus } from "lucide-react";
import type { ProjectItem } from "../../types/orbitform";
import { API_BASE } from "../../lib/api";

interface NewProjectModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreateProject: (project: ProjectItem) => void;
}

export function NewProjectModal({ isOpen, onClose, onCreateProject }: NewProjectModalProps) {
  if (!isOpen) return null;

  const [name, setName] = useState("");
  const [domain, setDomain] = useState("orbitform.space");
  const [targetEmail, setTargetEmail] = useState("founder@orbitform.space");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError("Please enter a project name");
      return;
    }
    if (!targetEmail.trim() || !targetEmail.includes("@")) {
      setError("Please enter a valid recipient email");
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      const res = await fetch(`${API_BASE}/api/projects`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          domain: domain.trim() || "orbitform.space",
          targetEmail: targetEmail.trim(),
        }),
      });

      if (res.ok) {
        const data = await res.json();
        if (data.project) {
          onCreateProject(data.project);
          onClose();
          return;
        }
      }
      throw new Error("Failed to create project on NanoJS backend");
    } catch {
      // Offline fallback: create local project
      const fallbackKey = `orb_live_${Array.from({ length: 16 }, () => Math.floor(Math.random() * 16).toString(16)).join("")}`;
      const newProj: ProjectItem = {
        id: `proj_${Date.now()}_${Math.floor(1000 + Math.random() * 9000)}`,
        name: name.trim(),
        domain: domain.trim() || "orbitform.space",
        accessKey: fallbackKey,
        targetEmails: [targetEmail.trim()],
        fromEmail: `OrbitForm <noreply@${domain.trim() || "orbitform.space"}>`,
        blockDisposable: true,
        autoResponder: false,
        autoResponderMsg: "Thanks for reaching out! We received your submission through OrbitForm.",
        webhooks: [],
        disposableDomains: [
          "10minutemail.com", "guerrillamail.com", "temp-mail.org", "mailinator.com", "yopmail.com"
        ],
        allowedOrigins: [`https://${domain.trim() || "orbitform.space"}`, "http://localhost:5173"],
        createdAt: Date.now(),
      };
      onCreateProject(newProj);
      onClose();
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="relative w-full max-w-md rounded-2xl bg-[#09090b] border border-zinc-800 text-zinc-100 p-6 shadow-2xl">
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 text-zinc-500 hover:text-white p-1 rounded-lg transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="flex items-center gap-2.5 mb-1">
          <div className="w-8 h-8 rounded-lg bg-zinc-900 border border-zinc-800 flex items-center justify-center text-zinc-300">
            <FolderPlus className="w-4 h-4" />
          </div>
          <h3 className="text-base font-semibold text-white">Create New Project</h3>
        </div>
        <p className="text-xs text-zinc-400 mb-5">
          Each project gets its own unique access key, email routing, and spam rules.
        </p>

        {error && (
          <div className="mb-4 p-2.5 rounded-lg bg-rose-950/40 border border-rose-800/60 text-rose-300 text-xs">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4 text-xs font-mono-code">
          <div>
            <label className="block text-zinc-400 mb-1">Project Name *</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Acme Waitlist, Portfolio 2026"
              className="w-full h-9 px-3 rounded-lg bg-zinc-900/80 border border-zinc-800 text-white placeholder-zinc-600 focus:outline-none focus:border-zinc-500"
            />
          </div>

          <div>
            <label className="block text-zinc-400 mb-1">Recipient Email Address *</label>
            <input
              type="email"
              required
              value={targetEmail}
              onChange={(e) => setTargetEmail(e.target.value)}
              placeholder="where to deliver incoming forms"
              className="w-full h-9 px-3 rounded-lg bg-zinc-900/80 border border-zinc-800 text-white placeholder-zinc-600 focus:outline-none focus:border-zinc-500"
            />
          </div>

          <div>
            <label className="block text-zinc-400 mb-1">Custom Domain (Optional)</label>
            <input
              type="text"
              value={domain}
              onChange={(e) => setDomain(e.target.value)}
              placeholder="orbitform.space"
              className="w-full h-9 px-3 rounded-lg bg-zinc-900/80 border border-zinc-800 text-white placeholder-zinc-600 focus:outline-none focus:border-zinc-500"
            />
          </div>

          <div className="pt-2 flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-white text-xs transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-4 py-2 rounded-lg bg-white text-black font-semibold text-xs hover:bg-zinc-200 transition-colors flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{isSubmitting ? "Creating..." : "Create Project"}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
