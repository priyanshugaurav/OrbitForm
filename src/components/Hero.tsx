import { ArrowRight, Terminal, Zap, Mail, Cpu, Database } from "lucide-react";

interface HeroProps {
  onOpenAuth: (mode: "login" | "signup") => void;
}

export function Hero({ onOpenAuth }: HeroProps) {
  return (
    <section className="relative pt-16 sm:pt-24 pb-12 text-center max-w-5xl mx-auto px-6 overflow-hidden">
      {/* Subtle radial glow background */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[300px] bg-gradient-to-tr from-emerald-500/10 via-blue-500/10 to-transparent blur-[90px] rounded-full pointer-events-none -z-10" />

      {/* Priyanshu Gaurav Custom Engine Badge */}
      <div className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full border border-zinc-200/90 dark:border-white/10 bg-white/90 dark:bg-[#121316]/90 text-xs font-mono-code text-zinc-700 dark:text-zinc-300 mb-8 shadow-xs backdrop-blur-md transition-all hover:border-emerald-500/40">
        <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
        <span className="font-semibold text-zinc-900 dark:text-white">Powered by NanoJS</span>
        <span className="text-zinc-400">•</span>
        <span className="text-emerald-600 dark:text-emerald-400">Custom C++ Engine by Priyanshu Gaurav</span>
      </div>

      {/* Bold Sleek Headline */}
      <h1 className="text-4xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight text-zinc-950 dark:text-white leading-[1.06] mb-6">
        Form endpoints without servers. <br />
        <span className="text-zinc-400 dark:text-zinc-500 font-light">
          Engineered in native C++ for pure speed.
        </span>
      </h1>

      {/* Crisp Subtitle */}
      <p className="text-sm sm:text-base text-zinc-600 dark:text-zinc-400 max-w-2xl mx-auto leading-relaxed mb-10 font-normal">
        Drop one access key into any static HTML form or client-side fetch request.
        Incoming leads are screened against bot traps, persisted to MongoDB Atlas,
        and forwarded directly to your personal email with zero Node.js overhead.
      </p>

      {/* Action Buttons */}
      <div className="flex flex-wrap items-center justify-center gap-3.5 mb-14">
        <button
          type="button"
          onClick={() => onOpenAuth("signup")}
          className="inline-flex items-center gap-2 px-7 py-3 rounded-full bg-zinc-950 dark:bg-white text-white dark:text-zinc-950 text-xs font-bold hover:opacity-90 transition-all shadow-md cursor-pointer"
        >
          <span>Get Free Access Key</span>
          <ArrowRight className="w-4 h-4" />
        </button>

        <a
          href="#sandbox"
          className="inline-flex items-center gap-2 px-6 py-3 rounded-full border border-zinc-200 dark:border-white/10 bg-white/70 dark:bg-zinc-900/60 text-zinc-700 dark:text-zinc-300 text-xs font-semibold hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors backdrop-blur-sm"
        >
          <Terminal className="w-3.5 h-3.5 text-zinc-400" />
          <span>Live Form Sandbox</span>
        </a>
      </div>

      {/* Micro-Metrics Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 max-w-3xl mx-auto pt-6 border-t border-zinc-200/60 dark:border-white/[0.06] text-left">
        <div className="flex items-center gap-3 p-2.5 rounded-2xl bg-zinc-50/50 dark:bg-white/[0.02] border border-zinc-200/40 dark:border-white/5">
          <Zap className="w-4 h-4 text-emerald-500 shrink-0" />
          <div>
            <p className="text-xs font-bold text-zinc-900 dark:text-zinc-100">&lt; 14ms</p>
            <p className="text-[10px] text-zinc-400 font-mono-code">NanoJS Latency</p>
          </div>
        </div>

        <div className="flex items-center gap-3 p-2.5 rounded-2xl bg-zinc-50/50 dark:bg-white/[0.02] border border-zinc-200/40 dark:border-white/5">
          <Mail className="w-4 h-4 text-blue-500 shrink-0" />
          <div>
            <p className="text-xs font-bold text-zinc-900 dark:text-zinc-100">orbitform.space</p>
            <p className="text-[10px] text-zinc-400 font-mono-code">Verified DKIM</p>
          </div>
        </div>

        <div className="flex items-center gap-3 p-2.5 rounded-2xl bg-zinc-50/50 dark:bg-white/[0.02] border border-zinc-200/40 dark:border-white/5">
          <Cpu className="w-4 h-4 text-purple-500 shrink-0" />
          <div>
            <p className="text-xs font-bold text-zinc-900 dark:text-zinc-100">NanoJS C++17</p>
            <p className="text-[10px] text-zinc-400 font-mono-code">By Priyanshu</p>
          </div>
        </div>

        <div className="flex items-center gap-3 p-2.5 rounded-2xl bg-zinc-50/50 dark:bg-white/[0.02] border border-zinc-200/40 dark:border-white/5">
          <Database className="w-4 h-4 text-amber-500 shrink-0" />
          <div>
            <p className="text-xs font-bold text-zinc-900 dark:text-zinc-100">MongoDB Atlas</p>
            <p className="text-[10px] text-zinc-400 font-mono-code">Live Cloud DB</p>
          </div>
        </div>
      </div>
    </section>
  );
}
