import { useEffect, useState } from "react";
import { Navbar } from "./components/Navbar";
import { Hero } from "./components/Hero";
import { BentoGrid } from "./components/BentoGrid";
import { DashboardLayout } from "./components/dashboard/DashboardLayout";
import { AuthModal } from "./components/AuthModal";
import { Footer } from "./components/Footer";
import {
  getSessionUser,
  setSessionUser,
  loadWorkspace,
  saveWorkspace,
  signOutUser,
} from "./lib/storage";
import { API_BASE } from "./lib/api";
import type { UserAccount, WorkspaceState } from "./types/orbitform";

export default function App() {
  const [user, setUser] = useState<UserAccount | null>(() => {
    if (typeof window !== "undefined") {
      const urlParams = new URLSearchParams(window.location.search);
      if (urlParams.get("demo") === "true") {
        return {
          id: "usr_demo",
          name: "Priyanshu Gaurav",
          email: "priyanshugaurav01@gmail.com",
          createdAt: new Date().toISOString(),
        };
      }
    }
    return getSessionUser();
  });
  const [authMode, setAuthMode] = useState<"login" | "signup" | null>(null);
  const [workspace, setWorkspace] = useState<WorkspaceState>(() => loadWorkspace());

  // View routing: "landing" vs "dashboard"
  // Rule 1: If not signed in, NEVER send to dashboard
  // Rule 2: If signed in, directly go to dashboard unless explicitly requesting #landingpage
  const [currentView, setCurrentView] = useState<"landing" | "dashboard">(() => {
    if (typeof window !== "undefined") {
      const urlParams = new URLSearchParams(window.location.search);
      if (urlParams.get("demo") === "true") {
        return "dashboard";
      }
      const storedUser = getSessionUser();
      if (!storedUser) return "landing";
      if (window.location.hash.startsWith("#landingpage") || window.location.hash.startsWith("#landing")) {
        return "landing";
      }
      return "dashboard";
    }
    return "landing";
  });

  const [isDark, setIsDark] = useState(() => {
    if (typeof window !== "undefined") {
      const urlParams = new URLSearchParams(window.location.search);
      if (urlParams.get("theme") === "light") return false;
      if (urlParams.get("theme") === "dark") return true;
    }
    if (typeof document === "undefined") return true;
    const stored = localStorage.getItem("orbitform_theme");
    if (stored) return stored === "dark";
    return true; // Sleek dark mode by default
  });

  // Listen to hash changes & Google OAuth token callback
  useEffect(() => {
    // 1. Check for Google OAuth callback in hash (#access_token=...)
    if (typeof window !== "undefined") {
      const hash = window.location.hash;
      if (hash && hash.includes("access_token=")) {
        const params = new URLSearchParams(hash.replace(/^#/, ""));
        const accessToken = params.get("access_token");
        if (accessToken) {
          fetch("https://www.googleapis.com/oauth2/v3/userinfo", {
            headers: { Authorization: `Bearer ${accessToken}` },
          })
            .then((res) => res.json())
            .then((profile) => {
              if (profile && (profile.email || profile.name)) {
                const googleUser: UserAccount = {
                  id: `usr_g_${profile.sub || Date.now()}`,
                  name: profile.name || profile.email?.split("@")[0] || "Google User",
                  email: profile.email || "user@orbitform.space",
                  createdAt: new Date().toISOString(),
                };
                setSessionUser(googleUser);
                setUser(googleUser);
                setCurrentView("dashboard");
                window.history.replaceState(null, "", window.location.pathname + "#dashboard");
              }
            })
            .catch(() => { });
        }
      }
    }

    const handleHash = () => {
      const hash = window.location.hash;
      if (hash.startsWith("#landingpage") || hash.startsWith("#landing")) {
        setCurrentView("landing");
      } else if (hash.startsWith("#dashboard")) {
        const currentUser = getSessionUser();
        if (currentUser || user) {
          if (!user && currentUser) {
            setUser(currentUser);
          }
          setCurrentView("dashboard");
        } else {
          setCurrentView("landing");
          setAuthMode("login");
        }
      }
    };
    window.addEventListener("hashchange", handleHash);
    return () => window.removeEventListener("hashchange", handleHash);
  }, [user]);

  // Theme Sync
  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add("dark");
      localStorage.setItem("orbitform_theme", "dark");
    } else {
      root.classList.remove("dark");
      localStorage.setItem("orbitform_theme", "light");
    }
  }, [isDark]);

  // Auth gate & view state persistence
  useEffect(() => {
    const session = getSessionUser();
    // If session exists in storage but not in state, restore it
    if (!user && session) {
      setUser(session);
      return;
    }

    // Only block if NEITHER state nor storage has a logged in user
    if (!user && !session && currentView === "dashboard") {
      setCurrentView("landing");
      setAuthMode("login");
      return;
    }

    localStorage.setItem("orbitform_view", currentView);
    if (currentView === "dashboard") {
      if (!window.location.hash.startsWith("#dashboard")) {
        window.location.hash = "#dashboard";
      }
    } else if (currentView === "landing") {
      if (user || session) {
        if (!window.location.hash.startsWith("#landingpage")) {
          window.location.hash = "#landingpage";
        }
      } else if (window.location.hash.startsWith("#dashboard")) {
        window.history.replaceState(null, "", window.location.pathname);
      }
    }
  }, [currentView, user]);

  // Sync with live NanoJS backend if running
  useEffect(() => {
    let isMounted = true;
    const syncBackendData = async () => {
      try {
        // 1. Sync projects
        const projRes = await fetch(`${API_BASE}/api/projects`);
        let fetchedProjects = null;
        if (projRes.ok) {
          const pData = await projRes.json();
          if (pData && Array.isArray(pData.projects)) {
            fetchedProjects = pData.projects;
          }
        }

        // 2. Sync submissions
        const subRes = await fetch(`${API_BASE}/api/submissions`);
        let fetchedSubs = null;
        if (subRes.ok) {
          const sData = await subRes.json();
          if (sData && Array.isArray(sData.submissions)) {
            fetchedSubs = sData.submissions;
          }
        }

        // 3. Sync real calculated stats
        const statsRes = await fetch(`${API_BASE}/api/stats`);
        let fetchedStats = null;
        if (statsRes.ok) {
          const stData = await statsRes.json();
          if (stData && stData.stats) {
            fetchedStats = stData.stats;
          }
        }

        if (isMounted) {
          setWorkspace((prev) => {
            let nextProjects = fetchedProjects || prev.projects;
            let activeId = prev.activeProjectId;
            if (!nextProjects.some((p: { id: string }) => p.id === activeId) && nextProjects.length > 0) {
              activeId = nextProjects[0].id;
            }
            const activeProj = nextProjects.find((p: { id: string }) => p.id === activeId) || nextProjects[0];

            let nextSubs = prev.submissions;
            if (fetchedSubs) {
              const existingIds = new Set(prev.submissions.map((s) => s.id));
              const newItems = fetchedSubs.filter((s: { id: string }) => !existingIds.has(s.id));
              if (newItems.length > 0) {
                nextSubs = [...newItems, ...prev.submissions];
              }
            }

            const updated: WorkspaceState = {
              ...prev,
              projects: nextProjects,
              activeProjectId: activeId,
              project: activeProj ? {
                name: activeProj.name,
                domain: activeProj.domain,
                fromEmail: activeProj.fromEmail || `noreply@${activeProj.domain}`,
                targetEmail: activeProj.targetEmails?.[0] || "founder@orbitform.space",
                targetEmails: activeProj.targetEmails || ["founder@orbitform.space"],
                autoResponder: activeProj.autoResponder ?? false,
                autoResponderMessage: activeProj.autoResponderMsg || "Thanks for reaching out!",
                autoResponderMsg: activeProj.autoResponderMsg || "Thanks for reaching out!",
                blockDisposable: activeProj.blockDisposable ?? true,
                privacyMode: false,
                accessKey: activeProj.accessKey,
                resendApiKey: activeProj.resendApiKey,
              } : prev.project,
              submissions: nextSubs,
              stats: fetchedStats || prev.stats,
            };
            saveWorkspace(updated);
            return updated;
          });
        }
      } catch {
        // NanoJS backend offline or starting up
      }
    };

    syncBackendData();
    const interval = setInterval(syncBackendData, 6000);
    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, []);

  const handleUpdateWorkspace = (next: WorkspaceState) => {
    setWorkspace(next);
    saveWorkspace(next);
  };

  const handleSignOut = () => {
    signOutUser();
    setUser(null);
    window.location.hash = "";
    setCurrentView("landing");
  };

  const handleLoginSuccess = (account: UserAccount) => {
    setSessionUser(account);
    setUser(account);
    setAuthMode(null);
    window.location.hash = "#dashboard";
    setCurrentView("dashboard");

    if (account.email) {
      setWorkspace((prev) => {
        const nextTargets = Array.from(new Set([account.email, ...(prev.project.targetEmails || [])]));
        const updated = {
          ...prev,
          project: {
            ...prev.project,
            targetEmail: account.email,
            targetEmails: nextTargets,
          },
          projects: (prev.projects || []).map((p) =>
            p.id === prev.activeProjectId ? { ...p, targetEmails: nextTargets } : p
          ),
        };
        saveWorkspace(updated);
        try {
          fetch(`${API_BASE}/api/project`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              accessKey: prev.project.accessKey,
              targetEmails: nextTargets,
            }),
          });
        } catch {}
        return updated;
      });
    }
  };

  return (
    <>
      {currentView === "dashboard" ? (
        /* =======================================================
            DEDICATED FULL-PAGE SAAS DASHBOARD (Resend / Linear style)
           ======================================================= */
        <DashboardLayout
          user={user}
          workspace={workspace}
          onUpdateWorkspace={handleUpdateWorkspace}
          onBackToLanding={() => setCurrentView("landing")}
          onSignOut={handleSignOut}
          isDark={isDark}
          onToggleTheme={() => setIsDark((d) => !d)}
        />
      ) : (
        /* =======================================================
            MODERN MINIMAL BENTO LANDING PAGE
           ======================================================= */
        <div className="min-h-screen flex flex-col bg-[#fafafa] dark:bg-[#09090b] text-zinc-900 dark:text-zinc-100 transition-colors selection:bg-zinc-950 selection:text-white dark:selection:bg-white dark:selection:text-zinc-950 bg-bento-grid">
          <Navbar
            user={user}
            isDark={isDark}
            onToggleTheme={() => setIsDark((d) => !d)}
            onOpenAuth={(mode) => setAuthMode(mode)}
            onSignOut={handleSignOut}
            onOpenDashboard={() => setCurrentView("dashboard")}
          />

          <main className="flex-1">
            <Hero onOpenAuth={(mode) => setAuthMode(mode)} />

            <BentoGrid
              workspace={workspace}
              onUpdateWorkspace={handleUpdateWorkspace}
              onOpenAuth={(mode) => setAuthMode(mode)}
            />
          </main>

          <Footer />
        </div>
      )}

      {/* Auth Modal for Login / Registration */}
      {authMode && (
        <AuthModal
          mode={authMode}
          onClose={() => setAuthMode(null)}
          onSuccess={handleLoginSuccess}
          onSwitchMode={(mode) => setAuthMode(mode)}
        />
      )}
    </>
  );
}
