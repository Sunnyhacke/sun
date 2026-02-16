import { v4 as uuidv4 } from 'uuid';
import { generateJSON, type ChatMessage } from '../../core/openai-client';
import { getDatabase } from '../../core/database';
import { createAgentLogger } from '../../core/logger';
import type {
  InfluencerProfile,
  TrendReport,
  TrendingTopic,
  ViralFormat,
  CompetitorInsight,
  RemixStrategy,
} from '../../core/types';

const log = createAgentLogger('TrendAgent');

/**
 * Trend Research Agent
 * Finds trending topics, viral formats, competitor insights, and remix strategies.
 */
export class TrendAgent {
  /**
   * Generate a comprehensive trend report for the influencer's niche.
   */
  async generateTrendReport(profile: InfluencerProfile): Promise<TrendReport> {
    log.info('Generating trend report', { profileId: profile.id, niche: profile.niche });

    const messages: ChatMessage[] = [
      {
        role: 'system',
        content: `You are a social media trend analyst and viral content strategist.
You have deep knowledge of what's trending on Instagram, TikTok, and YouTube Shorts.
Analyze trends and provide actionable insights. Return valid JSON only.`,
      },
      {
        role: 'user',
        content: `Generate a trend report for this influencer:

Niche: ${profile.niche}
Sub-niches: ${profile.subNiches.join(', ')}
Platforms: ${profile.targetAudience.platforms.join(', ')}
Target Audience: ${profile.targetAudience.ageRange}, interests: ${profile.targetAudience.interests.join(', ')}
Content Pillars: ${profile.brandVoice.contentPillars.join(', ')}

Return JSON:
{
  "trendingTopics": [
    {
      "topic": "Trending topic name",
      "platform": "instagram|youtube_shorts|tiktok",
      "relevanceScore": 8.5,
      "suggestedAngle": "How to approach this trend",
      "exampleContent": "Example content idea using this trend"
    }
  ],
  "viralFormats": [
    {
      "name": "Format name",
      "description": "How the format works",
      "platform": "instagram|youtube_shorts|tiktok",
      "adaptationSuggestion": "How to adapt for this niche",
      "exampleHook": "Example hook using this format"
    }
  ],
  "competitorInsights": [
    {
      "competitorName": "Competitor handle/name",
      "platform": "instagram|youtube_shorts|tiktok",
      "topPerformingContent": "What content performs best",
      "strategy": "Their content strategy",
      "weakness": "Where they fall short",
      "opportunity": "Opportunity to differentiate"
    }
  ],
  "remixStrategies": [
    {
      "originalFormat": "Original trending format",
      "remixedVersion": "How to remix it for this niche",
      "platform": "instagram|youtube_shorts|tiktok",
      "expectedImpact": "Expected engagement impact",
      "executionSteps": ["step 1", "step 2", "step 3"]
    }
  ]
}

Include 3-5 items per category. Focus on current, actionable trends.`,
      },
    ];

    const reportData = await generateJSON<{
      trendingTopics: TrendingTopic[];
      viralFormats: ViralFormat[];
      competitorInsights: CompetitorInsight[];
      remixStrategies: RemixStrategy[];
    }>(messages, { temperature: 0.85, maxTokens: 4000 });

    const report: TrendReport = {
      id: uuidv4(),
      profileId: profile.id,
      date: new Date().toISOString().split('T')[0],
      ...reportData,
    };

    this.saveTrendReport(report);
    log.info('Trend report generated', { id: report.id });

    return report;
  }

  /**
   * Find trending topics specifically for a platform.
   */
  async findTrendingTopics(
    profile: InfluencerProfile,
    platform: string,
    count = 5
  ): Promise<TrendingTopic[]> {
    log.info('Finding trending topics', { platform, count });

    const messages: ChatMessage[] = [
      {
        role: 'system',
        content: 'You are a social media trend analyst. Return valid JSON only.',
      },
      {
        role: 'user',
        content: `Find ${count} trending topics on ${platform} for the ${profile.niche} niche.

Target audience interests: ${profile.targetAudience.interests.join(', ')}

Return JSON:
{
  "topics": [
    {
      "topic": "Topic name",
      "platform": "${platform}",
      "relevanceScore": 8.5,
      "suggestedAngle": "How to approach",
      "exampleContent": "Content idea"
    }
  ]
}`,
      },
    ];

    const response = await generateJSON<{ topics: TrendingTopic[] }>(
      messages,
      { temperature: 0.9, maxTokens: 1500 }
    );

    return response.topics;
  }

