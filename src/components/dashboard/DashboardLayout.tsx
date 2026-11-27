import { useState, useEffect } from "react";
import {
  BarChart3,
  Inbox,
  Mail,
  Zap,
  ShieldCheck,
  KeyRound,
  Moon,
  Sun,
  Send,
  LogOut,
  ChevronDown,
  Plus,
  Check,
  ExternalLink,
} from "lucide-react";
import type { UserAccount, WorkspaceState, ProjectItem } from "../../types/orbitform";
import { API_BASE } from "../../lib/api";
import { OverviewView } from "./OverviewView";
import { SubmissionsView } from "./SubmissionsView";
import { RoutingView } from "./RoutingView";
import { AutomationsView } from "./AutomationsView";
import { SecurityView } from "./SecurityView";
import { SettingsView } from "./SettingsView";
import { TestSubmitModal } from "./TestSubmitModal";
import { NewProjectModal } from "./NewProjectModal";
import { OnboardingWizard } from "./OnboardingWizard";

interface DashboardLayoutProps {
  user: UserAccount | null;
  workspace: WorkspaceState;
  onUpdateWorkspace: (next: WorkspaceState) => void;
  onBackToLanding: () => void;
  onSignOut: () => void;
  isDark: boolean;
  onToggleTheme: () => void;
}

type DashboardTab = "overview" | "inbox" | "routing" | "automations" | "security" | "settings";

