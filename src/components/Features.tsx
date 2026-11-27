import { Mail, Webhook, ShieldCheck, Zap, Lock, Code2 } from "lucide-react";

const FEATURES = [
  {
    icon: <Mail className="w-5 h-5 text-emerald-500" />,
    iconBg: "bg-emerald-500/10 dark:bg-emerald-500/15 border-emerald-500/20",
    badge: "01 // MAIL ROUTE",
    title: "Verified Email Trajectory",
    desc: "Route every submission directly to your login inbox through orbitform.space, with Reply-To set to the submitter.",
  },
  {
    icon: <Webhook className="w-5 h-5 text-blue-500" />,
    iconBg: "bg-blue-500/10 dark:bg-blue-500/15 border-blue-500/20",
    badge: "02 // FAN-OUT",
    title: "Webhook Constellation",
    desc: "Broadcast real-time JSON payloads to Discord, Slack, Zapier, or your private API servers simultaneously.",
  },
  {
    icon: <ShieldCheck className="w-5 h-5 text-amber-500" />,
    iconBg: "bg-amber-500/10 dark:bg-amber-500/15 border-amber-500/20",
    badge: "03 // FILTER",
    title: "Spam & Bot Shield",
    desc: "Silently drop automated spam bots with invisible honeypots and reject temporary 10-minute email domains.",
  },
  {
    icon: <Zap className="w-5 h-5 text-indigo-500" />,
    iconBg: "bg-indigo-500/10 dark:bg-indigo-500/15 border-indigo-500/20",
    badge: "04 // RUNTIME",
    title: "NanoJS Native Engine",
    desc: "Built to run form ingestion and HTTP job queues directly on your custom C++17 JavaScript interpreter without Node.js.",
  },
  {
    icon: <Lock className="w-5 h-5 text-rose-500" />,
    iconBg: "bg-rose-500/10 dark:bg-rose-500/15 border-rose-500/20",
    badge: "05 // SECURITY",
    title: "Strict Privacy Mode",
    desc: "Forward submissions instantly without keeping any form values stored at rest on the server.",
  },
  {
    icon: <Code2 className="w-5 h-5 text-cyan-500" />,
    iconBg: "bg-cyan-500/10 dark:bg-cyan-500/15 border-cyan-500/20",
    badge: "06 // DROP-IN",
    title: "Zero Client SDK",
    desc: "Point any standard HTML <form action> or client fetch request to /submit using your project access key.",
  },
];

export function Features() {
  return (
    <section id="features" className="py-24 border-t border-zinc-100 dark:border-white/[0.06] relative">
      <div className="max-w-6xl mx-auto px-6">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <p className="text-xs uppercase tracking-widest text-blue-600 dark:text-blue-400 font-semibold mb-3">
            Planetary Architecture
          </p>
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-zinc-950 dark:text-white">
            Everything your forms need. Nothing extra.
          </h2>
          <p className="text-zinc-500 dark:text-zinc-400 text-sm sm:text-base mt-4 leading-relaxed">
            Designed for developers who want reliable form routing without writing backend handlers or dealing with complicated serverless configs.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {FEATURES.map((item, idx) => (
            <div
              key={idx}
              className="p-7 rounded-3xl bg-white dark:bg-[#101015] border border-zinc-200/80 dark:border-white/[0.08] hover:border-zinc-300 dark:hover:border-white/[0.16] transition-all hover:shadow-[0_8px_30px_rgb(0,0,0,0.04)] dark:hover:shadow-[0_12px_40px_rgb(0,0,0,0.5)] group"
            >
              <div className="flex items-center justify-between mb-5">
                <div className={`w-10 h-10 rounded-2xl ${item.iconBg} border flex items-center justify-center transition-transform group-hover:scale-105`}>
                  {item.icon}
                </div>
                <span className="text-[10px] font-mono-code text-zinc-400 dark:text-zinc-500">
                  {item.badge}
                </span>
              </div>
              <h3 className="text-base font-semibold text-zinc-900 dark:text-zinc-100 mb-2">
                {item.title}
              </h3>
              <p className="text-sm text-zinc-500 dark:text-zinc-400 leading-relaxed">
                {item.desc}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
