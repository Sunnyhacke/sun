import { v4 as uuidv4 } from 'uuid';
import { getDatabase } from '../core/database';
import { createAgentLogger } from '../core/logger';
import type { AutomationWorkflow, WorkflowStep } from '../core/types';

const log = createAgentLogger('AutomationFlow');

/**
 * Automation Flow Manager
 * Defines and manages automation workflows connecting all services.
 */
export class AutomationFlow {
  /**
   * Get all predefined automation workflows.
   */
  getWorkflowTemplates(): AutomationWorkflow[] {
    return [
      this.dailyContentPipeline(),
      this.engagementAutomation(),
      this.trendMonitoring(),
      this.contentCalendarSync(),
      this.analyticsReporting(),
      this.leadGenerationFlow(),
    ];
  }

  /**
   * Daily Content Generation Pipeline
   */
  private dailyContentPipeline(): AutomationWorkflow {
    return {
      id: uuidv4(),
      name: 'Daily Content Generation Pipeline',
      trigger: 'CRON: 0 8 * * * (Every day at 8:00 AM)',
      schedule: '0 8 * * *',
      enabled: true,
      steps: [
        {
          stepNumber: 1,
          action: 'Generate Trend Report',
          service: 'TrendAgent',
          input: 'Influencer profile + current date',
          output: 'TrendReport with trending topics and viral formats',
          errorHandling: 'Use cached trends from previous day if API fails',
        },
        {
          stepNumber: 2,
          action: 'Generate Content Ideas',
          service: 'ContentAgent',
          input: 'Profile + TrendReport',
          output: '3 content ideas (1 reel, 1 carousel, 1 single post)',
          errorHandling: 'Fall back to content pillar rotation if generation fails',
        },
        {
          stepNumber: 3,
          action: 'Generate Captions & Scripts',
          service: 'ContentAgent',
          input: 'Content ideas from step 2',
          output: 'Instagram captions, reel scripts, hashtags',
          errorHandling: 'Use template-based captions as fallback',
        },
        {
          stepNumber: 4,
          action: 'Generate Image Prompts',
          service: 'VisualAgent',
          input: 'Content ideas + profile visual identity',
          output: 'AI image generation prompts with character consistency',
          errorHandling: 'Use base character prompt with content-specific modifications',
        },
        {
          stepNumber: 5,
          action: 'Save to Database',
          service: 'Database',
          input: 'All generated content',
          output: 'Stored daily content plan',
          errorHandling: 'Retry 3 times, then save to local JSON file',
        },
        {
          stepNumber: 6,
          action: 'Sync to Google Sheets',
          service: 'Google Sheets API',
          input: 'Daily content plan',
          output: 'Updated content calendar spreadsheet',
          errorHandling: 'Queue for next sync if Sheets API is unavailable',
        },
        {
          stepNumber: 7,
          action: 'Schedule Posts',
          service: 'Scheduling Tool (Later/Buffer)',
          input: 'Content + images + posting times',
          output: 'Scheduled posts across platforms',
          errorHandling: 'Send notification to manually schedule if API fails',
        },
      ],
    };
  }

  /**
   * Engagement Automation Workflow
   */
  private engagementAutomation(): AutomationWorkflow {
    return {
      id: uuidv4(),
      name: 'Engagement Automation',
      trigger: 'CRON: */30 * * * * (Every 30 minutes)',
      schedule: '*/30 * * * *',
      enabled: true,
      steps: [
        {
          stepNumber: 1,
          action: 'Fetch New Comments',
          service: 'Instagram Graph API / TikTok API',
          input: 'Account credentials + last check timestamp',
          output: 'List of new comments',
          errorHandling: 'Skip cycle if API rate limited, retry next interval',
        },
        {
          stepNumber: 2,
          action: 'Classify Comments',
          service: 'OpenAI API',
          input: 'Comment text',
          output: 'Comment type: positive/question/negative/spam/collaboration',
          errorHandling: 'Default to "positive" classification if AI unavailable',
        },
        {
          stepNumber: 3,
          action: 'Generate Replies',
          service: 'GrowthAgent',
          input: 'Comment type + comment text + brand voice',
          output: 'Personalized reply',
          errorHandling: 'Use pre-generated template replies',
        },
        {
          stepNumber: 4,
          action: 'Post Replies',
          service: 'Instagram Graph API / TikTok API',
          input: 'Reply text + comment ID',
          output: 'Posted reply confirmation',
          errorHandling: 'Queue reply for manual posting if API fails',
        },
        {
          stepNumber: 5,
          action: 'Log Engagement',
          service: 'Database',
          input: 'Comment + reply + timestamp',
          output: 'Engagement log entry',
          errorHandling: 'Write to local log file as backup',
        },
      ],
    };
  }

