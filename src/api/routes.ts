import { Router, type Request, type Response } from 'express';
import { Orchestrator } from '../orchestrator';
import { initializeDatabase } from '../core/database';
import { createAgentLogger } from '../core/logger';
import type { AgentResponse, GenerateRequest } from '../core/types';

const log = createAgentLogger('API');
const router = Router();

// Initialize database and orchestrator
initializeDatabase();
const orchestrator = new Orchestrator();
const agents = orchestrator.getAgents();

// ---- Helper ----

function respond<T>(res: Response, agentName: string, data: T): void {
  const response: AgentResponse<T> = {
    success: true,
    data,
    timestamp: new Date().toISOString(),
    agentName,
  };
  res.json(response);
}

function respondError(res: Response, agentName: string, error: unknown, status = 500): void {
  const message = error instanceof Error ? error.message : 'Unknown error';
  log.error('API error', { agentName, error: message });
  const response: AgentResponse<null> = {
    success: false,
    error: message,
    timestamp: new Date().toISOString(),
    agentName,
  };
  res.status(status).json(response);
}

// ============================================
// Health Check
// ============================================

router.get('/health', (_req: Request, res: Response) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString(), version: '1.0.0' });
});

// ============================================
// Personality Engine Routes
// ============================================

router.post('/profiles', async (req: Request, res: Response) => {
  try {
    const { niche, tone, platforms, additionalContext } = req.body;
    if (!niche) {
      return respondError(res, 'PersonalityEngine', new Error('niche is required'), 400);
    }
    const profile = await agents.personality.createProfile({ niche, tone, platforms, additionalContext });
    respond(res, 'PersonalityEngine', profile);
  } catch (error) {
    respondError(res, 'PersonalityEngine', error);
  }
});

router.get('/profiles', (_req: Request, res: Response) => {
  try {
    const profiles = agents.personality.listProfiles();
    respond(res, 'PersonalityEngine', profiles);
  } catch (error) {
    respondError(res, 'PersonalityEngine', error);
  }
});

router.get('/profiles/:id', (req: Request, res: Response) => {
  try {
    const profile = agents.personality.getProfile(req.params.id as string);
    if (!profile) {
      return respondError(res, 'PersonalityEngine', new Error('Profile not found'), 404);
    }
    respond(res, 'PersonalityEngine', profile);
  } catch (error) {
    respondError(res, 'PersonalityEngine', error);
  }
});

router.delete('/profiles/:id', (req: Request, res: Response) => {
  try {
    const deleted = agents.personality.deleteProfile(req.params.id as string);
    respond(res, 'PersonalityEngine', { deleted });
  } catch (error) {
    respondError(res, 'PersonalityEngine', error);
  }
});

// ============================================
// Content Agent Routes
// ============================================

router.post('/content/ideas', async (req: Request, res: Response) => {
  try {
    const { profileId, count, platform } = req.body as GenerateRequest;
    if (!profileId) {
      return respondError(res, 'ContentAgent', new Error('profileId is required'), 400);
    }
    const profile = agents.personality.getProfile(profileId);
    if (!profile) {
      return respondError(res, 'ContentAgent', new Error('Profile not found'), 404);
    }
    const ideas = await agents.content.generateContentIdeas(profile, count, platform);
    respond(res, 'ContentAgent', ideas);
  } catch (error) {
    respondError(res, 'ContentAgent', error);
  }
});

router.post('/content/caption', async (req: Request, res: Response) => {
  try {
    const { profileId, contentIdea } = req.body;
    if (!profileId || !contentIdea) {
      return respondError(res, 'ContentAgent', new Error('profileId and contentIdea are required'), 400);
    }
    const profile = agents.personality.getProfile(profileId);
    if (!profile) {
      return respondError(res, 'ContentAgent', new Error('Profile not found'), 404);
    }
    const caption = await agents.content.generateCaption(profile, contentIdea);
    respond(res, 'ContentAgent', caption);
  } catch (error) {
    respondError(res, 'ContentAgent', error);
  }
});

router.post('/content/reel-script', async (req: Request, res: Response) => {
  try {
    const { profileId, contentIdea, duration } = req.body;
    if (!profileId || !contentIdea) {
      return respondError(res, 'ContentAgent', new Error('profileId and contentIdea are required'), 400);
    }
    const profile = agents.personality.getProfile(profileId);
    if (!profile) {
      return respondError(res, 'ContentAgent', new Error('Profile not found'), 404);
    }
    const script = await agents.content.generateReelScript(profile, contentIdea, duration);
    respond(res, 'ContentAgent', script);
  } catch (error) {
    respondError(res, 'ContentAgent', error);
  }
});

