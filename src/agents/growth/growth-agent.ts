import { v4 as uuidv4 } from 'uuid';
import { generateJSON, type ChatMessage } from '../../core/openai-client';
import { getDatabase } from '../../core/database';
import { createAgentLogger } from '../../core/logger';
import type {
  InfluencerProfile,
  GrowthPlan,
  CommentReply,
  DMScript,
  CTAStrategy,
  ViralRoadmapItem,
} from '../../core/types';

const log = createAgentLogger('GrowthAgent');

/**
 * Growth & Engagement Agent
 * Manages comment replies, DM scripts, CTA strategies, and growth planning.
 */
export class GrowthAgent {
  /**
   * Generate a weekly growth plan.
   */
  async generateWeeklyGrowthPlan(
    profile: InfluencerProfile,
    weekNumber = 1,
    currentFollowers = 0
  ): Promise<GrowthPlan> {
    log.info('Generating weekly growth plan', { profileId: profile.id, weekNumber });

    const messages: ChatMessage[] = [
      {
        role: 'system',
        content: `You are an expert social media growth strategist.
Create detailed, actionable weekly growth plans that drive real results.
Return valid JSON only.`,
      },
      {
        role: 'user',
        content: `Create a weekly growth plan:

Influencer: ${profile.name}
Niche: ${profile.niche}
Platforms: ${profile.targetAudience.platforms.join(', ')}
Current Followers: ${currentFollowers || 'New account'}
Week Number: ${weekNumber}
Tone: ${profile.tone}
Content Pillars: ${profile.brandVoice.contentPillars.join(', ')}

Return JSON:
{
  "goals": [
    { "metric": "Followers", "currentValue": ${currentFollowers}, "targetValue": 0, "strategy": "How to achieve" }
  ],
  "dailyActions": [
    {
      "day": "Monday",
      "actions": ["action 1", "action 2"],
      "postingTimes": ["9:00 AM EST", "6:00 PM EST"],
      "engagementTasks": ["task 1", "task 2"]
    }
  ],
  "ctaStrategy": {
    "primaryCTA": "Main call to action",
    "secondaryCTAs": ["CTA 1", "CTA 2", "CTA 3"],
    "bioLinkStrategy": "Bio link approach",
    "storyCtAs": ["Story CTA 1", "Story CTA 2"]
  },
  "viralRoadmap": [
    {
      "week": ${weekNumber},
      "strategy": "Viral strategy for this week",
      "contentType": "reel|carousel|single_image",
      "expectedOutcome": "Expected result"
    }
  ]
}

Include all 7 days. Be specific and actionable.`,
      },
    ];

    const planData = await generateJSON<Omit<GrowthPlan, 'id' | 'profileId' | 'weekNumber'>>(
      messages,
      { temperature: 0.85, maxTokens: 4000 }
    );

    const plan: GrowthPlan = {
      id: uuidv4(),
      profileId: profile.id,
      weekNumber,
      ...planData,
    };

    this.saveGrowthPlan(plan);
    log.info('Growth plan generated', { id: plan.id, weekNumber });

    return plan;
  }

  /**
   * Generate auto-reply templates for different comment types.
   */
  async generateCommentReplies(
    profile: InfluencerProfile
  ): Promise<CommentReply[]> {
    log.info('Generating comment reply templates', { profileId: profile.id });

    const messages: ChatMessage[] = [
      {
        role: 'system',
        content: `You are a community management expert.
Create authentic, on-brand comment reply templates. Return valid JSON only.`,
      },
      {
        role: 'user',
        content: `Generate comment reply templates:

Influencer: ${profile.name}
Tone: ${profile.tone}
Brand Voice: ${profile.brandVoice.phrases.join(', ')}
Emoji Style: ${profile.brandVoice.emojiStyle}

Return JSON:
{
  "replies": [
    {
      "commentType": "positive|question|negative|spam|collaboration",
      "replyTemplate": "Reply template with [placeholders] for personalization",
      "tone": "Tone description"
    }
  ]
}

Create 2-3 templates per comment type (10-15 total). Make them feel genuine, not robotic.`,
      },
    ];

    const response = await generateJSON<{ replies: CommentReply[] }>(
      messages,
      { temperature: 0.85, maxTokens: 2000 }
    );

    return response.replies;
  }

