import { v4 as uuidv4 } from 'uuid';
import { generateJSON, type ChatMessage } from '../../core/openai-client';
import { getDatabase } from '../../core/database';
import { createAgentLogger } from '../../core/logger';
import type {
  InfluencerProfile,
  ContentIdea,
  InstagramCaption,
  ReelScript,
  CarouselPost,
  Platform,
  ContentFormat,
} from '../../core/types';

const log = createAgentLogger('ContentAgent');

/**
 * Content Generation Agent
 * Generates daily content ideas, captions, reel scripts, carousels, and hashtags.
 */
export class ContentAgent {
  /**
   * Generate daily content ideas for all platforms.
   */
  async generateContentIdeas(
    profile: InfluencerProfile,
    count = 3,
    platform?: Platform
  ): Promise<ContentIdea[]> {
    log.info('Generating content ideas', { profileId: profile.id, count, platform });

    const messages: ChatMessage[] = [
      {
        role: 'system',
        content: `You are a viral content strategist for social media influencers.
You specialize in creating content that gets high engagement, saves, and shares.
Always return valid JSON.`,
      },
      {
        role: 'user',
        content: `Generate ${count} content ideas for this influencer:

Name: ${profile.name}
Niche: ${profile.niche}
Sub-niches: ${profile.subNiches.join(', ')}
Tone: ${profile.tone}
Content Pillars: ${profile.brandVoice.contentPillars.join(', ')}
Target Audience: ${profile.targetAudience.ageRange}, interests: ${profile.targetAudience.interests.join(', ')}
Platform Focus: ${platform || 'all platforms'}

Return JSON with this structure:
{
  "ideas": [
    {
      "title": "Compelling content title",
      "format": "reel|carousel|single_image|story|short|text_post",
      "platform": "instagram|youtube_shorts|tiktok",
      "hook": "Attention-grabbing first line/hook",
      "outline": "Brief content outline (2-3 sentences)",
      "estimatedEngagement": "low|medium|high|viral"
    }
  ]
}

Make ideas trendy, shareable, and aligned with the brand voice. Include a mix of formats.`,
      },
    ];

    const response = await generateJSON<{ ideas: Omit<ContentIdea, 'id' | 'profileId' | 'createdAt'>[] }>(
      messages,
      { temperature: 0.9, maxTokens: 2000 }
    );

    const ideas: ContentIdea[] = response.ideas.map((idea) => ({
      id: uuidv4(),
      profileId: profile.id,
      ...idea,
      createdAt: new Date().toISOString(),
    }));

    this.saveContentIdeas(ideas);
    log.info('Content ideas generated', { count: ideas.length });

    return ideas;
  }

  /**
   * Generate an Instagram caption with hook, body, CTA, and hashtags.
   */
  async generateCaption(
    profile: InfluencerProfile,
    contentIdea: ContentIdea
  ): Promise<InstagramCaption> {
    log.info('Generating caption', { contentIdeaId: contentIdea.id });

    const messages: ChatMessage[] = [
      {
        role: 'system',
        content: `You are an expert Instagram copywriter who writes viral captions.
Your captions have strong hooks, valuable content, and clear CTAs.
Always return valid JSON.`,
      },
      {
        role: 'user',
        content: `Write an Instagram caption for this content:

Influencer: ${profile.name}
Tone: ${profile.tone}
Brand Voice Phrases: ${profile.brandVoice.phrases.join(', ')}
Emoji Style: ${profile.brandVoice.emojiStyle}

Content Idea: ${contentIdea.title}
Hook: ${contentIdea.hook}
Outline: ${contentIdea.outline}

Return JSON:
{
  "hook": "First line that stops the scroll (max 125 chars)",
  "body": "Main caption body with value, storytelling, or tips (use line breaks)",
  "callToAction": "Clear CTA that drives engagement",
  "hashtags": ["hashtag1", "hashtag2", ... ] (10-15 relevant hashtags, mix of popular and niche)
}`,
      },
    ];

    const captionData = await generateJSON<Omit<InstagramCaption, 'id' | 'contentIdeaId' | 'fullCaption'>>(
      messages,
      { temperature: 0.8, maxTokens: 1500 }
    );

    const caption: InstagramCaption = {
      id: uuidv4(),
      contentIdeaId: contentIdea.id,
      ...captionData,
      fullCaption: `${captionData.hook}\n\n${captionData.body}\n\n${captionData.callToAction}\n\n.\n.\n.\n${captionData.hashtags.map((h) => (h.startsWith('#') ? h : `#${h}`)).join(' ')}`,
    };

    this.saveCaption(caption);
    return caption;
  }

