export function Footer() {
  return (
    <footer className="border-t border-zinc-200/60 dark:border-white/5 py-12 mt-12 bg-white/40 dark:bg-black/20 backdrop-blur-md">
      <div className="max-w-6xl mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-6 text-xs text-zinc-500">
        <div className="flex items-center gap-3">
          <div className="w-6 h-6 rounded-xl bg-zinc-950 dark:bg-white flex items-center justify-center text-white dark:text-zinc-950 shadow-2xs">
            <svg viewBox="0 0 24 24" fill="none" className="w-3.5 h-3.5">
              <circle cx="12" cy="12" r="3.5" fill="currentColor" />
              <ellipse
                cx="12"
                cy="12"
                rx="8"
                ry="3"
                transform="rotate(-28 12 12)"
                stroke="currentColor"
                strokeWidth="1.5"
              />
            </svg>
          </div>
          <span className="font-bold text-zinc-900 dark:text-zinc-100">OrbitForm</span>
          <span className="text-zinc-300 dark:text-zinc-700">·</span>
          <span className="font-mono-code">orbitform.space</span>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-5 text-zinc-600 dark:text-zinc-400 font-medium">
          <a href="#sandbox" className="hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors">
            Live Sandbox
          </a>
          <a href="#integration" className="hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors">
            Integration Code
          </a>
          <span className="text-zinc-300 dark:text-zinc-700">•</span>
          <span className="text-emerald-600 dark:text-emerald-400 font-semibold font-mono-code">
            Custom C++ Engine by Priyanshu Gaurav
          </span>
        </div>

        <div className="text-zinc-400 dark:text-zinc-500 font-mono-code text-[11px] flex items-center gap-2">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
          <span>MongoDB Atlas Connected</span>
        </div>
      </div>
    </footer>
  );
}