router.post('/content/carousel', async (req: Request, res: Response) => {
  try {
    const { profileId, contentIdea, slideCount } = req.body;
    if (!profileId || !contentIdea) {
      return respondError(res, 'ContentAgent', new Error('profileId and contentIdea are required'), 400);
    }
    const profile = agents.personality.getProfile(profileId);
    if (!profile) {
      return respondError(res, 'ContentAgent', new Error('Profile not found'), 404);
    }
    const carousel = await agents.content.generateCarousel(profile, contentIdea, slideCount);
    respond(res, 'ContentAgent', carousel);
  } catch (error) {
    respondError(res, 'ContentAgent', error);
  }
});

router.post('/content/hashtags', async (req: Request, res: Response) => {
  try {
    const { profileId, topic, count } = req.body;
    if (!profileId || !topic) {
      return respondError(res, 'ContentAgent', new Error('profileId and topic are required'), 400);
    }
    const profile = agents.personality.getProfile(profileId);
    if (!profile) {
      return respondError(res, 'ContentAgent', new Error('Profile not found'), 404);
    }
    const hashtags = await agents.content.generateHashtags(profile, topic, count);
    respond(res, 'ContentAgent', hashtags);
  } catch (error) {
    respondError(res, 'ContentAgent', error);
  }
});

router.post('/content/viral-hooks', async (req: Request, res: Response) => {
  try {
    const { profileId, topic, count } = req.body;
    if (!profileId || !topic) {
      return respondError(res, 'ContentAgent', new Error('profileId and topic are required'), 400);
    }
    const profile = agents.personality.getProfile(profileId);
    if (!profile) {
      return respondError(res, 'ContentAgent', new Error('Profile not found'), 404);
    }
    const hooks = await agents.content.generateViralHooks(profile, topic, count);
    respond(res, 'ContentAgent', hooks);
  } catch (error) {
    respondError(res, 'ContentAgent', error);
  }
});

// ============================================
// Visual Agent Routes
// ============================================

router.post('/visual/image-prompt', async (req: Request, res: Response) => {
  try {
    const { profileId, contentIdea, context } = req.body;
    if (!profileId) {
      return respondError(res, 'VisualAgent', new Error('profileId is required'), 400);
    }
    const profile = agents.personality.getProfile(profileId);
    if (!profile) {
      return respondError(res, 'VisualAgent', new Error('Profile not found'), 404);
    }
    const prompt = await agents.visual.generateImagePrompt(profile, contentIdea, context);
    respond(res, 'VisualAgent', prompt);
  } catch (error) {
    respondError(res, 'VisualAgent', error);
  }
});

router.post('/visual/reel-background', async (req: Request, res: Response) => {
  try {
    const { profileId, scene } = req.body;
    if (!profileId || !scene) {
      return respondError(res, 'VisualAgent', new Error('profileId and scene are required'), 400);
    }
    const profile = agents.personality.getProfile(profileId);
    if (!profile) {
      return respondError(res, 'VisualAgent', new Error('Profile not found'), 404);
    }
    const prompt = await agents.visual.generateReelBackgroundPrompt(profile, scene);
    respond(res, 'VisualAgent', prompt);
  } catch (error) {
    respondError(res, 'VisualAgent', error);
  }
});

router.post('/visual/look-suggestions', async (req: Request, res: Response) => {
  try {
    const { profileId, occasion, count } = req.body;
    if (!profileId || !occasion) {
      return respondError(res, 'VisualAgent', new Error('profileId and occasion are required'), 400);
    }
    const profile = agents.personality.getProfile(profileId);
    if (!profile) {
      return respondError(res, 'VisualAgent', new Error('Profile not found'), 404);
    }
    const looks = await agents.visual.generateLookSuggestions(profile, occasion, count);
    respond(res, 'VisualAgent', looks);
  } catch (error) {
    respondError(res, 'VisualAgent', error);
  }
});

router.get('/visual/consistency-sheet/:profileId', (req: Request, res: Response) => {
  try {
    const profile = agents.personality.getProfile(req.params.profileId as string);
    if (!profile) {
      return respondError(res, 'VisualAgent', new Error('Profile not found'), 404);
    }
    const sheet = agents.visual.buildConsistencySheet(profile);
    respond(res, 'VisualAgent', { consistencySheet: sheet });
  } catch (error) {
    respondError(res, 'VisualAgent', error);
  }
});