  /**
   * Generate a reel/short script with scenes, timing, and transitions.
   */
  async generateReelScript(
    profile: InfluencerProfile,
    contentIdea: ContentIdea,
    duration = 30
  ): Promise<ReelScript> {
    log.info('Generating reel script', { contentIdeaId: contentIdea.id, duration });

    const messages: ChatMessage[] = [
      {
        role: 'system',
        content: `You are a viral short-form video scriptwriter.
You create engaging reel/TikTok/Shorts scripts that hook viewers in the first 2 seconds.
Always return valid JSON.`,
      },
      {
        role: 'user',
        content: `Write a ${duration}-second reel script:

Influencer: ${profile.name}
Tone: ${profile.tone}
Content: ${contentIdea.title}
Hook: ${contentIdea.hook}
Platform: ${contentIdea.platform}

Return JSON:
{
  "hook": "Opening hook (first 2-3 seconds)",
  "scenes": [
    {
      "sceneNumber": 1,
      "duration": 5,
      "visualDescription": "What the viewer sees",
      "dialogue": "What is said/narrated",
      "textOverlay": "On-screen text",
      "transition": "Transition to next scene"
    }
  ],
  "duration": ${duration},
  "musicSuggestion": "Music/audio recommendation",
  "callToAction": "End CTA"
}

Total scene durations should equal ~${duration} seconds. Include 3-5 scenes.`,
      },
    ];

    const scriptData = await generateJSON<Omit<ReelScript, 'id' | 'contentIdeaId' | 'platform'>>(
      messages,
      { temperature: 0.85, maxTokens: 2000 }
    );

    const script: ReelScript = {
      id: uuidv4(),
      contentIdeaId: contentIdea.id,
      platform: contentIdea.platform,
      ...scriptData,
    };

    this.saveReelScript(script);
    return script;
  }

  /**
   * Generate a carousel post structure.
   */
  async generateCarousel(
    profile: InfluencerProfile,
    contentIdea: ContentIdea,
    slideCount = 7
  ): Promise<CarouselPost> {
    log.info('Generating carousel', { contentIdeaId: contentIdea.id, slideCount });

    const messages: ChatMessage[] = [
      {
        role: 'system',
        content: `You are an expert at creating viral Instagram carousel posts.
Your carousels are educational, visually structured, and highly saveable.
Always return valid JSON.`,
      },
      {
        role: 'user',
        content: `Create a ${slideCount}-slide carousel post:

Influencer: ${profile.name}
Tone: ${profile.tone}
Topic: ${contentIdea.title}
Hook: ${contentIdea.hook}
Visual Style: ${profile.visualIdentity.aestheticStyle}
Colors: ${profile.visualIdentity.colorPalette.join(', ')}

Return JSON:
{
  "title": "Carousel title",
  "slides": [
    {
      "slideNumber": 1,
      "headline": "Slide headline (hook slide)",
      "body": "Slide body text",
      "visualPrompt": "Description for the slide visual/design",
      "designNotes": "Layout and design suggestions"
    }
  ],
  "captionHook": "Caption hook for the post",
  "captionBody": "Caption body text",
  "captionCTA": "Call to action",
  "hashtags": ["hashtag1", "hashtag2"]
}

Slide 1 = Hook/Title, Last slide = CTA. Middle slides = Value content.`,
      },
    ];

    const carouselData = await generateJSON<{
      title: string;
      slides: CarouselPost['slides'];
      captionHook: string;
      captionBody: string;
      captionCTA: string;
      hashtags: string[];
    }>(messages, { temperature: 0.85, maxTokens: 3000 });

    const carousel: CarouselPost = {
      id: uuidv4(),
      contentIdeaId: contentIdea.id,
      title: carouselData.title,
      slides: carouselData.slides,
      caption: {
        id: uuidv4(),
        contentIdeaId: contentIdea.id,
        hook: carouselData.captionHook,
        body: carouselData.captionBody,
        callToAction: carouselData.captionCTA,
        hashtags: carouselData.hashtags,
        fullCaption: `${carouselData.captionHook}\n\n${carouselData.captionBody}\n\n${carouselData.captionCTA}\n\n.\n.\n.\n${carouselData.hashtags.map((h) => (h.startsWith('#') ? h : `#${h}`)).join(' ')}`,
      },
    };

    return carousel;
  }