  /**
   * Trend Monitoring Workflow
   */
  private trendMonitoring(): AutomationWorkflow {
    return {
      id: uuidv4(),
      name: 'Trend Monitoring',
      trigger: 'CRON: 0 7 * * * (Every day at 7:00 AM, before content generation)',
      schedule: '0 7 * * *',
      enabled: true,
      steps: [
        {
          stepNumber: 1,
          action: 'Scan Trending Topics',
          service: 'TrendAgent + OpenAI',
          input: 'Niche keywords + platform',
          output: 'List of trending topics with relevance scores',
          errorHandling: 'Use previous day trends if scan fails',
        },
        {
          stepNumber: 2,
          action: 'Analyze Competitor Activity',
          service: 'TrendAgent',
          input: 'Competitor list + platform APIs',
          output: 'Competitor content performance data',
          errorHandling: 'Skip competitor analysis, proceed with trends only',
        },
        {
          stepNumber: 3,
          action: 'Generate Remix Strategies',
          service: 'TrendAgent',
          input: 'Trending formats + niche context',
          output: 'Actionable remix strategies',
          errorHandling: 'Use standard content formats as fallback',
        },
        {
          stepNumber: 4,
          action: 'Update Trend Database',
          service: 'Database',
          input: 'Complete trend report',
          output: 'Stored trend data for content generation',
          errorHandling: 'Cache in memory for current session',
        },
      ],
    };
  }

  /**
   * Content Calendar Google Sheets Sync
   */
  private contentCalendarSync(): AutomationWorkflow {
    return {
      id: uuidv4(),
      name: 'Content Calendar Sync',
      trigger: 'After daily content generation OR manual trigger',
      schedule: '0 9 * * *',
      enabled: true,
      steps: [
        {
          stepNumber: 1,
          action: 'Fetch Daily Plan',
          service: 'Database',
          input: 'Current date + profile ID',
          output: 'Daily content plan with all assets',
          errorHandling: 'Generate new plan if none exists',
        },
        {
          stepNumber: 2,
          action: 'Format for Spreadsheet',
          service: 'Internal Formatter',
          input: 'Daily content plan',
          output: 'Formatted rows: Date | Platform | Format | Caption | Hashtags | Image Prompt | Status',
          errorHandling: 'Use simplified format if full format fails',
        },
        {
          stepNumber: 3,
          action: 'Update Google Sheet',
          service: 'Google Sheets API',
          input: 'Formatted data + spreadsheet ID',
          output: 'Updated content calendar',
          errorHandling: 'Export to local CSV as backup',
        },
      ],
    };
  }

  /**
   * Weekly Analytics Reporting
   */
  private analyticsReporting(): AutomationWorkflow {
    return {
      id: uuidv4(),
      name: 'Weekly Analytics Report',
      trigger: 'CRON: 0 9 * * 1 (Every Monday at 9:00 AM)',
      schedule: '0 9 * * 1',
      enabled: true,
      steps: [
        {
          stepNumber: 1,
          action: 'Fetch Platform Analytics',
          service: 'Instagram Graph API / YouTube API / TikTok API',
          input: 'Account credentials + date range (last 7 days)',
          output: 'Follower growth, engagement rates, top posts, reach',
          errorHandling: 'Use available platform data, note missing platforms',
        },
        {
          stepNumber: 2,
          action: 'Analyze Performance',
          service: 'OpenAI API',
          input: 'Analytics data + content posted',
          output: 'Performance insights and recommendations',
          errorHandling: 'Provide raw data without AI analysis',
        },
        {
          stepNumber: 3,
          action: 'Generate Growth Plan',
          service: 'GrowthAgent',
          input: 'Performance data + current goals',
          output: 'Updated weekly growth plan',
          errorHandling: 'Continue with previous week plan',
        },
        {
          stepNumber: 4,
          action: 'Send Report',
          service: 'Email / Google Sheets',
          input: 'Formatted analytics report',
          output: 'Delivered report',
          errorHandling: 'Save report to database for manual review',
        },
      ],
    };
  }

  /**
   * Lead Generation Flow
   */
  private leadGenerationFlow(): AutomationWorkflow {
    return {
      id: uuidv4(),
      name: 'Lead Generation Flow',
      trigger: 'New follower event OR post save event',
      enabled: true,
      steps: [
        {
          stepNumber: 1,
          action: 'Detect Trigger Event',
          service: 'Instagram Webhooks / Polling',
          input: 'Account activity feed',
          output: 'New follower or engagement event',
          errorHandling: 'Poll every 5 minutes as webhook fallback',
        },
        {
          stepNumber: 2,
          action: 'Qualify Lead',
          service: 'OpenAI API',
          input: 'User profile data + interaction type',
          output: 'Lead score and category',
          errorHandling: 'Treat all new followers as warm leads',
        },
        {
          stepNumber: 3,
          action: 'Select DM Sequence',
          service: 'GrowthAgent',
          input: 'Lead category + trigger type',
          output: 'Appropriate DM script',
          errorHandling: 'Use welcome DM script as default',
        },
        {
          stepNumber: 4,
          action: 'Send Initial DM',
          service: 'Instagram DM API',
          input: 'DM text + recipient ID',
          output: 'Sent DM confirmation',
          errorHandling: 'Queue for manual sending if API restricted',
        },
        {
          stepNumber: 5,
          action: 'Schedule Follow-ups',
          service: 'Scheduler',
          input: 'DM sequence + timing rules',
          output: 'Scheduled follow-up messages',
          errorHandling: 'Add to manual follow-up list',
        },
      ],
    };
  }

