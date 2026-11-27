import { useState, type FormEvent } from "react";
import {
  Send,
  Code2,
  Mail,
  ArrowRight,
  Sparkles,
  Globe,
} from "lucide-react";
import type { ProjectItem, UserAccount } from "../../types/orbitform";
import { API_BASE } from "../../lib/api";

interface OnboardingWizardProps {
  user: UserAccount | null;
  onCreateProject: (project: ProjectItem, actionChoice: "test" | "snippet" | "dashboard") => void;
}

export function OnboardingWizard({ user, onCreateProject }: OnboardingWizardProps) {
  const [name, setName] = useState("Production Website");
  const [domain, setDomain] = useState("orbitform.space");
  const [targetEmail, setTargetEmail] = useState(user?.email || "founder@orbitform.space");
  const [actionChoice, setActionChoice] = useState<"test" | "snippet" | "dashboard">("test");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError("Please enter a project name");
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
          targetEmail: targetEmail.trim() || "founder@orbitform.space",
        }),
      });

      if (res.ok) {
        const data = await res.json();
        if (data.project) {
          onCreateProject(data.project, actionChoice);
          return;
        }
      }
      throw new Error("Failed to create project");
    } catch {
      // Offline fallback
      const fallbackProject: ProjectItem = {
        id: `proj_${Date.now()}`,
        name: name.trim(),
        domain: domain.trim() || "orbitform.space",
        accessKey: `orb_live_${Array.from({ length: 16 }, () =>
          Math.floor(Math.random() * 16).toString(16)
        ).join("")}`,
        targetEmails: [targetEmail.trim() || "founder@orbitform.space"],
        fromEmail: `OrbitForm <noreply@${domain.trim() || "orbitform.space"}>`,
        backupFromEmail: "OrbitForm <noreply@priyanshugaurav.space>",
        blockDisposable: true,
        privacyMode: false,
        autoResponder: false,
        autoResponderMsg: "Thanks for reaching out!",
        webhooks: [],
        disposableDomains: [
          "10minutemail.com",
          "guerrillamail.com",
          "temp-mail.org",
          "mailinator.com",
        ],
        allowedOrigins: [`https://${domain.trim() || "orbitform.space"}`, "http://localhost:5173"],
        createdAt: Date.now(),
      };
      onCreateProject(fallbackProject, actionChoice);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleApplyPreset = (presetName: string, presetDomain: string) => {
    setName(presetName);
    setDomain(presetDomain);
  };

  return (
    <div className="max-w-2xl mx-auto py-10 px-4 animate-in fade-in zoom-in-95">
      {/* Onboarding Welcome Card */}
      <div className="rounded-3xl bg-white dark:bg-[#18191d] border border-zinc-200/80 dark:border-white/5 p-8 lg:p-10 shadow-xl">
        <div className="flex items-center gap-2.5 mb-2">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          <span className="text-[11px] font-mono-code uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
            Welcome to OrbitForm
          </span>
        </div>

        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-zinc-900 dark:text-white">
          Create your first form project
        </h1>
        <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-2">
          Connect your static site or app in seconds. We'll provision a live endpoint and routing key automatically.
        </p>

        {/* Quick Presets */}
        <div className="flex flex-wrap items-center gap-2 mt-5">
          <span className="text-xs text-zinc-400 mr-1">Quick presets:</span>
          <button
            type="button"
            onClick={() => handleApplyPreset("Portfolio Contact Form", "orbitform.space")}
            className="px-3 py-1.5 rounded-full text-xs font-medium bg-zinc-100 hover:bg-zinc-200 dark:bg-white/5 dark:hover:bg-white/10 text-zinc-800 dark:text-zinc-200 border border-zinc-200/60 dark:border-white/5 transition-colors cursor-pointer"
          >
            Portfolio Contact
          </button>
          <button
            type="button"
            onClick={() => handleApplyPreset("Waitlist Ingestion", "orbitform.space")}
            className="px-3 py-1.5 rounded-full text-xs font-medium bg-zinc-100 hover:bg-zinc-200 dark:bg-white/5 dark:hover:bg-white/10 text-zinc-800 dark:text-zinc-200 border border-zinc-200/60 dark:border-white/5 transition-colors cursor-pointer"
          >
            SaaS Waitlist
          </button>
          <button
            type="button"
            onClick={() => handleApplyPreset("Client Landing Page", "orbitform.space")}
            className="px-3 py-1.5 rounded-full text-xs font-medium bg-zinc-100 hover:bg-zinc-200 dark:bg-white/5 dark:hover:bg-white/10 text-zinc-800 dark:text-zinc-200 border border-zinc-200/60 dark:border-white/5 transition-colors cursor-pointer"
          >
            Client Landing
          </button>
        </div>

        {error && (
          <div className="mt-5 p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-500 text-xs">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-5">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-zinc-800 dark:text-zinc-200">
              Project Name
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. My Website Contact"
              className="w-full h-11 px-4 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-900/60 text-sm text-zinc-900 dark:text-white placeholder:text-zinc-400 focus:outline-hidden focus:border-zinc-950 dark:focus:border-white transition-colors"
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-zinc-800 dark:text-zinc-200">
                Primary Domain
              </label>
              <div className="relative">
                <Globe className="w-4 h-4 text-zinc-400 absolute left-3.5 top-3.5" />
                <input
                  type="text"
                  value={domain}
                  onChange={(e) => setDomain(e.target.value)}
                  placeholder="orbitform.space"
                  className="w-full h-11 pl-10 pr-4 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-900/60 text-sm text-zinc-900 dark:text-white placeholder:text-zinc-400 focus:outline-hidden focus:border-zinc-950 dark:focus:border-white transition-colors"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-zinc-800 dark:text-zinc-200">
                Forward Submissions To
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-zinc-400 absolute left-3.5 top-3.5" />
                <input
                  type="email"
                  value={targetEmail}
                  onChange={(e) => setTargetEmail(e.target.value)}
                  placeholder="founder@orbitform.space"
                  className="w-full h-11 pl-10 pr-4 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-900/60 text-sm text-zinc-900 dark:text-white placeholder:text-zinc-400 focus:outline-hidden focus:border-zinc-950 dark:focus:border-white transition-colors"
                  required
                />
              </div>
            </div>
          </div>

          {/* Step 2: What do you want to do after creating? */}
          <div className="pt-2">
            <label className="text-xs font-semibold text-zinc-800 dark:text-zinc-200 block mb-2.5">
              What do you want to do next?
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <button
                type="button"
                onClick={() => setActionChoice("test")}
                className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer flex flex-col justify-between ${
                  actionChoice === "test"
                    ? "border-zinc-950 bg-zinc-950 text-white dark:border-white dark:bg-white dark:text-zinc-950 shadow-md"
                    : "border-zinc-200 dark:border-zinc-800 bg-zinc-50/60 dark:bg-zinc-900/40 text-zinc-700 dark:text-zinc-300 hover:border-zinc-300 dark:hover:border-zinc-700"
                }`}
              >
                <Send className="w-4 h-4 mb-2 shrink-0" />
                <div>
                  <div className="text-xs font-semibold">Test submission</div>
                  <div className={`text-[10px] mt-0.5 ${actionChoice === "test" ? "text-zinc-300 dark:text-zinc-700" : "text-zinc-500 dark:text-zinc-400"}`}>
                    Dispatch a live packet in 14ms
                  </div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setActionChoice("snippet")}
                className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer flex flex-col justify-between ${
                  actionChoice === "snippet"
                    ? "border-zinc-950 bg-zinc-950 text-white dark:border-white dark:bg-white dark:text-zinc-950 shadow-md"
                    : "border-zinc-200 dark:border-zinc-800 bg-zinc-50/60 dark:bg-zinc-900/40 text-zinc-700 dark:text-zinc-300 hover:border-zinc-300 dark:hover:border-zinc-700"
                }`}
              >
                <Code2 className="w-4 h-4 mb-2 shrink-0" />
                <div>
                  <div className="text-xs font-semibold">Get form snippet</div>
                  <div className={`text-[10px] mt-0.5 ${actionChoice === "snippet" ? "text-zinc-300 dark:text-zinc-700" : "text-zinc-500 dark:text-zinc-400"}`}>
                    Copy drop-in HTML / React code
                  </div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setActionChoice("dashboard")}
                className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer flex flex-col justify-between ${
                  actionChoice === "dashboard"
                    ? "border-zinc-950 bg-zinc-950 text-white dark:border-white dark:bg-white dark:text-zinc-950 shadow-md"
                    : "border-zinc-200 dark:border-zinc-800 bg-zinc-50/60 dark:bg-zinc-900/40 text-zinc-700 dark:text-zinc-300 hover:border-zinc-300 dark:hover:border-zinc-700"
                }`}
              >
                <Sparkles className="w-4 h-4 mb-2 shrink-0" />
                <div>
                  <div className="text-xs font-semibold">Open dashboard</div>
                  <div className={`text-[10px] mt-0.5 ${actionChoice === "dashboard" ? "text-zinc-300 dark:text-zinc-700" : "text-zinc-500 dark:text-zinc-400"}`}>
                    View full telemetry & routing
                  </div>
                </div>
              </button>
            </div>
          </div>

          <div className="pt-3">
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full h-12 rounded-2xl bg-zinc-950 text-white dark:bg-white dark:text-zinc-950 font-semibold text-sm hover:opacity-90 transition-all flex items-center justify-center gap-2 cursor-pointer shadow-lg disabled:opacity-50"
            >
              {isSubmitting ? (
                <span>Configuring endpoint...</span>
              ) : (
                <>
                  <span>Create Project & Continue</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
