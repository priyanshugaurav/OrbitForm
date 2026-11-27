import { useState } from "react";
import { Check, Copy } from "lucide-react";

const SNIPPETS = {
  html: `<form action="https://api.orbitform.space/submit" method="POST">
  <input type="hidden" name="access_key" value="orb_live_9f4a2c8e1d70b643" />
  <input type="checkbox" name="botcheck" style="display:none" />

  <input type="text" name="name" placeholder="Name" required />
  <input type="email" name="email" placeholder="you@company.com" required />
  <textarea name="message" required></textarea>

  <button type="submit">Send Message</button>
</form>`,
  fetch: `const res = await fetch("https://api.orbitform.space/submit", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({
    access_key: "orb_live_9f4a2c8e1d70b643",
    name: "Aarav Mehta",
    email: "aarav@linearstack.dev",
    message: "Routing contact leads through OrbitForm."
  })
});

const data = await res.json();`,
  curl: `curl -X POST https://api.orbitform.space/submit \\
  -H "Content-Type: application/json" \\
  -d '{
    "access_key": "orb_live_9f4a2c8e1d70b643",
    "name": "Aarav Mehta",
    "email": "aarav@linearstack.dev",
    "message": "Ping from CLI"
  }'`,
};

const EVENTS = {
  "submission.created": {
    label: "Webhook Payload",
    headers: {
      POST: "https://your-api.com/webhooks/orbitform",
      "Content-Type": "application/json",
      "X-OrbitForm-Event": "submission.created",
      "X-OrbitForm-Delivery": "del_81f92a0c",
    },
    body: {
      event: "submission.created",
      project: "orbitform-prod",
      submission_id: "sub_01J9K4X2",
      timestamp: "2026-11-25T08:25:14Z",
      data: {
        name: "Aarav Mehta",
        email: "aarav@linearstack.dev",
        message: "Looking to route 12 static landing page forms through orbitform.space.",
      },
    },
  },
  "email.dispatch": {
    label: "Email Dispatch Job",
    headers: {
      POST: "https://api.orbitform.space/internal/mail",
      Authorization: "Bearer orb_sys_••••••••••••",
      "Content-Type": "application/json",
    },
    body: {
      from: "OrbitForm <noreply@orbitform.space>",
      to: ["priyanshu@orbitform.space"],
      reply_to: "aarav@linearstack.dev",
      subject: "New Submission — orbitform-prod",
      tags: [{ name: "project", value: "orbitform-prod" }],
    },
  },
};

