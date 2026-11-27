export interface UserAccount {
  id: string;
  name: string;
  email: string;
  createdAt: string;
}

export interface SubmissionItem {
  id: string;
  createdAt: string;
  status: "delivered" | "blocked";
  read: boolean;
  subject: string;
  resendId?: string;
  webhookStatus?: string;
  payload: {
    name: string;
    email: string;
    message: string;
    source?: string;
    [key: string]: string | undefined;
  };
}

export interface WebhookEndpoint {
  id: string;
  name: string;
  url: string;
  enabled: boolean;
  events: string[];
  lastStatus: number;
  lastLatencyMs: number;
  lastTriggeredAt: string;
}

export interface ProjectSettings {
  name: string;
  domain: string;
  fromEmail: string;
  targetEmail: string;
  targetEmails?: string[];
  autoResponder: boolean;
  autoResponderMessage: string;
  autoResponderMsg?: string;
  blockDisposable: boolean;
  privacyMode: boolean;
  accessKey: string;
  resendApiKey?: string;
}

export interface ProjectItem {
  id: string;
  name: string;
  domain: string;
  accessKey: string;
  targetEmails: string[];
  resendApiKey?: string;
  fromEmail?: string;
  backupFromEmail?: string;
  blockDisposable?: boolean;
  privacyMode?: boolean;
  autoResponder?: boolean;
  autoResponderMsg?: string;
  webhooks?: Array<{
    id: string;
    name: string;
    url: string;
    target: "discord" | "slack" | "api";
    active: boolean;
  }>;
  disposableDomains?: string[];
  allowedOrigins?: string[];
  createdAt?: number;
}

export interface BackendStats {
  totalIngestion: number;
  deliveredCount: number;
  blockedCount: number;
  deliverabilityRate: string;
  avgLatency: string;
  histogram: Array<{
    day: string;
    delivered: number;
    blocked: number;
  }>;
}

export interface WorkspaceState {
  projects: ProjectItem[];
  activeProjectId: string;
  project: ProjectSettings;
  submissions: SubmissionItem[];
  webhooks: WebhookEndpoint[];
  stats?: BackendStats;
}
