import cron from 'node-cron';
import { config } from '../core/config';
import { createAgentLogger } from '../core/logger';

const log = createAgentLogger('Scheduler');

interface ScheduledJob {
  name: string;
  schedule: string;
  task: cron.ScheduledTask;
  enabled: boolean;
}

const jobs: Map<string, ScheduledJob> = new Map();

/**
 * Schedule a recurring job.
 */
export function scheduleJob(
  name: string,
  cronExpression: string,
  handler: () => Promise<void>
): void {
  if (jobs.has(name)) {
    log.warn('Job already exists, replacing', { name });
    jobs.get(name)?.task.stop();
  }

  const task = cron.schedule(cronExpression, async () => {
    log.info('Running scheduled job', { name });
    try {
      await handler();
      log.info('Scheduled job completed', { name });
    } catch (error) {
      log.error('Scheduled job failed', { name, error });
    }
  });

  jobs.set(name, { name, schedule: cronExpression, task, enabled: true });
  log.info('Job scheduled', { name, schedule: cronExpression });
}

/**
 * Stop a scheduled job.
 */
export function stopJob(name: string): boolean {
  const job = jobs.get(name);
  if (!job) return false;

  job.task.stop();
  job.enabled = false;
  log.info('Job stopped', { name });
  return true;
}

/**
 * Start a stopped job.
 */
export function startJob(name: string): boolean {
  const job = jobs.get(name);
  if (!job) return false;

  job.task.start();
  job.enabled = true;
  log.info('Job started', { name });
  return true;
}

/**
 * List all scheduled jobs.
 */
export function listJobs(): Array<{ name: string; schedule: string; enabled: boolean }> {
  return Array.from(jobs.values()).map(({ name, schedule, enabled }) => ({
    name,
    schedule,
    enabled,
  }));
}

/**
 * Stop all scheduled jobs.
 */
export function stopAllJobs(): void {
  for (const [name, job] of jobs) {
    job.task.stop();
    log.info('Job stopped', { name });
  }
  jobs.clear();
  log.info('All jobs stopped');
}

/**
 * Initialize default scheduled jobs.
 */
export function initializeDefaultJobs(handlers: {
  dailyContent: () => Promise<void>;
  engagementCheck: () => Promise<void>;
}): void {
  scheduleJob(
    'daily-content-generation',
    config.scheduling.dailyContentCron,
    handlers.dailyContent
  );

  scheduleJob(
    'engagement-check',
    config.scheduling.engagementCheckCron,
    handlers.engagementCheck
  );

  log.info('Default jobs initialized', {
    dailyContent: config.scheduling.dailyContentCron,
    engagement: config.scheduling.engagementCheckCron,
  });
}
