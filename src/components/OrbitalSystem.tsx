import { useState } from "react";
import {
  FileCode,
  Terminal,
  Layers,
  Mail,
  Webhook,
  Send,
  CheckCircle2,
  Radio,
} from "lucide-react";

interface OrbitalSystemProps {
  onFireTest?: (payload: { name: string; email: string; message: string }) => void;
}

function ReactIcon({ className = "w-3.5 h-3.5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} stroke="currentColor" strokeWidth="2">
      <ellipse cx="12" cy="12" rx="10" ry="4.2" />
      <ellipse cx="12" cy="12" rx="10" ry="4.2" transform="rotate(60 12 12)" />
      <ellipse cx="12" cy="12" rx="10" ry="4.2" transform="rotate(120 12 12)" />
      <circle cx="12" cy="12" r="1.6" fill="currentColor" />
    </svg>
  );
}

function SlackIcon({ className = "w-3.5 h-3.5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} stroke="currentColor" strokeWidth="2.2">
      <path d="M4 9h16M4 15h16M10 3v18M16 3v18" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function DiscordIcon({ className = "w-3.5 h-3.5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
      <path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028c.462-.63.874-1.295 1.226-1.994.021-.041.001-.09-.041-.106a13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.929 1.793 8.18 1.793 12.061 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.894.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.028zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418z" />
    </svg>
  );
}

export function OrbitalSystem({ onFireTest }: OrbitalSystemProps) {
  const [isFiring, setIsFiring] = useState(false);
  const [pulseRings, setPulseRings] = useState(false);
  const [lastDelivered, setLastDelivered] = useState(false);
  const [activeTooltip, setActiveTooltip] = useState<string | null>(null);

  const handleFire = () => {
    setIsFiring(true);
    setPulseRings(true);
    setLastDelivered(false);

    setTimeout(() => {
      setPulseRings(false);
    }, 1100);

    setTimeout(() => {
      setIsFiring(false);
      setLastDelivered(true);
      onFireTest?.({
        name: "Elena Rostova",
        email: "elena@orbitform.space",
        message: "Orbital submission routed through NanoJS to Mail & Discord.",
      });
    }, 1300);
  };

  return (
    <div className="relative w-full max-w-4xl mx-auto px-4 select-none pause-on-hover">
      {/* Radiant Celestial Halo behind the entire orbital plane */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[460px] sm:w-[560px] h-[340px] bg-gradient-to-tr from-blue-600/10 via-indigo-500/12 to-purple-600/10 dark:from-blue-500/18 dark:via-indigo-500/18 dark:to-purple-500/12 blur-[80px] rounded-full pointer-events-none -z-10" />

      {/* Orbit Canvas: Scaled and calibrated to be 100% visible above the fold */}
      <div className="relative flex items-center justify-center h-[420px] sm:h-[460px] overflow-visible">
        {/* ========================================================
            OUTER ORBITAL TRACK (Radius 230px -> 460px diameter)
            Hosts delivery satellites: Mail Route, Slack, Discord, Webhook
           ======================================================== */}
        <div
          className={`absolute w-[380px] h-[380px] sm:w-[460px] sm:h-[460px] rounded-full border border-dashed transition-all duration-700 pointer-events-none ${
            pulseRings
              ? "border-emerald-500/70 shadow-[0_0_25px_rgba(16,185,129,0.25)] animate-orbit-pulse"
              : "border-zinc-200/90 dark:border-white/[0.08]"
          }`}
        />

        {/* Outer Orbit Revolving Layer */}
        <div className="absolute w-[380px] h-[380px] sm:w-[460px] sm:h-[460px] rounded-full animate-orbit-ring-outer pointer-events-none">
          {/* Satellite 1: Resend (at top 0°) */}
          <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-auto">
            <div className="animate-satellite-counter-outer">
              <button
                type="button"
                onMouseEnter={() => setActiveTooltip("resend")}
                onMouseLeave={() => setActiveTooltip(null)}
                className="group flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white/95 dark:bg-[#111118]/95 border border-zinc-200 dark:border-white/[0.1] shadow-md dark:shadow-[0_4px_20px_-4px_rgba(0,0,0,0.7)] backdrop-blur-md hover:scale-105 hover:border-emerald-500/50 transition-all text-left cursor-pointer"
              >
                <div className="w-6 h-6 rounded-lg bg-emerald-500/10 dark:bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                  <Mail className="w-3 h-3" />
                </div>
                <div className="hidden sm:block pr-0.5">
                  <p className="text-[10px] font-semibold text-zinc-900 dark:text-zinc-100 leading-tight">
                    Mail Route
                  </p>
                  <p className="text-[8.5px] text-emerald-600 dark:text-emerald-400 font-mono-code">
                    orbitform.space
                  </p>
                </div>
              </button>
            </div>
          </div>

          {/* Satellite 2: Slack (at right 90°) */}
          <div className="absolute top-1/2 right-0 translate-x-1/2 -translate-y-1/2 pointer-events-auto">
            <div className="animate-satellite-counter-outer">
              <button
                type="button"
                onMouseEnter={() => setActiveTooltip("slack")}
                onMouseLeave={() => setActiveTooltip(null)}
                className="group flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white/95 dark:bg-[#111118]/95 border border-zinc-200 dark:border-white/[0.1] shadow-md dark:shadow-[0_4px_20px_-4px_rgba(0,0,0,0.7)] backdrop-blur-md hover:scale-105 hover:border-rose-500/50 transition-all text-left cursor-pointer"
              >
                <div className="w-6 h-6 rounded-lg bg-rose-500/10 dark:bg-rose-500/15 text-[#E01E5A] flex items-center justify-center shrink-0">
                  <SlackIcon className="w-3 h-3" />
                </div>
                <div className="hidden sm:block pr-0.5">
                  <p className="text-[10px] font-semibold text-zinc-900 dark:text-zinc-100 leading-tight">
                    Slack Sync
                  </p>
                  <p className="text-[8.5px] text-zinc-400 font-mono-code">#leads-channel</p>
                </div>
              </button>
            </div>
          </div>

          {/* Satellite 3: Discord (at bottom 180°) */}
          <div className="absolute bottom-0 left-1/2 -translate-x-1/2 translate-y-1/2 pointer-events-auto">
            <div className="animate-satellite-counter-outer">
              <button
                type="button"
                onMouseEnter={() => setActiveTooltip("discord")}
                onMouseLeave={() => setActiveTooltip(null)}
                className="group flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white/95 dark:bg-[#111118]/95 border border-zinc-200 dark:border-white/[0.1] shadow-md dark:shadow-[0_4px_20px_-4px_rgba(0,0,0,0.7)] backdrop-blur-md hover:scale-105 hover:border-indigo-500/50 transition-all text-left cursor-pointer"
              >
                <div className="w-6 h-6 rounded-lg bg-indigo-500/10 dark:bg-indigo-500/15 text-[#5865F2] flex items-center justify-center shrink-0">
                  <DiscordIcon className="w-3 h-3" />
                </div>
                <div className="hidden sm:block pr-0.5">
                  <p className="text-[10px] font-semibold text-zinc-900 dark:text-zinc-100 leading-tight">
                    Discord Bot
                  </p>
                  <p className="text-[8.5px] text-zinc-400 font-mono-code">Webhook Ping</p>
                </div>
              </button>
            </div>
          </div>

          {/* Satellite 4: Custom API (at left 270°) */}
          <div className="absolute top-1/2 left-0 -translate-x-1/2 -translate-y-1/2 pointer-events-auto">
            <div className="animate-satellite-counter-outer">
              <button
                type="button"
                onMouseEnter={() => setActiveTooltip("api")}
                onMouseLeave={() => setActiveTooltip(null)}
                className="group flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white/95 dark:bg-[#111118]/95 border border-zinc-200 dark:border-white/[0.1] shadow-md dark:shadow-[0_4px_20px_-4px_rgba(0,0,0,0.7)] backdrop-blur-md hover:scale-105 hover:border-blue-500/50 transition-all text-left cursor-pointer"
              >
                <div className="w-6 h-6 rounded-lg bg-blue-500/10 dark:bg-blue-500/15 text-blue-500 flex items-center justify-center shrink-0">
                  <Webhook className="w-3 h-3" />
                </div>
                <div className="hidden sm:block pr-0.5">
                  <p className="text-[10px] font-semibold text-zinc-900 dark:text-zinc-100 leading-tight">
                    Custom Webhook
                  </p>
                  <p className="text-[8.5px] text-zinc-400 font-mono-code">JSON Payload</p>
                </div>
              </button>
            </div>
          </div>
        </div>

        {/* ========================================================
            INNER ORBITAL TRACK (Radius 145px -> 290px diameter)
            Hosts form ingestion satellites: HTML5, React, Astro, cURL
           ======================================================== */}
        <div
          className={`absolute w-[240px] h-[240px] sm:w-[290px] sm:h-[290px] rounded-full border border-dashed transition-all duration-700 pointer-events-none ${
            pulseRings
              ? "border-blue-500/70 shadow-[0_0_20px_rgba(59,130,246,0.3)] animate-orbit-pulse"
              : "border-zinc-300/80 dark:border-white/[0.12]"
          }`}
        />

        {/* Inner Orbit Revolving Layer */}
        <div className="absolute w-[240px] h-[240px] sm:w-[290px] sm:h-[290px] rounded-full animate-orbit-ring-inner pointer-events-none">
          {/* Node 1: HTML5 (45°) */}
          <div className="absolute top-[14.6%] right-[14.6%] translate-x-1/2 -translate-y-1/2 pointer-events-auto">
            <div className="animate-satellite-counter-inner">
              <button
                type="button"
                className="w-8 h-8 rounded-xl bg-white/95 dark:bg-[#16161f]/95 border border-zinc-200 dark:border-white/[0.12] shadow-xs flex items-center justify-center text-amber-500 hover:scale-110 transition-transform cursor-pointer"
                title="HTML5 <form action>"
              >
                <FileCode className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Node 2: Next.js / React (135°) */}
          <div className="absolute bottom-[14.6%] right-[14.6%] translate-x-1/2 translate-y-1/2 pointer-events-auto">
            <div className="animate-satellite-counter-inner">
              <button
                type="button"
                className="w-8 h-8 rounded-xl bg-white/95 dark:bg-[#16161f]/95 border border-zinc-200 dark:border-white/[0.12] shadow-xs flex items-center justify-center text-cyan-400 hover:scale-110 transition-transform cursor-pointer"
                title="Next.js / React Client Fetch"
              >
                <ReactIcon className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Node 3: Astro / Vue (225°) */}
          <div className="absolute bottom-[14.6%] left-[14.6%] -translate-x-1/2 translate-y-1/2 pointer-events-auto">
            <div className="animate-satellite-counter-inner">
              <button
                type="button"
                className="w-8 h-8 rounded-xl bg-white/95 dark:bg-[#16161f]/95 border border-zinc-200 dark:border-white/[0.12] shadow-xs flex items-center justify-center text-purple-400 hover:scale-110 transition-transform cursor-pointer"
                title="Astro / Vue Static Site"
              >
                <Layers className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Node 4: cURL / CLI (315°) */}
          <div className="absolute top-[14.6%] left-[14.6%] -translate-x-1/2 -translate-y-1/2 pointer-events-auto">
            <div className="animate-satellite-counter-inner">
              <button
                type="button"
                className="w-8 h-8 rounded-xl bg-white/95 dark:bg-[#16161f]/95 border border-zinc-200 dark:border-white/[0.12] shadow-xs flex items-center justify-center text-emerald-400 hover:scale-110 transition-transform cursor-pointer"
                title="cURL Terminal Pipeline"
              >
                <Terminal className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* ========================================================
            CENTERPIECE: PLANETARY ORBIT CORE (Stationary)
           ======================================================== */}
        <div className="relative z-30 w-full max-w-[260px] sm:max-w-[275px] rounded-2xl bg-white/95 dark:bg-[#0c0d12]/95 border border-zinc-200/90 dark:border-white/[0.12] p-4 shadow-[0_16px_40px_-12px_rgba(0,0,0,0.08)] dark:shadow-[0_20px_50px_-15px_rgba(0,0,0,0.85)] backdrop-blur-xl">
          {/* Planetary Ring Icon / Header */}
          <div className="flex items-center justify-between pb-2.5 mb-2.5 border-b border-zinc-100 dark:border-white/[0.06]">
            <div className="flex items-center gap-2">
              <div className="relative w-5 h-5 flex items-center justify-center">
                <svg viewBox="0 0 24 24" fill="none" className="w-5 h-5 text-blue-500 animate-spin-slow">
                  <circle cx="12" cy="12" r="7.5" stroke="currentColor" strokeWidth="1.2" strokeDasharray="3 3" />
                  <ellipse cx="12" cy="12" rx="9.5" ry="3.2" stroke="currentColor" strokeWidth="1.4" transform="rotate(-25 12 12)" />
                </svg>
                <span className="absolute w-1.5 h-1.5 rounded-full bg-blue-500" />
              </div>
              <div>
                <p className="text-[11px] font-bold tracking-tight text-zinc-900 dark:text-zinc-100">
                  OrbitForm Core
                </p>
                <p className="text-[8.5px] font-mono-code text-zinc-400">NanoJS Runtime // 200 OK</p>
              </div>
            </div>

            <span className="inline-flex items-center gap-1 text-[9px] font-mono-code px-1.5 py-0.2 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
              <Radio className="w-2 h-2 animate-pulse" />
              <span>Live Orbit</span>
            </span>
          </div>

          {/* Submission Monitor Card */}
          <div className="p-2.5 rounded-xl bg-zinc-50 dark:bg-white/[0.03] border border-zinc-100 dark:border-white/[0.05] mb-3">
            <div className="flex items-center justify-between mb-1.5">
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded-full bg-blue-500/15 text-blue-600 dark:text-blue-400 flex items-center justify-center text-[10px] font-semibold">
                  E
                </div>
                <div>
                  <p className="text-[11px] font-semibold text-zinc-900 dark:text-zinc-100 leading-tight">
                    Elena Rostova
                  </p>
                  <p className="text-[9px] text-zinc-400 font-mono-code">elena@orbitform.space</p>
                </div>
              </div>
              <span className="text-[9px] font-mono-code text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-1.5 py-0.2 rounded-full font-medium">
                Verified
              </span>
            </div>
            <p className="text-[10px] text-zinc-500 dark:text-zinc-400 leading-relaxed truncate">
              {activeTooltip === "resend"
                ? "Target: Verified DKIM/SPF · orbitform.space"
                : activeTooltip === "slack"
                ? "Target: Slack #leads · Structured JSON blocks"
                : activeTooltip === "discord"
                ? "Target: Discord Webhook · Instant embed ping"
                : activeTooltip === "api"
                ? "Target: Custom REST API · Bearer signed payload"
                : isFiring
                ? "Routing packet through orbital rings..."
                : "Passed disposable spam filter · Forwarded to Inbox"}
            </p>
          </div>

          {/* Interactive Trigger Button */}
          <button
            type="button"
            onClick={handleFire}
            disabled={isFiring}
            className="w-full h-8.5 rounded-xl bg-zinc-950 dark:bg-white text-white dark:text-zinc-950 text-xs font-medium hover:bg-zinc-800 dark:hover:bg-zinc-100 transition-all flex items-center justify-center gap-1.5 shadow-sm cursor-pointer disabled:opacity-80"
          >
            {isFiring ? (
              <>
                <span className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-ping" />
                <span>Orbiting packet to Inbox...</span>
              </>
            ) : lastDelivered ? (
              <>
                <CheckCircle2 className="w-3 h-3 text-emerald-500" />
                <span>Delivered to Orbit (21ms)</span>
              </>
            ) : (
              <>
                <Send className="w-3 h-3" />
                <span>Dispatch orbital packet</span>
              </>
            )}
          </button>

          <p className="mt-1.5 text-center text-[9px] text-zinc-400 font-mono-code">
            Hover to pause · Click nodes to inspect
          </p>
        </div>
      </div>
    </div>
  );
}