  /**
   * Get the workflow diagram as text.
   */
  getWorkflowDiagram(): string {
    return `
╔══════════════════════════════════════════════════════════════════╗
║              AI INFLUENCER AGENT — AUTOMATION FLOW              ║
╠══════════════════════════════════════════════════════════════════╣
║                                                                  ║
║  ┌─────────────┐    ┌──────────────┐    ┌─────────────────┐     ║
║  │  SCHEDULER  │───▶│ TREND AGENT  │───▶│ CONTENT AGENT   │     ║
║  │ (node-cron) │    │ (7:00 AM)    │    │ (8:00 AM)       │     ║
║  └──────┬──────┘    └──────────────┘    └────────┬────────┘     ║
║         │                                         │              ║
║         │           ┌──────────────┐              │              ║
║         │           │ VISUAL AGENT │◀─────────────┘              ║
║         │           │ (prompts)    │                             ║
║         │           └──────┬───────┘                             ║
║         │                  │                                     ║
║         │           ┌──────▼───────┐    ┌─────────────────┐     ║
║         │           │   DATABASE   │───▶│  GOOGLE SHEETS  │     ║
║         │           │  (SQLite)    │    │  (Calendar)     │     ║
║         │           └──────┬───────┘    └─────────────────┘     ║
║         │                  │                                     ║
║         │           ┌──────▼───────┐    ┌─────────────────┐     ║
║         ├──────────▶│   POSTING    │───▶│  INSTAGRAM API  │     ║
║         │           │  SCHEDULER   │    │  TIKTOK API     │     ║
║         │           │ (Later/Buffer│    │  YOUTUBE API    │     ║
║         │           └──────────────┘    └─────────────────┘     ║
║         │                                                        ║
║         │  Every 30 min:                                         ║
║         │           ┌──────────────┐    ┌─────────────────┐     ║
║         └──────────▶│   GROWTH     │───▶│  ENGAGEMENT     │     ║
║                     │   AGENT      │    │  (Auto-reply)   │     ║
║                     └──────┬───────┘    └─────────────────┘     ║
║                            │                                     ║
║                     ┌──────▼───────┐    ┌─────────────────┐     ║
║                     │ MONETIZATION │───▶│  LEAD GEN       │     ║
║                     │   AGENT      │    │  (DM Scripts)   │     ║
║                     └──────────────┘    └─────────────────┘     ║
║                                                                  ║
║  Weekly (Monday 9 AM):                                           ║
║  ┌──────────────┐    ┌──────────────┐    ┌────────────────┐     ║
║  │  ANALYTICS   │───▶│   GROWTH     │───▶│  WEEKLY REPORT │     ║
║  │  COLLECTION  │    │   PLANNING   │    │  (Email/Sheet) │     ║
║  └──────────────┘    └──────────────┘    └────────────────┘     ║
║                                                                  ║
╚══════════════════════════════════════════════════════════════════╝

CONNECTION GUIDE:
━━━━━━━━━━━━━━━━
1. OpenAI API    → Powers all AI agents (content, visual, trend, growth)
2. Instagram API → Graph API for posting, comments, DMs, analytics
3. TikTok API    → Content posting and analytics
4. YouTube API   → Shorts uploading and analytics
5. Google Sheets → Content calendar and reporting
6. node-cron     → Internal scheduling for all automated workflows
7. SQLite DB     → Local storage for all generated content and plans
`.trim();
  }

  // ---- Database Operations ----

  saveWorkflow(workflow: AutomationWorkflow): void {
    const db = getDatabase();
    db.prepare(`
      INSERT OR REPLACE INTO workflows (id, name, trigger_event, steps, schedule, enabled)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(
      workflow.id, workflow.name, workflow.trigger,
      JSON.stringify(workflow.steps), workflow.schedule || null,
      workflow.enabled ? 1 : 0
    );
  }

  getWorkflows(): AutomationWorkflow[] {
    const db = getDatabase();
    const rows = db.prepare('SELECT * FROM workflows ORDER BY created_at').all() as Record<string, string | number>[];

    return rows.map((row) => ({
      id: row.id as string,
      name: row.name as string,
      trigger: row.trigger_event as string,
      steps: JSON.parse(row.steps as string) as WorkflowStep[],
      schedule: row.schedule as string | undefined,
      enabled: row.enabled === 1,
    }));
  }
}
