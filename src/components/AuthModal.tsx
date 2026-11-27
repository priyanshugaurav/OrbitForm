import { useState, type FormEvent } from "react";
import { X, Lock, Mail, User, CheckCircle2 } from "lucide-react";
import { loginWithEmail, registerWithEmail, setSessionUser } from "../lib/storage";
import type { UserAccount } from "../types/orbitform";

interface AuthModalProps {
  mode: "login" | "signup" | null;
  onClose: () => void;
  onSwitchMode: (mode: "login" | "signup") => void;
  onSuccess: (user: UserAccount) => void;
}

export function AuthModal({ mode, onClose, onSwitchMode, onSuccess }: AuthModalProps) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [googleNotice, setGoogleNotice] = useState(false);

  if (!mode) return null;

  const isSignup = mode === "signup";

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    const result = isSignup
      ? registerWithEmail(name, email, password)
      : loginWithEmail(email, password);

    if (result.error) {
      setError(result.error);
      return;
    }

    if (result.user) {
      setName("");
      setEmail("");
      setPassword("");
      onSuccess(result.user);
      onClose();
    }
  };

  const handleGoogleAuth = () => {
    const googleClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;

    if (googleClientId && googleClientId.length > 5) {
      // Real Google OAuth 2.0 flow
      const redirectUri = window.location.origin;
      const oauthUrl = `https://accounts.google.com/o/oauth2/v2/auth?client_id=${encodeURIComponent(
        googleClientId
      )}&redirect_uri=${encodeURIComponent(
        redirectUri
      )}&response_type=token&scope=email%20profile`;
      window.location.href = oauthUrl;
      return;
    }

    // Demo / fallback Google Sign-in
    setGoogleNotice(true);
    setTimeout(() => {
      const demoGoogleUser: UserAccount = {
        id: `usr_google_${Date.now()}`,
        name: "Priyanshu Gaurav",
        email: "founder@orbitform.space",
        createdAt: new Date().toISOString(),
      };
      setSessionUser(demoGoogleUser);
      onSuccess(demoGoogleUser);
      onClose();
    }, 800);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-xs animate-in fade-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
    >
      <div className="relative w-full max-w-sm rounded-2xl border border-zinc-800 bg-[#09090b] text-zinc-100 p-6 shadow-2xl">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close modal"
          className="absolute top-4 right-4 text-zinc-500 hover:text-white p-1 rounded-lg transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="mb-5">
          <p className="text-[10px] font-mono-code uppercase tracking-wider text-zinc-500 mb-1">
            orbitform.space
          </p>
          <h2 id="auth-modal-title" className="text-base font-semibold tracking-tight text-white">
            {isSignup ? "Create your account" : "Sign in to OrbitForm"}
          </h2>
          <p className="text-xs text-zinc-400 mt-1">
            {isSignup
              ? "Access form endpoints, instant mail routing, and webhooks."
              : "Manage your endpoints, inbox, and webhook deliveries."}
          </p>
        </div>

        {/* Google Sign-in Button */}
        <button
          type="button"
          onClick={handleGoogleAuth}
          className="w-full h-9 rounded-lg border border-zinc-800 bg-zinc-900 hover:bg-zinc-800 text-xs font-medium text-white flex items-center justify-center gap-2.5 transition-colors cursor-pointer group"
        >
          <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
            <path
              fill="#4285F4"
              d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
            />
            <path
              fill="#34A853"
              d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
            />
            <path
              fill="#FBBC05"
              d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
            />
            <path
              fill="#EA4335"
              d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
            />
          </svg>
          <span>Continue with Google</span>
        </button>

        {googleNotice && (
          <div className="mt-2.5 p-2 rounded-lg bg-zinc-900 border border-zinc-800 text-[11px] font-mono-code text-zinc-300 flex items-center gap-1.5 animate-in fade-in">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
            <span>Signing in via Google profile...</span>
          </div>
        )}

        <div className="relative my-4">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-zinc-800" />
          </div>
          <div className="relative flex justify-center text-[10px] uppercase font-mono-code">
            <span className="bg-[#09090b] px-2 text-zinc-500">
              Or continue with email
            </span>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3 font-mono-code text-xs">
          {isSignup && (
            <div>
              <label className="block text-zinc-400 uppercase text-[11px] mb-1">
                Name
              </label>
              <div className="relative">
                <User className="w-3.5 h-3.5 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Priyanshu Gaurav"
                  className="w-full h-8.5 pl-8.5 pr-3 rounded-lg border border-zinc-800 bg-zinc-950/60 text-white placeholder:text-zinc-600 focus:outline-none focus:border-zinc-500"
                  required
                />
              </div>
            </div>
          )}

          <div>
            <label className="block text-zinc-400 uppercase text-[11px] mb-1">
              Email
            </label>
            <div className="relative">
              <Mail className="w-3.5 h-3.5 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@orbitform.space"
                className="w-full h-8.5 pl-8.5 pr-3 rounded-lg border border-zinc-800 bg-zinc-950/60 text-white placeholder:text-zinc-600 focus:outline-none focus:border-zinc-500"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-zinc-400 uppercase text-[11px] mb-1">
              Password
            </label>
            <div className="relative">
              <Lock className="w-3.5 h-3.5 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full h-8.5 pl-8.5 pr-3 rounded-lg border border-zinc-800 bg-zinc-950/60 text-white placeholder:text-zinc-600 focus:outline-none focus:border-zinc-500"
                required
              />
            </div>
          </div>

          {error && (
            <div className="text-xs text-rose-400 bg-rose-950/30 border border-rose-800/40 rounded-lg px-3 py-2">
              {error}
            </div>
          )}

          <button
            type="submit"
            className="w-full h-9 rounded-lg bg-white text-zinc-950 text-xs font-semibold hover:bg-zinc-200 transition-colors cursor-pointer"
          >
            {isSignup ? "Create account" : "Sign in"}
          </button>
        </form>

        <div className="mt-4 pt-3 border-t border-zinc-800 flex items-center justify-between text-xs text-zinc-400">
          <span>{isSignup ? "Already have an account?" : "Need an account?"}</span>
          <button
            type="button"
            onClick={() => {
              setError(null);
              onSwitchMode(isSignup ? "login" : "signup");
            }}
            className="font-medium text-white hover:underline cursor-pointer"
          >
            {isSignup ? "Sign in" : "Create one"}
          </button>
        </div>
      </div>
    </div>
  );
}
