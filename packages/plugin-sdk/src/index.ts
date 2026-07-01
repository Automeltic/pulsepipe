export interface OAuthToken {
  accessToken: string;
  refreshToken: string;
  expiresAt: Date;
}

export interface WebhookEvent {
  eventType: 'pipeline.created' | 'pipeline.updated' | 'job.updated' | 'pipeline.started' | 'pipeline.completed' | 'pipeline.failed';
  providerRunId: string;
  projectId: string;
  status: string;
  timestamp: string;
  payload: any;
}

export interface PipelineStep {
  id: string;
  name: string;
  status: string;
  startedAt?: Date;
  finishedAt?: Date;
  durationSeconds?: number;
}

export interface PipelineJob {
  id: string;
  name: string;
  status: string;
  startedAt?: Date;
  finishedAt?: Date;
  durationSeconds?: number;
  steps: PipelineStep[];
}

export interface PipelineRun {
  id: string;
  pipelineId: string;
  providerRunId: string;
  status: string;
  triggerType: string;
  commitSha: string;
  commitMessage: string;
  branch: string;
  startedAt?: Date;
  finishedAt?: Date;
  durationSeconds?: number;
  jobs: PipelineJob[];
}

export interface ProjectInfo {
  id: string;
  name: string;
  fullName: string;
  webUrl: string;
  avatarUrl?: string;
}

export interface IPlugin {
  readonly name: string;
  readonly provider: string;

  getOAuthUrl(state: string): Promise<string>;
  exchangeCode(code: string): Promise<OAuthToken>;
  refreshToken(refreshToken: string): Promise<OAuthToken>;

  verifyWebhookSignature(payload: string, signature: string, secret: string): boolean;
  parseWebhookEvent(payload: any): WebhookEvent;

  getPipelineRun(accessToken: string, projectId: string, runId: string): Promise<PipelineRun>;
  triggerRollback(accessToken: string, projectId: string, runId: string, targetSha: string): Promise<void>;
  cancelPipeline(accessToken: string, projectId: string, runId: string): Promise<void>;

  getProjects(accessToken: string): Promise<ProjectInfo[]>;
  getProjectPipelines(accessToken: string, projectId: string): Promise<any[]>;
}

export interface PluginManifest {
  name: string;
  provider: string;
  version: string;
  description: string;
  entryPoint: string;
  scopes: string[];
}

export function createPlugin(plugin: IPlugin): IPlugin {
  return plugin;
}

export function validateWebhookSignature(
  provider: string,
  payload: string,
  signature: string,
  secret: string
): boolean {
  const crypto = require('crypto');
  const hmac = crypto.createHmac('sha256', secret);
  const digest = hmac.update(payload).digest('hex');
  const expectedSignature = `${provider === 'github' ? 'sha256=' : ''}${digest}`;
  return crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(expectedSignature));
}
