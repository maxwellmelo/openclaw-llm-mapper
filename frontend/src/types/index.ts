export interface Model {
  id: string;
  name: string;
  provider: string;
}

export interface Provider {
  id: string;
  name: string;
  models: Model[];
}

export interface Agent {
  id: string;
  name: string;
  type: 'agent';
  model: string | null;
  complexity: 'heavy' | 'medium' | 'light';
  recommendedModel: string | null;
}

export interface CronJob {
  id: string;
  name: string;
  type: 'cron';
  agentId: string;
  schedule: string;
  model: string | null;
  complexity: 'heavy' | 'medium' | 'light';
  enabled: boolean;
  recommendedModel: string | null;
}

export interface AppData {
  providers: Provider[];
  agents: Agent[];
  cronJobs: CronJob[];
}

export interface AuditEntry {
  id: string;
  timestamp: string;
  action: string;
  agentId?: string;
  jobId?: string;
  jobName?: string;
  previousModel?: string | null;
  newModel?: string;
  backupPath?: string;
  changes?: unknown[];
  appliedCount?: number;
}

export interface AssignResult {
  ok?: boolean;
  dryRun?: boolean;
  preview?: {
    agentId?: string;
    jobId?: string;
    jobName?: string;
    previousModel: string | null;
    newModel: string;
  };
  agentId?: string;
  jobId?: string;
  previousModel?: string | null;
  newModel?: string;
  backupPath?: string;
  error?: string;
}

export type PanelTab = 'graph' | 'audit';
export type NodeKind = 'provider' | 'model' | 'agent' | 'cron';
