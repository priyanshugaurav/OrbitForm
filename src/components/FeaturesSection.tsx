const PIPELINE_SPECS = [
  {
    num: "01",
    tag: "DKIM · orbitform.space",
    title: "Verified email delivery",
    description:
      "Every submission formats cleanly and sends from noreply@orbitform.space directly to your login inbox, with Reply-To mapped to the submitter.",
  },
  {
    num: "02",
    tag: "HTTP POST Fan-out",
    title: "Real-time webhooks",
    description:
      "Dispatch structured JSON payloads simultaneously to Slack, Discord, Zapier, or custom endpoints with latency and response logging.",
  },
  {
    num: "03",
    tag: "NanoJS Runtime",
    title: "Custom C++ backend engine",
    description:
      "Designed to execute form parsing, spam rules, DKIM transport calls, and webhook jobs directly on your NanoJS runtime — zero Node.js.",
  },
  {
    num: "04",
    tag: "Spam Shield",
    title: "Disposable & bot filtering",
    description:
      "Drop automated bots via hidden botcheck honeypots and reject disposable email providers before they trigger mail or webhooks.",
  },
  {
    num: "05",
    tag: "Privacy Mode",
    title: "Pass-through routing",
    description:
      "Flip strict privacy mode on to forward payloads straight to your inbox and webhooks without keeping submission bodies stored.",
  },
  {
    num: "06",
    tag: "Zero SDK",
    title: "Plain HTML or Fetch",
    description:
      "Point a native <form action> attribute, React fetch call, or cURL script straight to /submit using your project access key.",
  },
];

export function FeaturesSection() {
  return (
    <section id="features" className="py-20 border-t border-zinc-200/80 dark:border-zinc-800/80">
      <div className="max-w-5xl mx-auto px-4 sm:px-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-[11px] font-mono-code uppercase tracking-[0.14em] text-amber-600 dark:text-amber-400 mb-2">
              02 // How OrbitForm Works
            </p>
            <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
              Built like a packet router, not a bloated form SaaS.
            </h2>
          </div>
          <span className="text-xs font-mono-code text-zinc-500">
            6 core primitives
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 border-t border-l border-zinc-200 dark:border-zinc-800">
          {PIPELINE_SPECS.map((item) => (
            <div
              key={item.num}
              className="p-6 border-r border-b border-zinc-200 dark:border-zinc-800 bg-white/70 dark:bg-[#0a0a0d]/80 hover:bg-zinc-50 dark:hover:bg-[#0f0f14] transition-colors"
            >
              <div className="flex items-center justify-between mb-4">
                <span className="text-xs font-mono-code font-semibold text-amber-600 dark:text-amber-400">
                  {item.num}
                </span>
                <span className="text-[11px] font-mono-code text-zinc-400 dark:text-zinc-500">
                  {item.tag}
                </span>
              </div>
              <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100 mb-2">
                {item.title}
              </h3>
              <p className="text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
                {item.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