  /**
   * Generate DM lead generation scripts.
   */
  async generateDMScripts(
    profile: InfluencerProfile
  ): Promise<DMScript[]> {
    log.info('Generating DM scripts', { profileId: profile.id });

    const messages: ChatMessage[] = [
      {
        role: 'system',
        content: `You are a DM marketing and lead generation expert.
Create conversational, non-pushy DM sequences. Return valid JSON only.`,
      },
      {
        role: 'user',
        content: `Generate DM scripts for lead generation:

Influencer: ${profile.name}
Niche: ${profile.niche}
Tone: ${profile.tone}
Target Audience Pain Points: ${profile.targetAudience.painPoints.join(', ')}

Return JSON:
{
  "scripts": [
    {
      "purpose": "welcome|lead_gen|collaboration|follow_up",
      "messageSequence": ["Message 1", "Message 2 (sent after reply)", "Message 3"],
      "triggerCondition": "When to send this sequence"
    }
  ]
}

Create 4-5 scripts. Each should have 2-4 messages in the sequence.
Make them conversational and value-first, not salesy.`,
      },
    ];

    const response = await generateJSON<{ scripts: DMScript[] }>(
      messages,
      { temperature: 0.8, maxTokens: 2000 }
    );

    return response.scripts;
  }

  /**
   * Generate a CTA strategy.
   */
  async generateCTAStrategy(
    profile: InfluencerProfile
  ): Promise<CTAStrategy> {
    log.info('Generating CTA strategy', { profileId: profile.id });

    const messages: ChatMessage[] = [
      {
        role: 'system',
        content: 'You are a conversion optimization expert for social media. Return valid JSON only.',
      },
      {
        role: 'user',
        content: `Create a CTA strategy:

Influencer: ${profile.name}
Niche: ${profile.niche}
Tone: ${profile.tone}
Platforms: ${profile.targetAudience.platforms.join(', ')}

Return JSON:
{
  "primaryCTA": "Main CTA used across all content",
  "secondaryCTAs": ["CTA variation 1", "CTA variation 2", "CTA variation 3", "CTA variation 4", "CTA variation 5"],
  "bioLinkStrategy": "What the bio link should lead to and why",
  "storyCtAs": ["Story-specific CTA 1", "Story-specific CTA 2", "Story-specific CTA 3"]
}`,
      },
    ];

    return generateJSON<CTAStrategy>(messages, { temperature: 0.8, maxTokens: 1000 });
  }

  /**
   * Generate a viral strategy roadmap (4-week plan).
   */
  async generateViralRoadmap(
    profile: InfluencerProfile,
    weeks = 4
  ): Promise<ViralRoadmapItem[]> {
    log.info('Generating viral roadmap', { profileId: profile.id, weeks });

    const messages: ChatMessage[] = [
      {
        role: 'system',
        content: 'You are a viral growth strategist. Return valid JSON only.',
      },
      {
        role: 'user',
        content: `Create a ${weeks}-week viral strategy roadmap:

Influencer: ${profile.name}
Niche: ${profile.niche}
Tone: ${profile.tone}
Content Pillars: ${profile.brandVoice.contentPillars.join(', ')}
Platforms: ${profile.targetAudience.platforms.join(', ')}

Return JSON:
{
  "roadmap": [
    {
      "week": 1,
      "strategy": "Detailed strategy for this week",
      "contentType": "reel|carousel|single_image|story|short",
      "expectedOutcome": "What to expect"
    }
  ]
}

Create one entry per week. Each strategy should build on the previous week.`,
      },
    ];

    const response = await generateJSON<{ roadmap: ViralRoadmapItem[] }>(
      messages,
      { temperature: 0.85, maxTokens: 2000 }
    );

    return response.roadmap;
  }

  // ---- Database Operations ----

  private saveGrowthPlan(plan: GrowthPlan): void {
    const db = getDatabase();
    db.prepare(`
      INSERT INTO growth_plans (id, profile_id, week_number, goals, daily_actions, cta_strategy, viral_roadmap)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(
      plan.id, plan.profileId, plan.weekNumber,
      JSON.stringify(plan.goals),
      JSON.stringify(plan.dailyActions),
      JSON.stringify(plan.ctaStrategy),
      JSON.stringify(plan.viralRoadmap)
    );
  }

  getGrowthPlans(profileId: string, limit = 5): GrowthPlan[] {
    const db = getDatabase();
    const rows = db.prepare(
      'SELECT * FROM growth_plans WHERE profile_id = ? ORDER BY week_number DESC LIMIT ?'
    ).all(profileId, limit) as Record<string, string | number>[];

    return rows.map((row) => ({
      id: row.id as string,
      profileId: row.profile_id as string,
      weekNumber: row.week_number as number,
      goals: JSON.parse(row.goals as string),
      dailyActions: JSON.parse(row.daily_actions as string),
      ctaStrategy: JSON.parse(row.cta_strategy as string),
      viralRoadmap: JSON.parse(row.viral_roadmap as string),
    }));
  }
}