  /**
   * Generate trending hashtags for a topic.
   */
  async generateHashtags(
    profile: InfluencerProfile,
    topic: string,
    count = 20
  ): Promise<string[]> {
    log.info('Generating hashtags', { topic, count });

    const messages: ChatMessage[] = [
      {
        role: 'system',
        content: 'You are a hashtag strategy expert. Return valid JSON only.',
      },
      {
        role: 'user',
        content: `Generate ${count} hashtags for this topic:

Niche: ${profile.niche}
Topic: ${topic}
Target Audience: ${profile.targetAudience.interests.join(', ')}

Return JSON: { "hashtags": ["#hashtag1", "#hashtag2", ...] }

Include a mix of:
- 5 high-volume hashtags (1M+ posts)
- 10 medium-volume hashtags (100K-1M posts)
- 5 niche-specific hashtags (<100K posts)`,
      },
    ];

    const response = await generateJSON<{ hashtags: string[] }>(messages, { temperature: 0.7 });
    return response.hashtags;
  }

  /**
   * Generate viral hooks for content.
   */
  async generateViralHooks(
    profile: InfluencerProfile,
    topic: string,
    count = 5
  ): Promise<string[]> {
    log.info('Generating viral hooks', { topic, count });

    const messages: ChatMessage[] = [
      {
        role: 'system',
        content: 'You are a viral content hook specialist. Return valid JSON only.',
      },
      {
        role: 'user',
        content: `Generate ${count} viral hooks for:

Niche: ${profile.niche}
Topic: ${topic}
Tone: ${profile.tone}

Return JSON: { "hooks": ["hook 1", "hook 2", ...] }

Each hook should:
- Stop the scroll in under 2 seconds
- Create curiosity or urgency
- Be under 100 characters
- Work for reels, TikToks, and carousels`,
      },
    ];

    const response = await generateJSON<{ hooks: string[] }>(messages, { temperature: 0.95 });
    return response.hooks;
  }

  // ---- Database Operations ----

  private saveContentIdeas(ideas: ContentIdea[]): void {
    const db = getDatabase();
    const stmt = db.prepare(`
      INSERT INTO content_ideas (id, profile_id, title, format, platform, hook, outline, estimated_engagement, trend_reference, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const insertMany = db.transaction((items: ContentIdea[]) => {
      for (const idea of items) {
        stmt.run(
          idea.id, idea.profileId, idea.title, idea.format,
          idea.platform, idea.hook, idea.outline,
          idea.estimatedEngagement, idea.trendReference || null, idea.createdAt
        );
      }
    });

    insertMany(ideas);
  }

  private saveCaption(caption: InstagramCaption): void {
    const db = getDatabase();
    db.prepare(`
      INSERT INTO captions (id, content_idea_id, hook, body, call_to_action, hashtags, full_caption)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(
      caption.id, caption.contentIdeaId, caption.hook, caption.body,
      caption.callToAction, JSON.stringify(caption.hashtags), caption.fullCaption
    );
  }

  private saveReelScript(script: ReelScript): void {
    const db = getDatabase();
    db.prepare(`
      INSERT INTO reel_scripts (id, content_idea_id, hook, scenes, duration, music_suggestion, call_to_action, platform)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      script.id, script.contentIdeaId, script.hook,
      JSON.stringify(script.scenes), script.duration,
      script.musicSuggestion, script.callToAction, script.platform
    );
  }

  getContentIdeas(profileId: string, limit = 10): ContentIdea[] {
    const db = getDatabase();
    return db.prepare(
      'SELECT * FROM content_ideas WHERE profile_id = ? ORDER BY created_at DESC LIMIT ?'
    ).all(profileId, limit) as ContentIdea[];
  }
}