  /**
   * Analyze a specific competitor.
   */
  async analyzeCompetitor(
    profile: InfluencerProfile,
    competitorName: string,
    platform: string
  ): Promise<CompetitorInsight> {
    log.info('Analyzing competitor', { competitorName, platform });

    const messages: ChatMessage[] = [
      {
        role: 'system',
        content: 'You are a competitive analysis expert for social media. Return valid JSON only.',
      },
      {
        role: 'user',
        content: `Analyze this competitor for a ${profile.niche} influencer:

Competitor: ${competitorName}
Platform: ${platform}
Our Niche: ${profile.niche}
Our Content Pillars: ${profile.brandVoice.contentPillars.join(', ')}

Return JSON:
{
  "competitorName": "${competitorName}",
  "platform": "${platform}",
  "topPerformingContent": "Their best content types",
  "strategy": "Their overall strategy",
  "weakness": "Where they fall short",
  "opportunity": "How we can differentiate and win"
}`,
      },
    ];

    return generateJSON<CompetitorInsight>(messages, { temperature: 0.8, maxTokens: 1000 });
  }

  /**
   * Suggest remix strategies for trending content.
   */
  async suggestRemixStrategies(
    profile: InfluencerProfile,
    trendingFormat: string,
    count = 3
  ): Promise<RemixStrategy[]> {
    log.info('Suggesting remix strategies', { trendingFormat, count });

    const messages: ChatMessage[] = [
      {
        role: 'system',
        content: 'You are a creative content remix strategist. Return valid JSON only.',
      },
      {
        role: 'user',
        content: `Suggest ${count} ways to remix this trending format:

Trending Format: ${trendingFormat}
Our Niche: ${profile.niche}
Our Tone: ${profile.tone}
Our Platforms: ${profile.targetAudience.platforms.join(', ')}

Return JSON:
{
  "strategies": [
    {
      "originalFormat": "${trendingFormat}",
      "remixedVersion": "Our unique spin",
      "platform": "best platform for this remix",
      "expectedImpact": "Expected engagement level",
      "executionSteps": ["step 1", "step 2", "step 3", "step 4"]
    }
  ]
}`,
      },
    ];

    const response = await generateJSON<{ strategies: RemixStrategy[] }>(
      messages,
      { temperature: 0.9, maxTokens: 2000 }
    );

    return response.strategies;
  }

  // ---- Database Operations ----

  private saveTrendReport(report: TrendReport): void {
    const db = getDatabase();
    db.prepare(`
      INSERT INTO trend_reports (id, profile_id, date, trending_topics, viral_formats, competitor_insights, remix_strategies)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(
      report.id, report.profileId, report.date,
      JSON.stringify(report.trendingTopics),
      JSON.stringify(report.viralFormats),
      JSON.stringify(report.competitorInsights),
      JSON.stringify(report.remixStrategies)
    );
  }

  getTrendReports(profileId: string, limit = 5): TrendReport[] {
    const db = getDatabase();
    const rows = db.prepare(
      'SELECT * FROM trend_reports WHERE profile_id = ? ORDER BY date DESC LIMIT ?'
    ).all(profileId, limit) as Record<string, string>[];

    return rows.map((row) => ({
      id: row.id,
      profileId: row.profile_id,
      date: row.date,
      trendingTopics: JSON.parse(row.trending_topics),
      viralFormats: JSON.parse(row.viral_formats),
      competitorInsights: JSON.parse(row.competitor_insights),
      remixStrategies: JSON.parse(row.remix_strategies),
    }));
  }
}
