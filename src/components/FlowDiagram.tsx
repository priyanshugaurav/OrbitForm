import { useState } from "react";
import {
  FileCode,
  Terminal,
  Layers,
  Mail,
  Webhook,
  Send,
  Sparkles,
  CheckCircle2,
} from "lucide-react";

interface FlowDiagramProps {
  onFireTest?: (payload: { name: string; email: string; message: string }) => void;
}

// Crisp Vector Brand SVGs
function ReactIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} stroke="currentColor" strokeWidth="2">
      <ellipse cx="12" cy="12" rx="10" ry="4.2" />
      <ellipse cx="12" cy="12" rx="10" ry="4.2" transform="rotate(60 12 12)" />
      <ellipse cx="12" cy="12" rx="10" ry="4.2" transform="rotate(120 12 12)" />
      <circle cx="12" cy="12" r="1.6" fill="currentColor" />
    </svg>
  );
}

function SlackIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} stroke="currentColor" strokeWidth="2.2">
      <path d="M4 9h16M4 15h16M10 3v18M16 3v18" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function DiscordIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
      <path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028c.462-.63.874-1.295 1.226-1.994.021-.041.001-.09-.041-.106a13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.929 1.793 8.18 1.793 12.061 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.894.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.028zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418z" />
    </svg>
  );
}