export function DashboardLayout({
  user,
  workspace,
  onUpdateWorkspace,
  onBackToLanding,
  onSignOut,
  isDark,
  onToggleTheme,
}: DashboardLayoutProps) {
  const [activeTab, setActiveTab] = useState<DashboardTab>(() => {
    if (typeof window !== "undefined") {
      const hash = window.location.hash;
      if (hash.includes("inbox")) return "inbox";
      if (hash.includes("routing")) return "routing";
      if (hash.includes("automations")) return "automations";
      if (hash.includes("security")) return "security";
      if (hash.includes("settings")) return "settings";
    }
    return "overview";
  });

  const switchTab = (tab: DashboardTab | string) => {
    const target = (["overview", "inbox", "routing", "automations", "security", "settings"].includes(tab)
      ? tab
      : "overview") as DashboardTab;
    setActiveTab(target);
    window.location.hash = `#dashboard/${target}`;
  };

  // Sync tab with URL hash changes
  useEffect(() => {
    const handleHash = () => {
      const hash = window.location.hash;
      if (hash.includes("inbox")) setActiveTab("inbox");
      else if (hash.includes("routing")) setActiveTab("routing");
      else if (hash.includes("automations")) setActiveTab("automations");
      else if (hash.includes("security")) setActiveTab("security");
      else if (hash.includes("settings")) setActiveTab("settings");
      else if (hash.includes("overview") || hash === "#dashboard") setActiveTab("overview");
    };
    window.addEventListener("hashchange", handleHash);
    return () => window.removeEventListener("hashchange", handleHash);
  }, []);

  const [isTestModalOpen, setIsTestModalOpen] = useState(false);
  const [isNewProjectModalOpen, setIsNewProjectModalOpen] = useState(false);
  const [isProjectDropdownOpen, setIsProjectDropdownOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [nanoJsOnline, setNanoJsOnline] = useState(false);

  // Poll / check NanoJS backend on port 8787
  useEffect(() => {
    let isMounted = true;
    const checkBackend = async () => {
      try {
        const res = await fetch(`${API_BASE}/health`);
        if (res.ok && isMounted) {
          setNanoJsOnline(true);
        }
      } catch {
        if (isMounted) setNanoJsOnline(false);
      }
    };

    checkBackend();
    const interval = setInterval(checkBackend, 15000);
    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, []);

  const projects = workspace.projects || [];
  const activeProjectId = workspace.activeProjectId || (projects[0]?.id ?? "");
  const activeProject = projects.find((p) => p.id === activeProjectId) || projects[0] || null;

  const handleSelectProject = (projectId: string) => {
    const chosen = projects.find((p) => p.id === projectId);
    if (!chosen) return;
    onUpdateWorkspace({
      ...workspace,
      activeProjectId: projectId,
      project: {
        name: chosen.name,
        domain: chosen.domain,
        fromEmail: chosen.fromEmail || `noreply@${chosen.domain}`,
        targetEmail: chosen.targetEmails?.[0] || "founder@orbitform.space",
        targetEmails: chosen.targetEmails || ["founder@orbitform.space"],
        autoResponder: chosen.autoResponder ?? false,
        autoResponderMessage: chosen.autoResponderMsg || "Thanks for reaching out!",
        autoResponderMsg: chosen.autoResponderMsg || "Thanks for reaching out!",
        blockDisposable: chosen.blockDisposable ?? true,
        privacyMode: false,
        accessKey: chosen.accessKey,
        resendApiKey: chosen.resendApiKey,
      },
    });
  };

  const handleCreateProject = (newProject: ProjectItem) => {
    const updatedProjects = [...projects, newProject];
    onUpdateWorkspace({
      ...workspace,
      projects: updatedProjects,
      activeProjectId: newProject.id,
      project: {
        name: newProject.name,
        domain: newProject.domain,
        fromEmail: newProject.fromEmail || `noreply@${newProject.domain}`,
        targetEmail: newProject.targetEmails[0] || "founder@orbitform.space",
        targetEmails: newProject.targetEmails,
        autoResponder: newProject.autoResponder ?? false,
        autoResponderMessage: newProject.autoResponderMsg || "Thanks for reaching out!",
        autoResponderMsg: newProject.autoResponderMsg || "Thanks for reaching out!",
        blockDisposable: newProject.blockDisposable ?? true,
        privacyMode: false,
        accessKey: newProject.accessKey,
        resendApiKey: newProject.resendApiKey,
      },
    });
  };

  const handleCreateProjectFromWizard = (
    newProject: ProjectItem,
    actionChoice: "test" | "snippet" | "dashboard"
  ) => {
    handleCreateProject(newProject);
    if (actionChoice === "test") {
      setIsTestModalOpen(true);
    } else if (actionChoice === "snippet") {
      switchTab("settings");
    } else {
      switchTab("overview");
    }
  };

  const unreadCount = workspace.submissions.filter((s) => !s.read).length;

  const navItems = [
    { id: "overview" as DashboardTab, label: "Dashboard", icon: BarChart3 },
    {
      id: "inbox" as DashboardTab,
      label: "Submissions",
      icon: Inbox,
      badge: unreadCount > 0 ? unreadCount : undefined,
    },
    { id: "routing" as DashboardTab, label: "Email Routing", icon: Mail },
    { id: "automations" as DashboardTab, label: "Automations", icon: Zap },
    { id: "security" as DashboardTab, label: "Spam Shield", icon: ShieldCheck },
  ];

  // Extract first name for friendly greeting (e.g. "Hi, Priyanshu!")
  const rawName = user?.name || "Developer";
  const firstName = rawName.split(" ")[0] || "Developer";
  const userInitial = firstName.charAt(0).toUpperCase();

  return (
    <div className="min-h-screen bg-[#fafbfc] dark:bg-[#09090b] text-zinc-900 dark:text-zinc-100 flex font-sans antialiased selection:bg-zinc-950 selection:text-white dark:selection:bg-white dark:selection:text-zinc-950 transition-colors">
      {/* =======================================================
          FIXED LEFT SIDEBAR (Sticky pinned to left)
         ======================================================= */}
      <aside className="fixed left-0 top-0 bottom-0 w-64 h-screen z-40 bg-white dark:bg-[#121316] border-r border-zinc-200/80 dark:border-white/5 p-5 flex flex-col justify-between overflow-y-auto shrink-0 select-none">
        <div>
          {/* Logo */}
          <div className="flex items-center gap-2.5 px-2 py-1 mb-6">
            <div className="w-8 h-8 rounded-xl bg-zinc-950 dark:bg-white flex items-center justify-center text-white dark:text-zinc-950 shadow-sm">
              <svg viewBox="0 0 24 24" fill="none" className="w-4 h-4">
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
            <div>
              <span className="font-bold text-sm tracking-tight text-zinc-900 dark:text-white flex items-center gap-1.5">
                OrbitForm
                <span className="text-[9px] font-mono-code px-1 rounded-sm bg-zinc-100 dark:bg-white/10 text-zinc-500">
                  v2
                </span>
              </span>
              <span className="text-[10px] text-zinc-400 font-mono-code block">
                NanoJS Engine
              </span>
            </div>
          </div>

            {/* Primary Nav Menu (Solid Black Pill for Active Item) */}
            <nav className="space-y-1.5 mb-6">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => switchTab(item.id)}
                    className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-2xl text-xs font-semibold transition-all cursor-pointer ${
                      isActive
                        ? "bg-zinc-950 text-white dark:bg-white dark:text-zinc-950 shadow-sm"
                        : "text-zinc-500 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-white/5"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <Icon className="w-4 h-4" />
                      <span>{item.label}</span>
                    </div>
                    {item.badge !== undefined && (
                      <span
                        className={`text-[10px] font-mono-code px-1.5 py-0.2 rounded-full font-bold ${
                          isActive
                            ? "bg-white/20 text-white dark:bg-black/20 dark:text-black"
                            : "bg-zinc-900 text-white dark:bg-white dark:text-black"
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>

            {/* Section: INTEGRATIONS */}
            <div className="pt-4 pb-2 border-t border-zinc-100 dark:border-white/5">
              <div className="px-3 text-[10px] font-mono-code uppercase tracking-wider text-zinc-400 font-bold mb-2">
                Integrations
              </div>
              <div className="space-y-1 text-xs">
                <button
                  type="button"
                  onClick={() => switchTab("routing")}
                  className="w-full px-3 py-1.5 rounded-xl text-left text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-white/5 flex items-center justify-between cursor-pointer"
                >
                  <span className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                    Mail Forwarding
                  </span>
                  <span className="text-[10px] font-mono-code text-emerald-500">DKIM</span>
                </button>

                <button
                  type="button"
                  onClick={() => switchTab("automations")}
                  className="w-full px-3 py-1.5 rounded-xl text-left text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-white/5 flex items-center justify-between cursor-pointer"
                >
                  <span className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-zinc-300 dark:bg-zinc-600" />
                    Slack Webhook
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => switchTab("automations")}
                  className="w-full px-3 py-1.5 rounded-xl text-left text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-white/5 flex items-center justify-between cursor-pointer"
                >
                  <span className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-zinc-300 dark:bg-zinc-600" />
                    Discord Alerts
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => switchTab("automations")}
                  className="w-full px-3 py-1.5 rounded-xl text-left text-zinc-400 hover:text-zinc-900 dark:hover:text-white flex items-center gap-2 cursor-pointer mt-1 font-medium"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add new webhook</span>
                </button>
              </div>
            </div>

            {/* Section: PROJECTS */}
            <div className="pt-4 pb-2 border-t border-zinc-100 dark:border-white/5 relative">
              <div className="px-3 text-[10px] font-mono-code uppercase tracking-wider text-zinc-400 font-bold mb-2 flex items-center justify-between">
                <span>Active Project</span>
                <span className="text-zinc-500 font-normal">({projects.length})</span>
              </div>

              <button
                type="button"
                onClick={() => setIsProjectDropdownOpen((v) => !v)}
                className="w-full p-2.5 rounded-2xl bg-zinc-50 dark:bg-white/5 border border-zinc-200/70 dark:border-white/5 hover:border-zinc-300 dark:hover:border-zinc-700 transition-colors flex items-center justify-between text-left cursor-pointer group"
              >
                <div className="min-w-0 pr-2">
                  <div className="flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
                    <span className="text-xs font-bold text-zinc-900 dark:text-white truncate">
                      {activeProject?.name || "No Project"}
                    </span>
                  </div>
                  <span className="text-[10px] text-zinc-400 font-mono-code truncate block mt-0.5">
                    {activeProject?.domain || "orbitform.space"}
                  </span>
                </div>
                <ChevronDown className="w-3.5 h-3.5 text-zinc-400 group-hover:text-zinc-700 dark:group-hover:text-zinc-200 shrink-0" />
              </button>

              {/* Project Dropdown */}
              {isProjectDropdownOpen && (
                <div className="absolute bottom-full left-0 right-0 mb-2 p-1.5 rounded-2xl bg-white dark:bg-[#1f2025] border border-zinc-200 dark:border-white/10 shadow-xl z-50 animate-in fade-in zoom-in-95">
                  <div className="max-h-44 overflow-y-auto space-y-1">
                    {projects.map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => {
                          handleSelectProject(p.id);
                          setIsProjectDropdownOpen(false);
                        }}
                        className={`w-full px-3 py-2 rounded-xl text-xs flex items-center justify-between text-left cursor-pointer ${
                          p.id === activeProjectId
                            ? "bg-zinc-950 text-white dark:bg-white dark:text-zinc-950 font-bold"
                            : "text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-white/5"
                        }`}
                      >
                        <div className="truncate">
                          <div>{p.name}</div>
                          <div className="text-[10px] opacity-70 font-mono-code">{p.domain}</div>
                        </div>
                        {p.id === activeProjectId && <Check className="w-3.5 h-3.5 shrink-0 ml-1" />}
                      </button>
                    ))}
                  </div>

                  <div className="pt-1.5 mt-1.5 border-t border-zinc-100 dark:border-white/5">
                    <button
                      type="button"
                      onClick={() => {
                        setIsProjectDropdownOpen(false);
                        setIsNewProjectModalOpen(true);
                      }}
                      className="w-full px-3 py-2 rounded-xl text-xs font-semibold text-zinc-900 dark:text-white hover:bg-zinc-100 dark:hover:bg-white/5 flex items-center gap-2 cursor-pointer transition-colors"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Create Project</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Bottom Sidebar Footer */}
          <div className="pt-4 border-t border-zinc-100 dark:border-white/5 space-y-1">
            <button
              type="button"
              onClick={() => switchTab("settings")}
              className={`w-full flex items-center gap-3 px-3.5 py-2 rounded-2xl text-xs font-medium cursor-pointer transition-colors ${
                activeTab === "settings"
                  ? "bg-zinc-950 text-white dark:bg-white dark:text-zinc-950 font-semibold"
                  : "text-zinc-500 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-white/5"
              }`}
            >
              <KeyRound className="w-4 h-4" />
              <span>Settings & Keys</span>
            </button>

            <button
              type="button"
              onClick={onBackToLanding}
              className="w-full flex items-center justify-between px-3.5 py-2 rounded-2xl text-xs font-medium text-zinc-500 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-white/5 cursor-pointer transition-colors"
            >
              <span className="flex items-center gap-3">
                <ExternalLink className="w-4 h-4" />
                <span>View Landing Page</span>
              </span>
              <span className="text-[10px] font-mono-code text-zinc-400">site ↗</span>
            </button>
          </div>
        </aside>

        {/* =======================================================
            MAIN CONTENT AREA (Scrolls independently of fixed sidebar)
           ======================================================= */}
        <main className="flex-1 ml-64 min-w-0 min-h-screen p-6 sm:p-8 lg:p-10 flex flex-col justify-between overflow-x-hidden">
          {/* Top Bar Header (Matches "Hi, Dilan!" in reference) */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-6 mb-6 border-b border-zinc-200/70 dark:border-white/5">
            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-zinc-900 dark:text-white">
                Hi, {firstName}!
              </h1>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1 flex items-center gap-2">
                <span className="inline-flex items-center gap-1.5 font-medium">
                  <span className={`w-2 h-2 rounded-full ${nanoJsOnline ? "bg-emerald-500" : "bg-amber-400"}`} />
                  {activeProject?.name || "OrbitForm Router"}
                </span>
                <span>•</span>
                <span className="font-mono-code">api.orbitform.space/submit</span>
                <span>•</span>
                <span className="font-mono-code text-[11px] text-zinc-400">
                  {nanoJsOnline ? "NanoJS v1.0 (Live)" : "NanoJS Engine"}
                </span>
              </p>
            </div>

            {/* Right Header Controls */}
            <div className="flex items-center gap-3">
              {/* + Create Project Button (Solid Pill from reference) */}
              <button
                type="button"
                onClick={() => setIsNewProjectModalOpen(true)}
                className="h-10 px-4 rounded-2xl bg-zinc-950 text-white dark:bg-white dark:text-zinc-950 hover:opacity-90 font-semibold text-xs flex items-center gap-2 transition-all cursor-pointer shadow-xs"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Create Project</span>
              </button>

              {/* Test Submit Shortcut */}
              <button
                type="button"
                onClick={() => setIsTestModalOpen(true)}
                className="h-10 px-3.5 rounded-2xl bg-white dark:bg-[#18191d] border border-zinc-200/80 dark:border-white/5 hover:border-zinc-300 dark:hover:border-zinc-700 text-zinc-800 dark:text-zinc-200 text-xs font-semibold flex items-center gap-2 transition-colors cursor-pointer shadow-2xs"
                title="Send test packet"
              >
                <Send className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Test Form</span>
              </button>

              {/* Theme Toggle */}
              <button
                type="button"
                onClick={onToggleTheme}
                aria-label="Toggle theme"
                className="w-10 h-10 rounded-2xl bg-white dark:bg-[#18191d] border border-zinc-200/80 dark:border-white/5 flex items-center justify-center text-zinc-500 hover:text-zinc-900 dark:hover:text-white transition-colors cursor-pointer shadow-2xs"
              >
                {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              </button>

              {/* User Avatar with Profile Dropdown */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setIsUserMenuOpen((v) => !v)}
                  className="w-10 h-10 rounded-2xl bg-zinc-900 text-white dark:bg-white dark:text-zinc-900 font-bold text-xs flex items-center justify-center shadow-xs cursor-pointer hover:ring-2 hover:ring-zinc-400 dark:hover:ring-zinc-600 transition-all"
                  title={user?.email || "User Profile"}
                >
                  {userInitial}
                </button>

                {isUserMenuOpen && (
                  <div className="absolute right-0 top-full mt-2 w-56 rounded-2xl bg-white dark:bg-[#18191d] border border-zinc-200 dark:border-white/10 p-2 shadow-2xl z-50 animate-in fade-in zoom-in-95">
                    <div className="px-3 py-2 border-b border-zinc-100 dark:border-white/5 mb-1">
                      <div className="text-xs font-bold text-zinc-900 dark:text-white truncate">
                        {user?.name || "Developer"}
                      </div>
                      <div className="text-[11px] text-zinc-400 font-mono-code truncate">
                        {user?.email || "founder@orbitform.space"}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        setIsUserMenuOpen(false);
                        switchTab("settings");
                      }}
                      className="w-full px-3 py-2 rounded-xl text-xs text-left text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-white/5 flex items-center gap-2 cursor-pointer"
                    >
                      <KeyRound className="w-3.5 h-3.5" />
                      <span>Project Settings</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setIsUserMenuOpen(false);
                        onSignOut();
                      }}
                      className="w-full px-3 py-2 rounded-xl text-xs text-left text-red-500 hover:bg-red-500/10 flex items-center gap-2 cursor-pointer mt-1 font-semibold"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>Sign Out</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* =======================================================
              VIEW CONTENT (Either OnboardingWizard or Tab Views)
             ======================================================= */}
          <div className="flex-1">
            {projects.length === 0 ? (
              <OnboardingWizard
                user={user}
                onCreateProject={handleCreateProjectFromWizard}
              />
            ) : (
              <>
                {activeTab === "overview" && (
                  <OverviewView
                    workspace={workspace}
                    onNavigateTab={switchTab}
                    onOpenTestModal={() => setIsTestModalOpen(true)}
                    onOpenNewProjectModal={() => setIsNewProjectModalOpen(true)}
                    onUpdateWorkspace={onUpdateWorkspace}
                  />
                )}

                {activeTab === "inbox" && (
                  <SubmissionsView
                    user={user}
                    workspace={workspace}
                    onUpdateWorkspace={onUpdateWorkspace}
                  />
                )}

                {activeTab === "routing" && (
                  <RoutingView
                    user={user}
                    workspace={workspace}
                    onUpdateWorkspace={onUpdateWorkspace}
                  />
                )}

                {activeTab === "automations" && (
                  <AutomationsView
                    workspace={workspace}
                    onUpdateWorkspace={onUpdateWorkspace}
                  />
                )}

                {activeTab === "security" && (
                  <SecurityView
                    workspace={workspace}
                    onUpdateWorkspace={onUpdateWorkspace}
                  />
                )}

                {activeTab === "settings" && (
                  <SettingsView
                    workspace={workspace}
                    onUpdateWorkspace={onUpdateWorkspace}
                  />
                )}
              </>
            )}
          </div>
        </main>

      {/* Test Submission Modal */}
      <TestSubmitModal
        isOpen={isTestModalOpen}
        onClose={() => setIsTestModalOpen(false)}
        workspace={workspace}
        onUpdateWorkspace={onUpdateWorkspace}
      />

      {/* New Project Modal */}
      <NewProjectModal
        isOpen={isNewProjectModalOpen}
        onClose={() => setIsNewProjectModalOpen(false)}
        onCreateProject={handleCreateProject}
      />
    </div>
  );
}
