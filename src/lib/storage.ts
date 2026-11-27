import type { UserAccount, WorkspaceState } from "../types/orbitform";

const USERS_KEY = "orbitform_users_v2";
const SESSION_KEY = "orbitform_session_v2";
const WORKSPACE_KEY = "orbitform_workspace_v2";

interface StoredUser extends UserAccount {
  password: string;
}

export const DEFAULT_WORKSPACE: WorkspaceState = {
  projects: [
    {
      id: "proj_orbit_01",
      name: "orbitform-prod",
      domain: "orbitform.space",
      accessKey: "orb_live_9f4a2c8e1d70b643",
      targetEmails: ["priyanshugaurav01@gmail.com"],
      resendApiKey: (typeof import.meta !== "undefined" && import.meta.env && import.meta.env.VITE_RESEND_API_KEY) ? import.meta.env.VITE_RESEND_API_KEY : "",
      fromEmail: "OrbitForm <noreply@orbitform.space>",
      backupFromEmail: "OrbitForm <noreply@priyanshugaurav.space>",
      blockDisposable: true,
      autoResponder: false,
      autoResponderMsg: "Thanks for reaching out! We received your submission through OrbitForm.",
      webhooks: [
        {
          id: "wh_discord_01",
          name: "Discord Alert Channel",
          url: "https://discord.com/api/webhooks/example",
          target: "discord",
          active: true,
        },
      ],
      disposableDomains: [
        "10minutemail.com",
        "guerrillamail.com",
        "temp-mail.org",
        "mailinator.com",
        "yopmail.com",
      ],
      allowedOrigins: ["https://orbitform.space", "http://localhost:5173"],
      createdAt: 1795608000000,
    },
  ],
  activeProjectId: "proj_orbit_01",
  project: {
    name: "orbitform-prod",
    domain: "orbitform.space",
    fromEmail: "noreply@orbitform.space",
    targetEmail: "priyanshugaurav01@gmail.com",
    targetEmails: ["priyanshugaurav01@gmail.com"],
    autoResponder: false,
    autoResponderMessage: "Thanks for reaching out. We received your message and will reply shortly.",
    autoResponderMsg: "Thanks for reaching out. We received your message and will reply shortly.",
    blockDisposable: true,
    privacyMode: false,
    accessKey: "orb_live_9f4a2c8e1d70b643",
    resendApiKey: (typeof import.meta !== "undefined" && import.meta.env && import.meta.env.VITE_RESEND_API_KEY) ? import.meta.env.VITE_RESEND_API_KEY : "",
  },
  submissions: [],
  webhooks: [
    {
      id: "wh_discord_ops",
      name: "Discord #leads",
      url: "https://discord.com/api/webhooks/1294810/orbit-leads",
      enabled: true,
      events: ["submission.created"],
      lastStatus: 200,
      lastLatencyMs: 42,
      lastTriggeredAt: new Date(Date.now() - 1000 * 60 * 8).toISOString(),
    },
    {
      id: "wh_crm_sync",
      name: "Internal CRM Hook",
      url: "https://api.orbitform.space/hooks/crm-ingest",
      enabled: true,
      events: ["submission.created", "email.delivered"],
      lastStatus: 200,
      lastLatencyMs: 28,
      lastTriggeredAt: new Date(Date.now() - 1000 * 60 * 74).toISOString(),
    },
  ],
};

