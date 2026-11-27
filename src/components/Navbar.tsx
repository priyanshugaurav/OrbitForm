import { Moon, Sun, ArrowRight, LayoutDashboard } from "lucide-react";
import type { UserAccount } from "../types/orbitform";

interface NavbarProps {
  user: UserAccount | null;
  isDark: boolean;
  onToggleTheme: () => void;
  onOpenAuth: (mode: "login" | "signup") => void;
  onSignOut: () => void;
  onOpenDashboard: () => void;
}

export function Navbar({
  user,
  isDark,
  onToggleTheme,
  onOpenAuth,
  onSignOut,
  onOpenDashboard,
}: NavbarProps) {
  return (
    <header className="sticky top-0 z-50 bg-white/80 dark:bg-[#09090b]/80 backdrop-blur-md border-b border-zinc-100 dark:border-zinc-800/60 transition-colors">
      <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
        {/* Brand Logo */}
        <div className="flex items-center gap-8">
          <a href="#" className="flex items-center gap-2.5 group">
            <div className="w-8 h-8 rounded-xl bg-zinc-950 dark:bg-white flex items-center justify-center text-white dark:text-zinc-950 shadow-sm group-hover:scale-105 transition-transform">
              <svg viewBox="0 0 24 24" fill="none" className="w-5 h-5">
                <circle cx="12" cy="12" r="4" fill="currentColor" />
                <ellipse
                  cx="12"
                  cy="12"
                  rx="9.5"
                  ry="3.6"
                  transform="rotate(-28 12 12)"
                  stroke="currentColor"
                  strokeWidth="1.5"
                />
                <circle cx="19.5" cy="8" r="1.5" fill="#3b82f6" />
              </svg>
            </div>
            <span className="font-semibold text-[15px] tracking-tight text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
              <span>OrbitForm</span>
              <span className="text-[10px] font-mono-code px-1.5 py-0.2 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 hidden sm:inline-block">
                NanoJS C++
              </span>
            </span>
          </a>

          {/* Minimal Clean Nav Links */}
          <nav className="hidden md:flex items-center gap-6 text-[13px] font-medium text-zinc-500 dark:text-zinc-400">
            <a href="#sandbox" className="hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors">
              Live Sandbox
            </a>
            <a href="#integration" className="hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors">
              Drop-in Snippet
            </a>
            <button
              type="button"
              onClick={() => {
                if (user) {
                  onOpenDashboard();
                } else {
                  onOpenAuth("login");
                }
              }}
              className="hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors cursor-pointer flex items-center gap-1"
            >
              <span>Dashboard</span>
              <span className="text-[10px] font-mono-code px-1.5 py-0.2 rounded-full bg-blue-500/10 text-blue-600 dark:text-blue-400">
                App
              </span>
            </button>
          </nav>
        </div>

        {/* Right Actions */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label="Toggle theme"
            className="w-8 h-8 rounded-full flex items-center justify-center text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100 transition-colors cursor-pointer"
          >
            {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          {user ? (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onOpenDashboard}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-medium border border-zinc-200 dark:border-white/[0.1] bg-zinc-900 text-white dark:bg-white dark:text-zinc-900 hover:opacity-90 transition-opacity cursor-pointer shadow-xs"
              >
                <LayoutDashboard className="w-3.5 h-3.5" />
                <span>Open Dashboard</span>
              </button>
              <button
                type="button"
                onClick={onSignOut}
                className="text-xs font-medium text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100 transition-colors cursor-pointer px-2 py-1"
              >
                Sign out
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => onOpenAuth("login")}
                className="px-3.5 py-1.5 text-xs font-medium text-zinc-600 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-white transition-colors cursor-pointer"
              >
                Sign in
              </button>
              <button
                type="button"
                onClick={() => onOpenAuth("signup")}
                className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-zinc-950 dark:bg-white text-white dark:text-zinc-950 text-xs font-medium hover:bg-zinc-800 dark:hover:bg-zinc-100 transition-all shadow-sm cursor-pointer"
              >
                <span>Get started</span>
                <ArrowRight className="w-3 h-3" />
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
