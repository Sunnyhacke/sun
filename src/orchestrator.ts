import { v4 as uuidv4 } from 'uuid';
import { PersonalityEngine } from './agents/personality';
import { ContentAgent } from './agents/content';
import { VisualAgent } from './agents/visual';
import { TrendAgent } from './agents/trend';
import { GrowthAgent } from './agents/growth';
import { MonetizationAgent } from './agents/monetization';
import { AutomationFlow } from './automation';
import { getDatabase } from './core/database';
import { createAgentLogger } from './core/logger';
import type { InfluencerProfile, DailyContentPlan } from './core/types';

const log = createAgentLogger('Orchestrator');

/**
 * Orchestrator Agent
 * Coordinates all agents to run the full daily content pipeline.
 */
export class Orchestrator {
  private personalityEngine: PersonalityEngine;
  private contentAgent: ContentAgent;
  private visualAgent: VisualAgent;
  private trendAgent: TrendAgent;
  private growthAgent: GrowthAgent;
  private monetizationAgent: MonetizationAgent;
  private automationFlow: AutomationFlow;

  constructor() {
    this.personalityEngine = new PersonalityEngine();
    this.contentAgent = new ContentAgent();
    this.visualAgent = new VisualAgent();
    this.trendAgent = new TrendAgent();
    this.growthAgent = new GrowthAgent();
    this.monetizationAgent = new MonetizationAgent();
    this.automationFlow = new AutomationFlow();
  }

  /**
   * Run the complete daily content generation pipeline.
   */
  async runDailyPipeline(profileId: string): Promise<DailyContentPlan> {
    log.info('Starting daily content pipeline', { profileId });

    const profile = this.personalityEngine.getProfile(profileId);
    if (!profile) {
      throw new Error(`Profile not found: ${profileId}`);
    }

    // Step 1: Generate trend report
    log.info('Step 1/6: Generating trend report...');
    const trendReport = await this.trendAgent.generateTrendReport(profile);

    // Step 2: Generate content ideas based on trends
    log.info('Step 2/6: Generating content ideas...');
    const contentIdeas = await this.contentAgent.generateContentIdeas(profile, 3);

    // Step 3: Generate caption for the first content idea
    log.info('Step 3/6: Generating captions and scripts...');
    const caption = await this.contentAgent.generateCaption(profile, contentIdeas[0]);

    // Step 4: Generate reel script for reel-type content
    const reelIdea = contentIdeas.find((i) => i.format === 'reel') || contentIdeas[0];
    const reelScript = await this.contentAgent.generateReelScript(profile, reelIdea);

    // Step 5: Generate carousel for carousel-type content
    const carouselIdea = contentIdeas.find((i) => i.format === 'carousel') || contentIdeas[1] || contentIdeas[0];
    const carouselPost = await this.contentAgent.generateCarousel(profile, carouselIdea);

    // Step 6: Generate image prompts
    log.info('Step 4/6: Generating image prompts...');
    const imagePrompts = await Promise.all(
      contentIdeas.map((idea) => this.visualAgent.generateImagePrompt(profile, idea))
    );

    // Step 7: Get daily growth actions
    log.info('Step 5/6: Generating growth actions...');
    const dayOfWeek = new Date().toLocaleDateString('en-US', { weekday: 'long' });
    const growthActions = {
      day: dayOfWeek,
      actions: ['Post scheduled content', 'Engage with audience for 30 minutes'],
      postingTimes: ['9:00 AM EST', '12:00 PM EST', '6:00 PM EST'],
      engagementTasks: ['Reply to all comments', 'Engage with 20 niche accounts', 'Post 3 stories'],
    };

    // Assemble daily plan
    log.info('Step 6/6: Assembling daily content plan...');
    const dailyPlan: DailyContentPlan = {
      id: uuidv4(),
      profileId: profile.id,
      date: new Date().toISOString().split('T')[0],
      contentIdeas,
      instagramCaption: caption,
      reelScript,
      carouselPost,
      imagePrompts,
      trendReport,
      growthActions,
      createdAt: new Date().toISOString(),
    };

    // Save to database
    this.saveDailyPlan(dailyPlan);

    log.info('Daily pipeline completed', {
      planId: dailyPlan.id,
      contentIdeas: contentIdeas.length,
      imagePrompts: imagePrompts.length,
    });

    return dailyPlan;
  }

  /**
   * Generate a complete example output (for demo/testing).
   */
  async generateExampleOutput(): Promise<DailyContentPlan> {
    log.info('Generating example output...');

    // Create a demo profile first
    const profile = await this.personalityEngine.createProfile({
      niche: 'Tech & AI Lifestyle',
      tone: 'witty',
      platforms: ['instagram', 'youtube_shorts', 'tiktok'],
      additionalContext: 'Focus on making AI accessible and aesthetic for young professionals',
    });

    // Run the full pipeline
    return this.runDailyPipeline(profile.id);
  }

  /**
   * Get all agents for direct access.
   */
  getAgents() {
    return {
      personality: this.personalityEngine,
      content: this.contentAgent,
      visual: this.visualAgent,
      trend: this.trendAgent,
      growth: this.growthAgent,
      monetization: this.monetizationAgent,
      automation: this.automationFlow,
    };
  }

  // ---- Database Operations ----

  private saveDailyPlan(plan: DailyContentPlan): void {
    const db = getDatabase();
    db.prepare(`
      INSERT INTO daily_plans (id, profile_id, date, plan_data)
      VALUES (?, ?, ?, ?)
    `).run(plan.id, plan.profileId, plan.date, JSON.stringify(plan));
  }

  getDailyPlan(date: string, profileId: string): DailyContentPlan | null {
    const db = getDatabase();
    const row = db.prepare(
      'SELECT * FROM daily_plans WHERE date = ? AND profile_id = ?'
    ).get(date, profileId) as Record<string, string> | undefined;

    if (!row) return null;
    return JSON.parse(row.plan_data);
  }

  getRecentPlans(profileId: string, limit = 7): DailyContentPlan[] {
    const db = getDatabase();
    const rows = db.prepare(
      'SELECT plan_data FROM daily_plans WHERE profile_id = ? ORDER BY date DESC LIMIT ?'
    ).all(profileId, limit) as Record<string, string>[];

    return rows.map((row) => JSON.parse(row.plan_data));
  }
}
