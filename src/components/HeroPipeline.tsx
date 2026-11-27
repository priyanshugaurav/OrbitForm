import { useState, type FormEvent } from "react";
import { ArrowRight, Check, Copy, Send } from "lucide-react";
import type { UserAccount } from "../types/orbitform";

export interface PacketTraceResult {
  step: number; // 0 = idle, 1..4 = active stage
  status: "idle" | "running" | "delivered" | "blocked";
  latencyMs: number;
  lastId?: string;
}

interface HeroPipelineProps {
  user: UserAccount | null;
  accessKey: string;
  activeWebhooksCount: number;
  trace: PacketTraceResult;
  onDispatchForm: (payload: { name: string; email: string; message: string }) => void;
  onOpenAuth: (mode: "login" | "signup") => void;
}

const TRACE_STAGES = [
  { id: 1, num: "01", label: "POST /submit", sub: "NanoJS edge" },
  { id: 2, num: "02", label: "Key & Spam", sub: "Disposable check" },
  { id: 3, num: "03", label: "DKIM Mail", sub: "orbitform.space" },
  { id: 4, num: "04", label: "Webhook Fan-out", sub: "200 OK JSON" },
];

export function HeroPipeline({
  user,
  accessKey,
  activeWebhooksCount,
  trace,
  onDispatchForm,
  onOpenAuth,
}: HeroPipelineProps) {
  const [name, setName] = useState("Aarav Mehta");
  const [email, setEmail] = useState("aarav@linearstack.dev");
  const [message, setMessage] = useState("Route this submission via OrbitForm + webhooks.");
  const [copiedEndpoint, setCopiedEndpoint] = useState(false);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onDispatchForm({ name, email, message });
  };

  const loadPreset = (preset: "lead" | "spam") => {
    if (preset === "lead") {
      setName("Karan Verma");
      setEmail("karan@vercel-indie.dev");
      setMessage("Integrating OrbitForm on 4 static marketing sites.");
    } else {
      setName("Promo Bot");
      setEmail("bot@10minutemail.com");
      setMessage("Automated disposable domain spam test.");
    }
  };

  const copyEndpoint = () => {
    navigator.clipboard.writeText("https://api.orbitform.space/submit");
    setCopiedEndpoint(true);
    setTimeout(() => setCopiedEndpoint(false), 1600);
  };

  return (
    <div className="space-y-8">
      {/* Split Hero: Editorial Left + Live POST Widget Right */}
      <div className="grid grid-cols-1 lg:grid-cols-[1.12fr_0.88fr] gap-8 lg:gap-10 items-start">
        {/* Left: Crisp Signature Typography + Handwritten Callout */}
        <div className="pt-1">
          <div className="flex items-center gap-3 mb-5">
            <div className="relative w-5 h-5 flex items-center justify-center shrink-0">
              <svg viewBox="0 0 24 24" fill="none" className="w-5 h-5 orbit-ring-spin text-zinc-400 dark:text-zinc-600">
                <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="1.2" strokeDasharray="3 3" />
              </svg>
              <span className="absolute w-1.5 h-1.5 rounded-full bg-amber-500" />
            </div>
            <span className="text-[11px] font-mono-code uppercase tracking-[0.14em] text-zinc-500 dark:text-zinc-400">
              ORBITFORM.SPACE // LIVE FORM ROUTER
            </span>
          </div>

          <h1 className="text-3xl sm:text-[44px] font-semibold tracking-[-0.03em] text-zinc-950 dark:text-zinc-50 leading-[1.08]">
            HTML forms,{" "}
            <span className="underline decoration-amber-500/80 decoration-2 underline-offset-[6px]">
              routed
            </span>{" "}
            through your own runtime.
          </h1>

          <p className="mt-4 text-sm sm:text-[15px] text-zinc-600 dark:text-zinc-400 leading-relaxed max-w-lg">
            One endpoint for every static site. Incoming submissions are checked against disposable domains, mailed from{" "}
            <code className="font-mono-code text-[13px] text-zinc-900 dark:text-zinc-200">
              orbitform.space
            </code>{" "}
            via verified DKIM, and fanned out to your webhooks — without Node.js.
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            {user ? (
              <a
                href="#dashboard"
                className="inline-flex items-center gap-2 h-9 px-4 rounded-md bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 text-xs font-medium hover:bg-zinc-800 dark:hover:bg-white transition-colors"
              >
                <span>Open workspace ({user.name})</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </a>
            ) : (
              <button
                type="button"
                onClick={() => onOpenAuth("signup")}
                className="inline-flex items-center gap-2 h-9 px-4 rounded-md bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 text-xs font-medium hover:bg-zinc-800 dark:hover:bg-white transition-colors cursor-pointer"
              >
                <span>Claim access key</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}

            <button
              type="button"
              onClick={copyEndpoint}
              className="inline-flex items-center gap-2 h-9 px-3.5 rounded-md border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#0c0c0f] text-xs font-mono-code text-zinc-700 dark:text-zinc-300 hover:border-zinc-300 dark:hover:border-zinc-700 transition-colors cursor-pointer"
            >
              {copiedEndpoint ? (
                <Check className="w-3.5 h-3.5 text-emerald-500" />
              ) : (
                <Copy className="w-3.5 h-3.5 text-zinc-400" />
              )}
              <span>{copiedEndpoint ? "Copied /submit URL" : "api.orbitform.space/submit"}</span>
            </button>
          </div>

          {/* Signature handwritten note + arrow */}
          <div className="mt-5 flex items-center gap-2 text-zinc-500 dark:text-zinc-400 select-none">
            <span className="font-handwritten text-[19px] text-amber-600 dark:text-amber-400 leading-none">
              try firing a packet right there →
            </span>
            <span className="text-[11px] font-mono-code text-zinc-400 dark:text-zinc-500">
              (updates the live console below)
            </span>
          </div>
        </div>

        {/* Right: Technical Corner-Ticked Live Form Card */}
        <div className="relative border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#0b0b0e] p-4 sm:p-5">
          {/* Technical corner ticks */}
          <span className="pointer-events-none absolute -top-px -left-px w-2.5 h-2.5 border-t-2 border-l-2 border-amber-500" />
          <span className="pointer-events-none absolute -top-px -right-px w-2.5 h-2.5 border-t-2 border-r-2 border-amber-500" />
          <span className="pointer-events-none absolute -bottom-px -left-px w-2.5 h-2.5 border-b-2 border-l-2 border-amber-500" />
          <span className="pointer-events-none absolute -bottom-px -right-px w-2.5 h-2.5 border-b-2 border-r-2 border-amber-500" />

          <div className="flex items-center justify-between gap-2 pb-3 mb-3.5 border-b border-zinc-200/80 dark:border-zinc-800/80">
            <div className="flex items-center gap-2 text-[11px] font-mono-code">
              <span className="px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-600 dark:text-amber-400 font-medium">
                POST
              </span>
              <span className="text-zinc-700 dark:text-zinc-300">/submit</span>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => loadPreset("lead")}
                className="px-2 py-0.5 rounded border border-zinc-200 dark:border-zinc-800 text-[10px] font-mono-code text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 cursor-pointer"
              >
                Valid lead
              </button>
              <button
                type="button"
                onClick={() => loadPreset("spam")}
                className="px-2 py-0.5 rounded border border-zinc-200 dark:border-zinc-800 text-[10px] font-mono-code text-zinc-600 dark:text-zinc-400 hover:text-amber-600 dark:hover:text-amber-400 cursor-pointer"
              >
                Bot email
              </button>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-2.5">
            <div className="flex items-center justify-between text-[10px] font-mono-code text-zinc-400 px-0.5">
              <span>access_key: {accessKey.slice(0, 14)}…</span>
              <span>{activeWebhooksCount} webhook(s) armed</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Name"
                required
                className="h-8 px-2.5 text-xs rounded border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-[#111116] text-zinc-900 dark:text-zinc-100 focus:outline-none focus:border-amber-500/60"
              />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email"
                required
                className="h-8 px-2.5 text-xs font-mono-code rounded border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-[#111116] text-zinc-900 dark:text-zinc-100 focus:outline-none focus:border-amber-500/60"
              />
            </div>

            <textarea
              rows={2}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Form payload message..."
              required
              className="w-full p-2.5 text-xs rounded border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-[#111116] text-zinc-900 dark:text-zinc-100 focus:outline-none focus:border-amber-500/60 resize-none"
            />

            <button
              type="submit"
              disabled={trace.status === "running"}
              className="w-full h-8 inline-flex items-center justify-center gap-2 rounded bg-amber-500 hover:bg-amber-400 text-zinc-950 text-xs font-semibold transition-colors cursor-pointer disabled:opacity-60"
            >
              <Send className="w-3 h-3" />
              <span>{trace.status === "running" ? "Routing packet..." : "Dispatch POST /submit"}</span>
            </button>
          </form>
        </div>
      </div>

      {/* Live 4-Stage Orbital Signal Trace Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 border border-zinc-200 dark:border-zinc-800 bg-white/80 dark:bg-[#0b0b0e]/90 divide-y lg:divide-y-0 lg:divide-x divide-zinc-200 dark:divide-zinc-800">
        {TRACE_STAGES.map((stage) => {
          const isReached = trace.step >= stage.id;
          const isBlockedAtFilter = trace.status === "blocked" && stage.id >= 2;
          const isBlockedSkip = trace.status === "blocked" && stage.id > 2;

          let stateLabel = "ready";
          let dotClass = "bg-zinc-300 dark:bg-zinc-700";

          if (trace.status !== "idle" && isReached) {
            if (isBlockedSkip) {
              stateLabel = "skipped";
              dotClass = "bg-zinc-400 dark:bg-zinc-600";
            } else if (isBlockedAtFilter && stage.id === 2) {
              stateLabel = "blocked";
              dotClass = "bg-amber-500";
            } else {
              stateLabel = stage.id === 4 ? `${trace.latencyMs}ms · 200` : "ok";
              dotClass = "bg-emerald-500";
            }
          }

          return (
            <div
              key={stage.id}
              className={`px-4 py-3 flex items-center justify-between gap-2 transition-colors ${
                isReached && trace.status !== "idle"
                  ? "bg-zinc-50 dark:bg-[#111116]"
                  : ""
              }`}
            >
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="text-[10px] font-mono-code text-amber-600 dark:text-amber-400">
                    {stage.num}
                  </span>
                  <span className="text-xs font-medium text-zinc-900 dark:text-zinc-100 truncate">
                    {stage.label}
                  </span>
                </div>
                <p className="text-[11px] font-mono-code text-zinc-500 truncate mt-0.5">
                  {stage.sub}
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 text-[10px] font-mono-code text-zinc-500 dark:text-zinc-400 shrink-0">
                <span className={`w-1.5 h-1.5 rounded-full ${dotClass}`} />
                {stateLabel}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