export function FlowDiagram({ onFireTest }: FlowDiagramProps) {
  const [activePulse, setActivePulse] = useState(false);
  const [pulseStage, setPulseStage] = useState<"idle" | "left" | "center" | "right">("idle");
  const [lastDelivered, setLastDelivered] = useState(false);

  const handleTrigger = () => {
    setActivePulse(true);
    setPulseStage("left");
    setLastDelivered(false);

    setTimeout(() => {
      setPulseStage("center");
    }, 400);

    setTimeout(() => {
      setPulseStage("right");
    }, 850);

    setTimeout(() => {
      setActivePulse(false);
      setPulseStage("idle");
      setLastDelivered(true);
      onFireTest?.({
        name: "Courtney H.",
        email: "courtney@orbitform.space",
        message: "Instant form routed via NanoJS runtime to Mail & Discord.",
      });
    }, 1300);
  };

  return (
    <div className="relative w-full max-w-5xl mx-auto my-6 px-4 select-none">
      {/* Soft Ambient Glow under centerpiece */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[520px] h-[340px] bg-gradient-to-tr from-blue-600/10 via-indigo-500/10 to-emerald-500/10 dark:from-blue-500/15 dark:via-indigo-500/12 dark:to-emerald-500/10 blur-[90px] rounded-full pointer-events-none" />

      {/* Main Flow Canvas */}
      <div className="relative flex flex-col lg:flex-row items-center justify-between gap-6 lg:gap-0 py-6">
        {/* LEFT: Ingest Source Nodes */}
        <div className="flex lg:flex-col gap-3.5 z-10 w-full lg:w-auto justify-center">
          {[
            {
              label: "HTML Form",
              sub: "<form action>",
              icon: <FileCode className="w-4 h-4 text-amber-500" />,
              badgeBg: "bg-amber-500/10 text-amber-600 dark:text-amber-400",
            },
            {
              label: "Next.js / React",
              sub: "fetch() handler",
              icon: <ReactIcon className="w-4 h-4 text-cyan-500" />,
              badgeBg: "bg-cyan-500/10 text-cyan-600 dark:text-cyan-400",
            },
            {
              label: "Vue / Astro",
              sub: "Static Jamstack",
              icon: <Layers className="w-4 h-4 text-purple-500" />,
              badgeBg: "bg-purple-500/10 text-purple-600 dark:text-purple-400",
            },
            {
              label: "cURL / CLI",
              sub: "Direct JSON POST",
              icon: <Terminal className="w-4 h-4 text-emerald-500" />,
              badgeBg: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
            },
          ].map((src, i) => (
            <div
              key={i}
              className="flex items-center gap-3 px-3.5 py-2.5 rounded-2xl bg-white/90 dark:bg-[#111116]/90 border border-zinc-200/80 dark:border-zinc-800/80 shadow-[0_4px_16px_-4px_rgba(0,0,0,0.06)] dark:shadow-[0_4px_20px_-4px_rgba(0,0,0,0.6)] backdrop-blur-md hover:border-zinc-300 dark:hover:border-zinc-700 transition-all text-left"
            >
              <div className={`w-8 h-8 rounded-xl ${src.badgeBg} flex items-center justify-center shrink-0`}>
                {src.icon}
              </div>
              <div className="hidden sm:block min-w-[105px]">
                <p className="text-xs font-semibold text-zinc-900 dark:text-zinc-100 leading-tight">
                  {src.label}
                </p>
                <p className="text-[10px] text-zinc-400 font-mono-code">{src.sub}</p>
              </div>
            </div>
          ))}
        </div>

        {/* SVG Connector Lines (Left -> Center Hub) */}
        <div className="hidden lg:block w-28 h-64 relative shrink-0">
          <svg className="w-full h-full overflow-visible" viewBox="0 0 112 256" fill="none">
            {/* 4 connecting curved bezier paths converging to (112, 128) */}
            <path
              d="M 0 32 C 65 32, 70 128, 112 128"
              stroke="currentColor"
              className={`transition-colors duration-300 ${pulseStage === "left"
                ? "text-blue-500 animate-flow-dash"
                : "text-zinc-200 dark:text-zinc-800/90"
                }`}
              strokeWidth="2"
            />
            <path
              d="M 0 96 C 65 96, 70 128, 112 128"
              stroke="currentColor"
              className={`transition-colors duration-300 ${pulseStage === "left"
                ? "text-blue-500 animate-flow-dash"
                : "text-zinc-200 dark:text-zinc-800/90"
                }`}
              strokeWidth="2"
            />
            <path
              d="M 0 160 C 65 160, 70 128, 112 128"
              stroke="currentColor"
              className={`transition-colors duration-300 ${pulseStage === "left"
                ? "text-blue-500 animate-flow-dash"
                : "text-zinc-200 dark:text-zinc-800/90"
                }`}
              strokeWidth="2"
            />
            <path
              d="M 0 224 C 65 224, 70 128, 112 128"
              stroke="currentColor"
              className={`transition-colors duration-300 ${pulseStage === "left"
                ? "text-blue-500 animate-flow-dash"
                : "text-zinc-200 dark:text-zinc-800/90"
                }`}
              strokeWidth="2"
            />

            {/* Ingest Converge Node */}
            <circle cx="112" cy="128" r="4.5" fill="#3b82f6" />
            <circle cx="112" cy="128" r="9" stroke="#3b82f6" strokeOpacity="0.3" strokeWidth="1.5" />
          </svg>
          <div className="absolute top-[114px] right-3 text-[10px] font-mono-code text-blue-600 dark:text-blue-400 bg-white/90 dark:bg-zinc-900/90 border border-blue-500/20 px-1.5 py-0.2 rounded-full shadow-xs">
            Ingest
          </div>
        </div>

        {/* CENTER: Sleek OrbitForm Hub Card */}
        <div className="relative z-20 w-full max-w-sm rounded-3xl bg-white/95 dark:bg-[#101016]/95 border border-zinc-200/90 dark:border-white/[0.08] p-5 shadow-[0_20px_60px_-15px_rgba(0,0,0,0.08)] dark:shadow-[0_25px_70px_-20px_rgba(0,0,0,0.85)] backdrop-blur-xl">
          {/* Top Pill / Prompt Style as in reference image */}
          <div className="flex items-center justify-between gap-2 px-3.5 py-1.5 rounded-full bg-zinc-50 dark:bg-white/[0.04] border border-zinc-200/70 dark:border-white/[0.06] text-xs mb-4">
            <span className="flex items-center gap-1.5 text-zinc-700 dark:text-zinc-200 font-medium">
              <Sparkles className="w-3.5 h-3.5 text-blue-500" />
              <span>POST /submit via NanoJS</span>
            </span>
            <span className="text-[10px] font-mono-code text-emerald-600 dark:text-emerald-400 font-semibold bg-emerald-500/10 px-2 py-0.5 rounded-full">
              200 OK
            </span>
          </div>

          {/* Submissions Stream */}
          <div className="space-y-2.5 mb-5">
            <div className="p-3.5 rounded-2xl bg-zinc-50/80 dark:bg-white/[0.03] border border-zinc-100 dark:border-white/[0.05] flex items-center justify-between transition-all">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-full bg-blue-500/10 text-blue-600 dark:text-blue-400 flex items-center justify-center text-xs font-semibold">
                  C
                </div>
                <div>
                  <p className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">Courtney H.</p>
                  <p className="text-[10px] text-zinc-400 font-mono-code">courtney@orbitform.space</p>
                </div>
              </div>
              <span className="text-[10px] font-mono-code text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 dark:bg-emerald-500/15 px-2 py-0.5 rounded-full font-medium">
                Delivered
              </span>
            </div>

            <div className="p-3.5 rounded-2xl bg-zinc-50/50 dark:bg-white/[0.015] border border-zinc-100/70 dark:border-white/[0.03] flex items-center justify-between opacity-75">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-full bg-purple-500/10 text-purple-600 dark:text-purple-400 flex items-center justify-center text-xs font-semibold">
                  S
                </div>
                <div>
                  <p className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">Savannah N.</p>
                  <p className="text-[10px] text-zinc-400 font-mono-code">Lead routing · DKIM</p>
                </div>
              </div>
              <span className="text-[10px] font-mono-code text-zinc-400">14s ago</span>
            </div>
          </div>

          {/* Interactive Trigger Button */}
          <button
            type="button"
            onClick={handleTrigger}
            disabled={activePulse}
            className="w-full h-10 rounded-2xl bg-zinc-950 dark:bg-white text-white dark:text-zinc-950 text-xs font-medium hover:bg-zinc-800 dark:hover:bg-zinc-100 transition-all flex items-center justify-center gap-2 shadow-sm cursor-pointer disabled:opacity-85"
          >
            {activePulse ? (
              <>
                <span className="w-2 h-2 rounded-full bg-blue-500 animate-ping" />
                <span>
                  {pulseStage === "left"
                    ? "Receiving form packet..."
                    : pulseStage === "center"
                      ? "Filtering spam & dispatching mail..."
                      : "Fanning out webhooks..."}
                </span>
              </>
            ) : lastDelivered ? (
              <>
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                <span>Live delivery test passed (24ms)</span>
              </>
            ) : (
              <>
                <Send className="w-3.5 h-3.5" />
                <span>Test live flow</span>
              </>
            )}
          </button>
        </div>

        {/* SVG Connector Lines (Center Hub -> Right Outputs) */}
        <div className="hidden lg:block w-28 h-64 relative shrink-0">
          <svg className="w-full h-full overflow-visible" viewBox="0 0 112 256" fill="none">
            {/* Diverge Node */}
            <circle cx="0" cy="128" r="4.5" fill="#10b981" />
            <circle cx="0" cy="128" r="9" stroke="#10b981" strokeOpacity="0.3" strokeWidth="1.5" />

            {/* 4 diverging curved bezier paths from (0, 128) */}
            <path
              d="M 0 128 C 45 128, 50 32, 112 32"
              stroke="currentColor"
              className={`transition-colors duration-300 ${pulseStage === "right"
                ? "text-emerald-500 animate-flow-dash"
                : "text-zinc-200 dark:text-zinc-800/90"
                }`}
              strokeWidth="2"
            />
            <path
              d="M 0 128 C 45 128, 50 96, 112 96"
              stroke="currentColor"
              className={`transition-colors duration-300 ${pulseStage === "right"
                ? "text-emerald-500 animate-flow-dash"
                : "text-zinc-200 dark:text-zinc-800/90"
                }`}
              strokeWidth="2"
            />
            <path
              d="M 0 128 C 45 128, 50 160, 112 160"
              stroke="currentColor"
              className={`transition-colors duration-300 ${pulseStage === "right"
                ? "text-emerald-500 animate-flow-dash"
                : "text-zinc-200 dark:text-zinc-800/90"
                }`}
              strokeWidth="2"
            />
            <path
              d="M 0 128 C 45 128, 50 224, 112 224"
              stroke="currentColor"
              className={`transition-colors duration-300 ${pulseStage === "right"
                ? "text-emerald-500 animate-flow-dash"
                : "text-zinc-200 dark:text-zinc-800/90"
                }`}
              strokeWidth="2"
            />
          </svg>
          <div className="absolute top-[114px] left-3 text-[10px] font-mono-code text-emerald-600 dark:text-emerald-400 bg-white/90 dark:bg-zinc-900/90 border border-emerald-500/20 px-1.5 py-0.2 rounded-full shadow-xs">
            Sync
          </div>
        </div>

        {/* RIGHT: Destination Nodes */}
        <div className="flex lg:flex-col gap-3.5 z-10 w-full lg:w-auto justify-center">
          {[
            {
              label: "Mail Forwarding",
              sub: "orbitform.space",
              icon: <Mail className="w-4 h-4 text-emerald-500" />,
              badgeBg: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
            },
            {
              label: "Slack Channel",
              sub: "#leads-alerts",
              icon: <SlackIcon className="w-4 h-4 text-[#E01E5A]" />,
              badgeBg: "bg-rose-500/10 text-rose-600 dark:text-rose-400",
            },
            {
              label: "Discord Server",
              sub: "Instant webhook ping",
              icon: <DiscordIcon className="w-4 h-4 text-[#5865F2]" />,
              badgeBg: "bg-indigo-500/10 text-indigo-600 dark:text-indigo-400",
            },
            {
              label: "Custom API",
              sub: "Structured JSON",
              icon: <Webhook className="w-4 h-4 text-blue-500" />,
              badgeBg: "bg-blue-500/10 text-blue-600 dark:text-blue-400",
            },
          ].map((dest, i) => (
            <div
              key={i}
              className="flex items-center gap-3 px-3.5 py-2.5 rounded-2xl bg-white/90 dark:bg-[#111116]/90 border border-zinc-200/80 dark:border-zinc-800/80 shadow-[0_4px_16px_-4px_rgba(0,0,0,0.06)] dark:shadow-[0_4px_20px_-4px_rgba(0,0,0,0.6)] backdrop-blur-md hover:border-zinc-300 dark:hover:border-zinc-700 transition-all text-left"
            >
              <div className={`w-8 h-8 rounded-xl ${dest.badgeBg} flex items-center justify-center shrink-0`}>
                {dest.icon}
              </div>
              <div className="hidden sm:block min-w-[105px]">
                <p className="text-xs font-semibold text-zinc-900 dark:text-zinc-100 leading-tight">
                  {dest.label}
                </p>
                <p className="text-[10px] text-zinc-400 font-mono-code">{dest.sub}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