// ============================================
// Trend Agent Routes
// ============================================

router.post('/trends/report', async (req: Request, res: Response) => {
  try {
    const { profileId } = req.body;
    if (!profileId) {
      return respondError(res, 'TrendAgent', new Error('profileId is required'), 400);
    }
    const profile = agents.personality.getProfile(profileId);
    if (!profile) {
      return respondError(res, 'TrendAgent', new Error('Profile not found'), 404);
    }
    const report = await agents.trend.generateTrendReport(profile);
    respond(res, 'TrendAgent', report);
  } catch (error) {
    respondError(res, 'TrendAgent', error);
  }
});

router.post('/trends/topics', async (req: Request, res: Response) => {
  try {
    const { profileId, platform, count } = req.body;
    if (!profileId || !platform) {
      return respondError(res, 'TrendAgent', new Error('profileId and platform are required'), 400);
    }
    const profile = agents.personality.getProfile(profileId);
    if (!profile) {
      return respondError(res, 'TrendAgent', new Error('Profile not found'), 404);
    }
    const topics = await agents.trend.findTrendingTopics(profile, platform, count);
    respond(res, 'TrendAgent', topics);
  } catch (error) {
    respondError(res, 'TrendAgent', error);
  }
});

router.post('/trends/competitor', async (req: Request, res: Response) => {
  try {
    const { profileId, competitorName, platform } = req.body;
    if (!profileId || !competitorName || !platform) {
      return respondError(res, 'TrendAgent', new Error('profileId, competitorName, and platform are required'), 400);
    }
    const profile = agents.personality.getProfile(profileId);
    if (!profile) {
      return respondError(res, 'TrendAgent', new Error('Profile not found'), 404);
    }
    const insight = await agents.trend.analyzeCompetitor(profile, competitorName, platform);
    respond(res, 'TrendAgent', insight);
  } catch (error) {
    respondError(res, 'TrendAgent', error);
  }
});

router.post('/trends/remix', async (req: Request, res: Response) => {
  try {
    const { profileId, trendingFormat, count } = req.body;
    if (!profileId || !trendingFormat) {
      return respondError(res, 'TrendAgent', new Error('profileId and trendingFormat are required'), 400);
    }
    const profile = agents.personality.getProfile(profileId);
    if (!profile) {
      return respondError(res, 'TrendAgent', new Error('Profile not found'), 404);
    }
    const strategies = await agents.trend.suggestRemixStrategies(profile, trendingFormat, count);
    respond(res, 'TrendAgent', strategies);
  } catch (error) {
    respondError(res, 'TrendAgent', error);
  }
});

// ============================================
// Growth Agent Routes
// ============================================

router.post('/growth/weekly-plan', async (req: Request, res: Response) => {
  try {
    const { profileId, weekNumber, currentFollowers } = req.body;
    if (!profileId) {
      return respondError(res, 'GrowthAgent', new Error('profileId is required'), 400);
    }
    const profile = agents.personality.getProfile(profileId);
    if (!profile) {
      return respondError(res, 'GrowthAgent', new Error('Profile not found'), 404);
    }
    const plan = await agents.growth.generateWeeklyGrowthPlan(profile, weekNumber, currentFollowers);
    respond(res, 'GrowthAgent', plan);
  } catch (error) {
    respondError(res, 'GrowthAgent', error);
  }
});

router.post('/growth/comment-replies', async (req: Request, res: Response) => {
  try {
    const { profileId } = req.body;
    if (!profileId) {
      return respondError(res, 'GrowthAgent', new Error('profileId is required'), 400);
    }
    const profile = agents.personality.getProfile(profileId);
    if (!profile) {
      return respondError(res, 'GrowthAgent', new Error('Profile not found'), 404);
    }
    const replies = await agents.growth.generateCommentReplies(profile);
    respond(res, 'GrowthAgent', replies);
  } catch (error) {
    respondError(res, 'GrowthAgent', error);
  }
});

router.post('/growth/dm-scripts', async (req: Request, res: Response) => {
  try {
    const { profileId } = req.body;
    if (!profileId) {
      return respondError(res, 'GrowthAgent', new Error('profileId is required'), 400);
    }
    const profile = agents.personality.getProfile(profileId);
    if (!profile) {
      return respondError(res, 'GrowthAgent', new Error('Profile not found'), 404);
    }
    const scripts = await agents.growth.generateDMScripts(profile);
    respond(res, 'GrowthAgent', scripts);
  } catch (error) {
    respondError(res, 'GrowthAgent', error);
  }
});