export function WebhooksSection({ accessKey }: { accessKey: string }) {
  const [codeTab, setCodeTab] = useState<keyof typeof SNIPPETS>("html");
  const [eventTab, setEventTab] = useState<keyof typeof EVENTS>("submission.created");
  const [copied, setCopied] = useState(false);

  const activeCode = SNIPPETS[codeTab].replace("orb_live_9f4a2c8e1d70b643", accessKey);
  const activeEvent = EVENTS[eventTab];

  const handleCopy = () => {
    navigator.clipboard.writeText(activeCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <section id="webhooks" className="py-20 border-t border-zinc-200/80 dark:border-zinc-800/80">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 space-y-16">
        {/* Webhooks & Resend Pipeline */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-start">
          <div>
            <p className="text-[11px] font-mono-code uppercase tracking-[0.14em] text-amber-600 dark:text-amber-400 mb-2">
              03 // Webhooks & Mail Pipeline
            </p>
            <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
              One POST triggers instant mail and every connected webhook.
            </h2>
            <p className="text-sm text-zinc-600 dark:text-zinc-400 mt-3 leading-relaxed">
              Every valid submission passes key and disposable checks, sends an email from{" "}
              <code className="font-mono-code text-zinc-800 dark:text-zinc-200">orbitform.space</code>, and fans out structured JSON payloads to your endpoints.
            </p>

            <div className="mt-6 border border-zinc-200 dark:border-zinc-800 divide-y divide-zinc-200 dark:divide-zinc-800">
              {[
                ["01 Validate", "Verify access_key, origin allowlist, and honeypot botcheck."],
                ["02 Mail Delivery", "Dispatch HTML email + optional auto-responder from noreply@orbitform.space."],
                ["03 Fan-out Webhooks", "POST JSON event payload with X-OrbitForm-Event headers."],
              ].map(([step, detail]) => (
                <div
                  key={step}
                  className="flex items-baseline gap-3 p-3.5 bg-white dark:bg-[#0b0b0e]"
                >
                  <span className="font-mono-code text-xs font-medium text-amber-600 dark:text-amber-400 shrink-0">
                    {step}
                  </span>
                  <span className="text-xs text-zinc-600 dark:text-zinc-400">{detail}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Right: Live Payload Inspector */}
          <div className="border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#0b0b0e] overflow-hidden">
            <div className="px-4 py-2.5 border-b border-zinc-200 dark:border-zinc-800 bg-zinc-50/70 dark:bg-[#101014] flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                {(Object.keys(EVENTS) as (keyof typeof EVENTS)[]).map((key) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setEventTab(key)}
                    className={`px-2.5 py-1 rounded text-[11px] font-mono-code transition-colors cursor-pointer ${
                      eventTab === key
                        ? "bg-amber-500 text-zinc-950 font-semibold"
                        : "text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-200"
                    }`}
                  >
                    {EVENTS[key].label}
                  </button>
                ))}
              </div>
              <span className="text-[11px] font-mono-code text-emerald-600 dark:text-emerald-400">
                200 OK
              </span>
            </div>

            <div className="p-4 border-b border-zinc-200/80 dark:border-zinc-800/80 space-y-1.5 bg-zinc-50/30 dark:bg-[#09090c]">
              {Object.entries(activeEvent.headers).map(([k, v]) => (
                <div key={k} className="flex flex-wrap gap-2 text-[11px] font-mono-code">
                  <span className="text-zinc-400">{k}:</span>
                  <span className="text-zinc-700 dark:text-zinc-300 break-all">{v}</span>
                </div>
              ))}
            </div>

            <pre className="p-4 text-[12px] font-mono-code text-zinc-800 dark:text-zinc-200 overflow-x-auto leading-relaxed">
              {JSON.stringify(activeEvent.body, null, 2)}
            </pre>
          </div>
        </div>

        {/* Quickstart / Integration Code */}
        <div id="quickstart" className="grid grid-cols-1 lg:grid-cols-[320px_1fr] gap-8 items-start pt-4">
          <div>
            <p className="text-[11px] font-mono-code uppercase tracking-[0.14em] text-amber-600 dark:text-amber-400 mb-2">
              04 // Integration
            </p>
            <h3 className="text-xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
              Drop into any form.
            </h3>
            <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-2.5 leading-relaxed">
              Use your generated access key directly inside an HTML form, client fetch handler, or shell script.
            </p>
          </div>

          <div className="border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#0b0b0e] overflow-hidden">
            <div className="px-4 py-2.5 border-b border-zinc-200 dark:border-zinc-800 bg-zinc-50/70 dark:bg-[#101014] flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                {(
                  [
                    ["html", "HTML Form"],
                    ["fetch", "Fetch / React"],
                    ["curl", "cURL"],
                  ] as const
                ).map(([id, label]) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setCodeTab(id)}
                    className={`px-2.5 py-1 rounded text-[11px] font-mono-code transition-colors cursor-pointer ${
                      codeTab === id
                        ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900 font-medium"
                        : "text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-200"
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1 px-2 py-1 rounded border border-zinc-200 dark:border-zinc-800 text-[11px] font-mono-code text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-900 cursor-pointer"
              >
                {copied ? <Check className="w-3 h-3 text-emerald-500" /> : <Copy className="w-3 h-3" />}
                <span>{copied ? "Copied" : "Copy"}</span>
              </button>
            </div>
            <pre className="p-4 text-[12px] font-mono-code text-zinc-800 dark:text-zinc-200 overflow-x-auto leading-relaxed">
              {activeCode}
            </pre>
          </div>
        </div>

        {/* Runtime Specs Strip (matching NanoJS aesthetic) */}
        <div className="grid grid-cols-2 sm:grid-cols-4 border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#0b0b0e] divide-y sm:divide-y-0 sm:divide-x divide-zinc-200 dark:divide-zinc-800">
          {[
            ["Backend Engine", "NanoJS (C++17)"],
            ["Mail Transport", "Verified DKIM · orbitform.space"],
            ["Client Storage", "LocalStorage (Phase 1)"],
            ["Auth Mode", "Email / Password"],
          ].map(([k, v]) => (
            <div key={k} className="px-4 py-3">
              <p className="text-[10px] font-mono-code uppercase tracking-wider text-zinc-400">
                {k}
              </p>
              <p className="text-xs font-mono-code font-medium text-zinc-900 dark:text-zinc-100 mt-1">
                {v}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