export function loadWorkspace(): WorkspaceState {
  try {
    if (typeof localStorage !== "undefined") {
      const resetFlag = localStorage.getItem("orbitform_mongo_reset_v2");
      if (resetFlag !== "true") {
        localStorage.removeItem(WORKSPACE_KEY);
        localStorage.removeItem("orbitform_workspace");
        localStorage.setItem("orbitform_mongo_reset_v2", "true");
        return DEFAULT_WORKSPACE;
      }
    }
    const raw = localStorage.getItem(WORKSPACE_KEY);
    if (!raw) return DEFAULT_WORKSPACE;
    const parsed = JSON.parse(raw) as WorkspaceState;
    if (!parsed?.project || !Array.isArray(parsed?.submissions) || !Array.isArray(parsed?.webhooks)) {
      return DEFAULT_WORKSPACE;
    }
    // Migration: ensure projects array exists
    if (!Array.isArray(parsed.projects) || parsed.projects.length === 0) {
      parsed.projects = [
        {
          id: "proj_orbit_01",
          name: parsed.project.name || "orbitform-prod",
          domain: parsed.project.domain || "orbitform.space",
          accessKey: parsed.project.accessKey || "orb_live_9f4a2c8e1d70b643",
          targetEmails: parsed.project.targetEmails || [parsed.project.targetEmail || "founder@orbitform.space"],
          resendApiKey: parsed.project.resendApiKey || "",
          fromEmail: `OrbitForm <noreply@${parsed.project.domain || "orbitform.space"}>`,
          blockDisposable: parsed.project.blockDisposable ?? true,
          autoResponder: parsed.project.autoResponder ?? false,
          autoResponderMsg: parsed.project.autoResponderMsg || parsed.project.autoResponderMessage,
          webhooks: [],
          disposableDomains: [
            "10minutemail.com", "guerrillamail.com", "temp-mail.org", "mailinator.com", "yopmail.com"
          ],
          allowedOrigins: [`https://${parsed.project.domain || "orbitform.space"}`, "http://localhost:5173"],
          createdAt: 1795608000000,
        },
      ];
      parsed.activeProjectId = parsed.projects[0].id;
    }
    return parsed;
  } catch {
    return DEFAULT_WORKSPACE;
  }
}

export function saveWorkspace(state: WorkspaceState): void {
  try {
    localStorage.setItem(WORKSPACE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors
  }
}

export function setSessionUser(user: UserAccount): void {
  try {
    localStorage.setItem(SESSION_KEY, JSON.stringify(user));
    localStorage.setItem("orbitform_user", JSON.stringify(user));
  } catch {}
}

export function getSessionUser(): UserAccount | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY) || localStorage.getItem("orbitform_user");
    return raw ? (JSON.parse(raw) as UserAccount) : null;
  } catch {
    return null;
  }
}

export function signOutUser(): void {
  try {
    localStorage.removeItem(SESSION_KEY);
    localStorage.removeItem("orbitform_user");
  } catch {}
}

function getStoredUsers(): StoredUser[] {
  try {
    const raw = localStorage.getItem(USERS_KEY);
    return raw ? (JSON.parse(raw) as StoredUser[]) : [];
  } catch {
    return [];
  }
}

export function registerWithEmail(name: string, email: string, password: string): { user?: UserAccount; error?: string } {
  const cleanEmail = email.trim().toLowerCase();
  const cleanName = name.trim();
  if (!cleanName) return { error: "Name is required." };
  if (!cleanEmail || !cleanEmail.includes("@")) return { error: "Enter a valid email address." };
  if (password.length < 6) return { error: "Password must be at least 6 characters." };

  const users = getStoredUsers();
  if (users.some((u) => u.email === cleanEmail)) {
    return { error: "An account with this email already exists. Try logging in." };
  }

  const newUser: StoredUser = {
    id: `usr_${Math.random().toString(36).slice(2, 10)}`,
    name: cleanName,
    email: cleanEmail,
    password,
    createdAt: new Date().toISOString(),
  };

  users.push(newUser);
  localStorage.setItem(USERS_KEY, JSON.stringify(users));

  const publicUser: UserAccount = {
    id: newUser.id,
    name: newUser.name,
    email: newUser.email,
    createdAt: newUser.createdAt,
  };
  localStorage.setItem(SESSION_KEY, JSON.stringify(publicUser));
  return { user: publicUser };
}

export function loginWithEmail(email: string, password: string): { user?: UserAccount; error?: string } {
  const cleanEmail = email.trim().toLowerCase();
  if (!cleanEmail || !password) return { error: "Email and password are required." };

  const users = getStoredUsers();
  const match = users.find((u) => u.email === cleanEmail);
  if (!match) {
    return { error: "No local account found for this email. Create an account first." };
  }
  if (match.password !== password) {
    return { error: "Incorrect password." };
  }

  const publicUser: UserAccount = {
    id: match.id,
    name: match.name,
    email: match.email,
    createdAt: match.createdAt,
  };
  localStorage.setItem(SESSION_KEY, JSON.stringify(publicUser));
  return { user: publicUser };
}