router.post('/growth/cta-strategy', async (req: Request, res: Response) => {
  try {
    const { profileId } = req.body;
    if (!profileId) {
      return respondError(res, 'GrowthAgent', new Error('profileId is required'), 400);
    }
    const profile = agents.personality.getProfile(profileId);
    if (!profile) {
      return respondError(res, 'GrowthAgent', new Error('Profile not found'), 404);
    }
    const strategy = await agents.growth.generateCTAStrategy(profile);
    respond(res, 'GrowthAgent', strategy);
  } catch (error) {
    respondError(res, 'GrowthAgent', error);
  }
});

router.post('/growth/viral-roadmap', async (req: Request, res: Response) => {
  try {
    const { profileId, weeks } = req.body;
    if (!profileId) {
      return respondError(res, 'GrowthAgent', new Error('profileId is required'), 400);
    }
    const profile = agents.personality.getProfile(profileId);
    if (!profile) {
      return respondError(res, 'GrowthAgent', new Error('Profile not found'), 404);
    }
    const roadmap = await agents.growth.generateViralRoadmap(profile, weeks);
    respond(res, 'GrowthAgent', roadmap);
  } catch (error) {
    respondError(res, 'GrowthAgent', error);
  }
});

// ============================================
// Monetization Agent Routes
// ============================================

router.post('/monetization/full-strategy', async (req: Request, res: Response) => {
  try {
    const { profileId, followerCount } = req.body;
    if (!profileId) {
      return respondError(res, 'MonetizationAgent', new Error('profileId is required'), 400);
    }
    const profile = agents.personality.getProfile(profileId);
    if (!profile) {
      return respondError(res, 'MonetizationAgent', new Error('Profile not found'), 404);
    }
    const strategy = await agents.monetization.generateFullStrategy(profile, followerCount);
    respond(res, 'MonetizationAgent', strategy);
  } catch (error) {
    respondError(res, 'MonetizationAgent', error);
  }
});

router.post('/monetization/brand-pitch', async (req: Request, res: Response) => {
  try {
    const { profileId, followerCount } = req.body;
    if (!profileId) {
      return respondError(res, 'MonetizationAgent', new Error('profileId is required'), 400);
    }
    const profile = agents.personality.getProfile(profileId);
    if (!profile) {
      return respondError(res, 'MonetizationAgent', new Error('Profile not found'), 404);
    }
    const pitch = await agents.monetization.generateBrandPitch(profile, followerCount);
    respond(res, 'MonetizationAgent', pitch);
  } catch (error) {
    respondError(res, 'MonetizationAgent', error);
  }
});

// ============================================
// Automation Routes
// ============================================

router.get('/automation/workflows', (_req: Request, res: Response) => {
  try {
    const workflows = agents.automation.getWorkflowTemplates();
    respond(res, 'AutomationFlow', workflows);
  } catch (error) {
    respondError(res, 'AutomationFlow', error);
  }
});

router.get('/automation/diagram', (_req: Request, res: Response) => {
  try {
    const diagram = agents.automation.getWorkflowDiagram();
    respond(res, 'AutomationFlow', { diagram });
  } catch (error) {
    respondError(res, 'AutomationFlow', error);
  }
});

// ============================================
// Orchestrator Routes (Full Pipeline)
// ============================================

router.post('/pipeline/daily', async (req: Request, res: Response) => {
  try {
    const { profileId } = req.body;
    if (!profileId) {
      return respondError(res, 'Orchestrator', new Error('profileId is required'), 400);
    }
    const plan = await orchestrator.runDailyPipeline(profileId);
    respond(res, 'Orchestrator', plan);
  } catch (error) {
    respondError(res, 'Orchestrator', error);
  }
});

router.post('/pipeline/example', async (_req: Request, res: Response) => {
  try {
    const plan = await orchestrator.generateExampleOutput();
    respond(res, 'Orchestrator', plan);
  } catch (error) {
    respondError(res, 'Orchestrator', error);
  }
});

router.get('/pipeline/plans/:profileId', (req: Request, res: Response) => {
  try {
    const plans = orchestrator.getRecentPlans(req.params.profileId as string);
    respond(res, 'Orchestrator', plans);
  } catch (error) {
    respondError(res, 'Orchestrator', error);
  }
});

export { router };
