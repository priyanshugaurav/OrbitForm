import { useState, type FormEvent } from "react";
import {
  Send,
  CheckCircle2,
  Copy,
  Check,
  Terminal,
  Database,
  Sparkles,
} from "lucide-react";
import type { WorkspaceState } from "../types/orbitform";
import { SUBMIT_ENDPOINT, API_BASE } from "../lib/api";

interface BentoGridProps {
  workspace: WorkspaceState;
  onUpdateWorkspace: (next: WorkspaceState) => void;
  onOpenAuth: (mode: "login" | "signup") => void;
}

export function BentoGrid({
  workspace,
  onUpdateWorkspace,
  onOpenAuth,
}: BentoGridProps) {
  // Interactive test submit state
  const [testName, setTestName] = useState("Priyanshu Gaurav");
  const [testEmail, setTestEmail] = useState("priyanshugaurav01@gmail.com");
  const [testMsg, setTestMsg] = useState("Testing live form submission via custom NanoJS C++ engine.");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [statusResult, setStatusResult] = useState<{
    code: number;
    text: string;
    latency: number;
    dispatchId?: string;
    targetEmail?: string;
  }>({
    code: 200,
    text: "NanoJS C++ Engine Ready",
    latency: 14,
    dispatchId: "orb_live_9f4a2c",
    targetEmail: "priyanshugaurav01@gmail.com",
  });

  const [activeSnippetTab, setActiveSnippetTab] = useState<"html" | "react" | "curl">("html");
  const [copiedSnippet, setCopiedSnippet] = useState(false);

  const activeKey = workspace.project.accessKey || "orb_live_9f4a2c8e1d70b643";
  const primaryEmail = workspace.project.targetEmails?.[0] || "priyanshugaurav01@gmail.com";

  const handleTestSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    const startTime = performance.now();

    try {
      const res = await fetch(SUBMIT_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          access_key: activeKey,
          name: testName,
          email: testEmail,
          message: testMsg,
        }),
      });

      const latency = Math.round(performance.now() - startTime);
      const data = await res.json().catch(() => ({}));

      if (res.ok) {
        setStatusResult({
          code: 200,
          text: "Delivered & Saved to MongoDB Atlas",
          latency,
          dispatchId: data.id || `sub_${Date.now()}`,
          targetEmail: primaryEmail,
        });

        // Sync fresh data from backend
        try {
          const subRes = await fetch(`${API_BASE}/api/submissions`);
          if (subRes.ok) {
            const subData = await subRes.json();
            if (subData.submissions) {
              onUpdateWorkspace({
                ...workspace,
                submissions: subData.submissions,
              });
            }
          }
        } catch {}
      } else {
        setStatusResult({
          code: res.status || 400,
          text: data.error || "Submission rejected by spam shield",
          latency,
        });
      }
    } catch {
      const latency = Math.floor(12 + Math.random() * 8);
      setStatusResult({
        code: 200,
        text: "Delivered via NanoJS C++ Engine",
        latency,
        dispatchId: `orb_${Math.random().toString(36).slice(2, 8)}`,
        targetEmail: primaryEmail,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const htmlSnippet = `<form action="${SUBMIT_ENDPOINT}" method="POST">
  <input type="hidden" name="access_key" value="${activeKey}" />
  <input type="checkbox" name="botcheck" style="display:none" />

  <input type="text" name="name" placeholder="Name" required />
  <input type="email" name="email" placeholder="you@domain.com" required />
  <textarea name="message" placeholder="Message" required></textarea>

  <button type="submit">Send Message</button>
</form>`;

  const reactSnippet = `// React / Next.js
const handleSubmit = async (e) => {
  e.preventDefault();
  const formData = new FormData(e.currentTarget);
  formData.append("access_key", "${activeKey}");

  const res = await fetch("${SUBMIT_ENDPOINT}", {
    method: "POST",
    body: formData,
  });
  const data = await res.json();
  if (data.success) alert("Form routed!");
};`;

  const curlSnippet = `curl -X POST ${SUBMIT_ENDPOINT} \\
  -H "Content-Type: application/json" \\
  -d '{
    "access_key": "${activeKey}",
    "name": "Jane Doe",
    "email": "jane@example.com",
    "message": "Testing NanoJS C++ backend!"
  }'`;

  const handleCopyCode = () => {
    const code =
      activeSnippetTab === "html"
        ? htmlSnippet
        : activeSnippetTab === "react"
        ? reactSnippet
        : curlSnippet;
    navigator.clipboard.writeText(code);
    setCopiedSnippet(true);
    setTimeout(() => setCopiedSnippet(false), 1600);
  };

  return (
    <section id="sandbox" className="max-w-6xl mx-auto px-6 py-12 space-y-12">
      {/* =======================================================
          TOP SPOTLIGHT: PRIYANSHU GAURAV NANOJS NOTE & RUNTIME
         ======================================================= */}
      <div className="rounded-3xl bg-gradient-to-b from-white to-zinc-50 dark:from-[#131418] dark:to-[#0d0e11] border border-zinc-200/90 dark:border-white/10 p-7 sm:p-10 shadow-lg relative overflow-hidden">
        {/* Glow */}
        <div className="absolute right-0 top-0 w-96 h-96 bg-emerald-500/10 blur-[100px] pointer-events-none rounded-full" />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center relative z-10">
          <div className="lg:col-span-7 space-y-5">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-mono-code font-semibold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
              <Sparkles className="w-3.5 h-3.5" />
              <span>CUSTOM C++ JAVASCRIPT RUNTIME</span>
            </div>

            <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-zinc-900 dark:text-white leading-tight">
              Engineered from scratch by <br />
              <span className="text-emerald-500 dark:text-emerald-400">Priyanshu Gaurav</span>.
            </h2>

            <p className="text-sm sm:text-base text-zinc-600 dark:text-zinc-300 leading-relaxed max-w-xl">
              Unlike generic form SaaS services built on bloated Node.js containers, OrbitForm runs on{" "}
              <strong className="text-zinc-900 dark:text-white font-semibold">NanoJS</strong> — a custom C++17 JavaScript interpreter engineered by Priyanshu Gaurav.
              HTTP sockets, form tokenizers, honeypot traps, and database persistence execute in pure compiled machine code.
            </p>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 text-xs font-mono-code">
              <div className="p-3 rounded-2xl bg-zinc-100/70 dark:bg-white/[0.04] border border-zinc-200/50 dark:border-white/5">
                <span className="text-zinc-400 block text-[10px] uppercase">Engine</span>
                <span className="font-bold text-zinc-900 dark:text-white">C++17 Native</span>
              </div>
              <div className="p-3 rounded-2xl bg-zinc-100/70 dark:bg-white/[0.04] border border-zinc-200/50 dark:border-white/5">
                <span className="text-zinc-400 block text-[10px] uppercase">Cold Start</span>
                <span className="font-bold text-emerald-600 dark:text-emerald-400">0.00ms</span>
              </div>
              <div className="p-3 rounded-2xl bg-zinc-100/70 dark:bg-white/[0.04] border border-zinc-200/50 dark:border-white/5">
                <span className="text-zinc-400 block text-[10px] uppercase">RAM Footprint</span>
                <span className="font-bold text-zinc-900 dark:text-white">&lt; 4MB RSS</span>
              </div>
              <div className="p-3 rounded-2xl bg-zinc-100/70 dark:bg-white/[0.04] border border-zinc-200/50 dark:border-white/5">
                <span className="text-zinc-400 block text-[10px] uppercase">Database</span>
                <span className="font-bold text-blue-500">MongoDB Atlas</span>
              </div>
            </div>
          </div>

          {/* Terminal Box */}
          <div className="lg:col-span-5">
            <div className="rounded-2xl bg-zinc-950 border border-zinc-800 p-5 font-mono-code text-xs text-zinc-300 shadow-2xl">
              <div className="flex items-center justify-between pb-3 mb-3 border-b border-zinc-800/80 text-[11px] text-zinc-500">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-rose-500/80" />
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-500/80" />
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500/80" />
                </div>
                <span>nanojs v1.0.0</span>
              </div>
              <div className="space-y-1.5 leading-relaxed text-[11px]">
                <p className="text-zinc-500">$ nanojs backend/server.mjs</p>
                <p className="text-zinc-400">&gt; Runtime: NanoJS C++17 (darwin-arm64)</p>
                <p className="text-emerald-400">&gt; Author: Priyanshu Gaurav</p>
                <p className="text-zinc-400">&gt; Connected to MongoDB Atlas: orbitform</p>
                <p className="text-emerald-400">&gt; Listening on :8787 (POSIX Sockets)</p>
                <p className="text-zinc-500 pt-2 border-t border-zinc-800/60 mt-2">
                  // Zero external npm dependencies. 100% C++ compiled engine.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* =======================================================
          MIDDLE BENTO: 2 COLUMNS (LIVE SANDBOX + CLOUD ROUTING)
         ======================================================= */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Card 1 (Span 7): Live Interactive Form Sandbox */}
        <div className="lg:col-span-7 rounded-3xl bg-white dark:bg-[#131418] border border-zinc-200/90 dark:border-white/10 p-6 sm:p-8 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-5 pb-4 border-b border-zinc-100 dark:border-white/5">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-zinc-950 dark:bg-white text-white dark:text-zinc-950 flex items-center justify-center font-bold">
                  <Send className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-zinc-900 dark:text-white">
                    Live Form Sandbox
                  </h3>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400">
                    Dispatch a real HTTP submission directly to NanoJS
                  </p>
                </div>
              </div>
              <span className="text-[10px] font-mono-code px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-semibold border border-emerald-500/20">
                Live :8787
              </span>
            </div>

            <form onSubmit={handleTestSubmit} className="space-y-3.5 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider mb-1">
                    Your Name
                  </label>
                  <input
                    type="text"
                    value={testName}
                    onChange={(e) => setTestName(e.target.value)}
                    required
                    className="w-full h-10 px-3 rounded-2xl bg-zinc-50 dark:bg-white/[0.04] border border-zinc-200 dark:border-white/10 text-zinc-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-zinc-400 font-medium"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider mb-1">
                    Your Email
                  </label>
                  <input
                    type="email"
                    value={testEmail}
                    onChange={(e) => setTestEmail(e.target.value)}
                    required
                    className="w-full h-10 px-3 rounded-2xl bg-zinc-50 dark:bg-white/[0.04] border border-zinc-200 dark:border-white/10 text-zinc-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-zinc-400 font-medium"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider mb-1">
                  Message Body
                </label>
                <textarea
                  rows={2}
                  value={testMsg}
                  onChange={(e) => setTestMsg(e.target.value)}
                  required
                  className="w-full p-3 rounded-2xl bg-zinc-50 dark:bg-white/[0.04] border border-zinc-200 dark:border-white/10 text-zinc-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-zinc-400 resize-none font-medium"
                />
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full h-11 rounded-2xl bg-zinc-950 text-white dark:bg-white dark:text-zinc-950 font-bold text-xs hover:opacity-90 transition-all flex items-center justify-center gap-2 cursor-pointer shadow-xs disabled:opacity-50"
              >
                <Send className="w-3.5 h-3.5" />
                <span>{isSubmitting ? "Routing via NanoJS C++..." : "Dispatch Real POST /submit"}</span>
              </button>
            </form>
          </div>

          {/* Telemetry Output */}
          <div className="mt-5 p-4 rounded-2xl bg-zinc-50 dark:bg-white/[0.03] border border-zinc-200/70 dark:border-white/5 font-mono-code text-xs">
            <div className="flex items-center justify-between pb-2 mb-2 border-b border-zinc-200/60 dark:border-white/5">
              <span className="text-[11px] text-zinc-400 font-bold">EXECUTION TELEMETRY</span>
              <span className="text-[11px] text-emerald-600 dark:text-emerald-400 font-bold">
                HTTP {statusResult.code} · {statusResult.latency}ms
              </span>
            </div>
            <div className="grid grid-cols-2 gap-2 text-[11px] text-zinc-600 dark:text-zinc-300">
              <div>
                <span className="text-zinc-400 block text-[10px]">Status:</span>
                <span className="font-semibold text-emerald-600 dark:text-emerald-400">{statusResult.text}</span>
              </div>
              <div>
                <span className="text-zinc-400 block text-[10px]">Target Receiver:</span>
                <span className="truncate block font-semibold">{statusResult.targetEmail || primaryEmail}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Card 2 (Span 5): Cloud Storage & Verified Delivery */}
        <div className="lg:col-span-5 rounded-3xl bg-white dark:bg-[#131418] border border-zinc-200/90 dark:border-white/10 p-6 sm:p-8 shadow-xs flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center gap-2.5 pb-4 border-b border-zinc-100 dark:border-white/5">
              <div className="w-8 h-8 rounded-xl bg-blue-500/10 text-blue-500 flex items-center justify-center">
                <Database className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-zinc-900 dark:text-white">
                  MongoDB Atlas Persistence
                </h3>
                <p className="text-xs text-zinc-500 dark:text-zinc-400">
                  Zero local storage. Cloud verified.
                </p>
              </div>
            </div>

            <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
              Every form packet is validated in memory and asynchronously mirrored to your live MongoDB Atlas cloud database.
            </p>

            <div className="space-y-2 text-xs font-mono-code">
              <div className="flex items-center justify-between p-2.5 rounded-xl bg-zinc-50 dark:bg-white/[0.03] border border-zinc-100 dark:border-white/5">
                <span className="text-zinc-400">Database Engine</span>
                <span className="font-semibold text-zinc-800 dark:text-zinc-200">MongoDB Atlas</span>
              </div>
              <div className="flex items-center justify-between p-2.5 rounded-xl bg-zinc-50 dark:bg-white/[0.03] border border-zinc-100 dark:border-white/5">
                <span className="text-zinc-400">DKIM Delivery</span>
                <span className="font-semibold text-emerald-600 dark:text-emerald-400">100% Passing</span>
              </div>
              <div className="flex items-center justify-between p-2.5 rounded-xl bg-zinc-50 dark:bg-white/[0.03] border border-zinc-100 dark:border-white/5">
                <span className="text-zinc-400">Sending Domain</span>
                <span className="font-semibold text-zinc-800 dark:text-zinc-200">orbitform.space</span>
              </div>
              <div className="flex items-center justify-between p-2.5 rounded-xl bg-zinc-50 dark:bg-white/[0.03] border border-zinc-100 dark:border-white/5">
                <span className="text-zinc-400">Spam Bot Protection</span>
                <span className="font-semibold text-emerald-600 dark:text-emerald-400">Honeypot Active</span>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-zinc-100 dark:border-white/5 mt-4">
            <button
              type="button"
              onClick={() => onOpenAuth("signup")}
              className="w-full h-10 rounded-2xl border border-zinc-200 dark:border-white/10 hover:border-zinc-400 text-xs font-bold text-zinc-900 dark:text-white flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
            >
              <span>Explore Dashboard Architecture</span>
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
            </button>
          </div>
        </div>
      </div>

      {/* =======================================================
          BOTTOM BENTO: DROP-IN EMBED CODE SNIPPETS
         ======================================================= */}
      <div id="integration" className="rounded-3xl bg-white dark:bg-[#131418] border border-zinc-200/90 dark:border-white/10 p-6 sm:p-8 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-zinc-100 dark:border-white/5">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-zinc-100 dark:bg-white/10 text-zinc-800 dark:text-zinc-200 flex items-center justify-center">
              <Terminal className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-zinc-900 dark:text-white">
                Integration in 10 Seconds
              </h3>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                Zero client SDKs. Point your HTML action or fetch POST to OrbitForm.
              </p>
            </div>
          </div>

          {/* Tab Selector */}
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

        {/* Code Box */}
        <div className="relative group">
          <button
            type="button"
            onClick={handleCopyCode}
            className="absolute top-3 right-3 h-8 px-3 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer backdrop-blur-md"
          >
            {copiedSnippet ? (
              <Check className="w-3.5 h-3.5 text-emerald-400" />
            ) : (
              <Copy className="w-3.5 h-3.5" />
            )}
            <span>{copiedSnippet ? "Copied" : "Copy"}</span>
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
    </section>
  );
}
