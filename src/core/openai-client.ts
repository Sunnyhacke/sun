import OpenAI from 'openai';
import { config } from './config';
import { createAgentLogger } from './logger';

const log = createAgentLogger('OpenAI-Client');

let client: OpenAI | null = null;

export function getOpenAIClient(): OpenAI {
  if (client) return client;

  if (!config.openai.apiKey) {
    log.warn('OpenAI API key not configured — using mock mode');
    client = new OpenAI({ apiKey: 'mock-key' });
  } else {
    client = new OpenAI({ apiKey: config.openai.apiKey });
  }

  return client;
}

export interface ChatMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

/**
 * Send a prompt to OpenAI and get a structured response.
 * Falls back to mock data when API key is not configured.
 */
export async function generateCompletion(
  messages: ChatMessage[],
  options: {
    temperature?: number;
    maxTokens?: number;
    responseFormat?: 'text' | 'json';
  } = {}
): Promise<string> {
  const { temperature = 0.8, maxTokens = 2000, responseFormat = 'text' } = options;

  if (!config.openai.apiKey) {
    log.info('Mock mode: returning placeholder response');
    return getMockResponse(messages);
  }

  try {
    const openai = getOpenAIClient();

    const response = await openai.chat.completions.create({
      model: config.openai.model,
      messages,
      temperature,
      max_tokens: maxTokens,
      ...(responseFormat === 'json' ? { response_format: { type: 'json_object' } } : {}),
    });

    const content = response.choices[0]?.message?.content;
    if (!content) {
      throw new Error('Empty response from OpenAI');
    }

    log.info('Completion generated', {
      model: config.openai.model,
      tokens: response.usage?.total_tokens,
    });

    return content;
  } catch (error) {
    log.error('OpenAI API error', { error });
    throw error;
  }
}

/**
 * Generate a JSON response from OpenAI.
 */
export async function generateJSON<T>(
  messages: ChatMessage[],
  options: { temperature?: number; maxTokens?: number } = {}
): Promise<T> {
  const response = await generateCompletion(messages, {
    ...options,
    responseFormat: 'json',
  });

  try {
    return JSON.parse(response) as T;
  } catch {
    throw new Error(`Failed to parse JSON response: ${response.substring(0, 200)}`);
  }
}

/**
 * Mock response generator for development without API key.
 */
function getMockResponse(messages: ChatMessage[]): string {
  const lastMessage = messages[messages.length - 1]?.content || '';

  if (lastMessage.includes('profile') || lastMessage.includes('personality')) {
    return JSON.stringify({
      name: 'Luna Vega',
      niche: 'Tech & AI Lifestyle',
      subNiches: ['AI Tools', 'Productivity', 'Future Tech', 'Digital Wellness'],
      tone: 'witty',
      personalityTraits: [
        'Curious and forward-thinking',
        'Approachable tech enthusiast',
        'Witty with a warm sense of humor',
        'Empowering and educational',
        'Aesthetically driven',
      ],
      brandVoice: {
        vocabulary: ['game-changer', 'level up', 'future-proof', 'unlock', 'hack'],
        phrases: [
          'The future is already here',
          'Work smarter, not harder',
          'Tech that actually matters',
        ],
        emojiStyle: 'Minimal but strategic — ✨🚀💡🤖',
        doList: [
          'Simplify complex tech concepts',
          'Share actionable tips',
          'Be authentic and relatable',
          'Celebrate small wins',
        ],
        dontList: [
          'Use excessive jargon',
          'Be condescending',
          'Overpromise results',
          'Ignore audience questions',
        ],
        contentPillars: [
          'AI Tool Reviews',
          'Productivity Hacks',
          'Tech Lifestyle',
          'Future Trends',
          'Behind the Scenes',
        ],
      },
      bio: '✨ Making AI simple & stylish | Tech tips that actually work | Your guide to the future 🚀 | Free AI toolkit ↓',
      positioningStatement:
        'Luna Vega is the go-to AI lifestyle influencer who makes cutting-edge technology accessible, aesthetic, and actionable for young professionals who want to stay ahead of the curve.',
      targetAudience: {
        ageRange: '22-35',
        gender: 'All genders',
        interests: ['Technology', 'Productivity', 'Self-improvement', 'Design', 'Startups'],
        painPoints: [
          'Overwhelmed by new AI tools',
          'Want to be productive but don\'t know where to start',
          'Fear of being left behind in the AI revolution',
        ],
        platforms: ['instagram', 'youtube_shorts', 'tiktok'],
      },
      visualIdentity: {
        aestheticStyle: 'Clean minimalist with neon accents',
        colorPalette: ['#0A0A0A', '#FFFFFF', '#7C3AED', '#06B6D4', '#F59E0B'],
        photographyStyle: 'Studio-quality with futuristic elements',
        outfitStyle: 'Smart casual with tech-forward accessories',
        hairStyle: 'Sleek dark hair with subtle highlights',
        bodyType: 'Athletic and poised',
        ethnicity: 'Ambiguously multicultural',
        age: 'Late 20s',
      },
    });
  }

  if (lastMessage.includes('content idea') || lastMessage.includes('daily content')) {
    return JSON.stringify({
      ideas: [
        {
          title: '5 AI Tools That Replaced My Entire Workflow',
          format: 'reel',
          platform: 'instagram',
          hook: 'I fired my entire app collection... here\'s what replaced them',
          outline:
            'Quick-cut montage showing each tool with before/after productivity stats',
          estimatedEngagement: 'high',
        },
        {
          title: 'The Morning Routine AI Built For Me',
          format: 'carousel',
          platform: 'instagram',
          hook: 'I let AI design my perfect morning routine for 30 days',
          outline:
            '7-slide carousel: The prompt I used → The routine → Each step explained → Results → Your turn',
          estimatedEngagement: 'high',
        },
        {
          title: 'POV: You\'re Living in 2030',
          format: 'reel',
          platform: 'tiktok',
          hook: 'POV: Your entire life runs on AI and it\'s actually amazing',
          outline:
            'Day-in-the-life format showing futuristic AI-assisted living with current tools',
          estimatedEngagement: 'viral',
        },
      ],
    });
  }

  if (lastMessage.includes('caption')) {
    return JSON.stringify({
      hook: 'I replaced 12 apps with just 3 AI tools. My productivity went up 300%.',
      body: 'Here\'s the thing nobody tells you about AI tools — most of them are solving problems you don\'t have.\n\nAfter testing 50+ AI apps over 6 months, I narrowed it down to the only 3 that actually moved the needle:\n\n1️⃣ For writing & research: One tool that thinks like your smartest friend\n2️⃣ For design & visuals: Create studio-quality content in minutes\n3️⃣ For automation: Connect everything so your workflow runs itself\n\nThe result? I saved 15+ hours per week and actually enjoy my work again.',
      callToAction:
        'Save this for later 🔖 and drop a 🚀 if you want me to do a deep dive on each tool!',
      hashtags: [
        '#AITools',
        '#ProductivityHacks',
        '#TechTips',
        '#WorkSmarter',
        '#AILifestyle',
        '#FutureOfWork',
        '#DigitalNomad',
        '#TechInfluencer',
        '#AIRevolution',
        '#ContentCreator',
      ],
    });
  }

  if (lastMessage.includes('reel script') || lastMessage.includes('reel')) {
    return JSON.stringify({
      hook: 'Stop scrolling — this AI trick will save you 3 hours today',
      scenes: [
        {
          sceneNumber: 1,
          duration: 5,
          visualDescription: 'Close-up face shot, surprised expression, phone in hand',
          dialogue: 'I just discovered something that changed my entire workflow...',
          textOverlay: '🤯 This AI trick saves 3 hours/day',
          transition: 'Quick zoom in',
        },
        {
          sceneNumber: 2,
          duration: 10,
          visualDescription: 'Screen recording of the AI tool in action',
          dialogue: 'Watch this — I give it one prompt and it does everything',
          textOverlay: 'Step 1: Open the tool',
          transition: 'Swipe left',
        },
        {
          sceneNumber: 3,
          duration: 10,
          visualDescription: 'Split screen: manual work vs AI-assisted',
          dialogue: 'What used to take me 3 hours now takes 15 minutes',
          textOverlay: 'Before vs After',
          transition: 'Morph cut',
        },
        {
          sceneNumber: 4,
          duration: 5,
          visualDescription: 'Face to camera, confident smile',
          dialogue: 'Follow for more AI hacks that actually work',
          textOverlay: 'Follow for more ✨',
          transition: 'Fade out',
        },
      ],
      duration: 30,
      musicSuggestion: 'Upbeat electronic — "Aesthetic" by Tollan Kim or similar trending audio',
      callToAction: 'Follow + Save for your next productivity session',
    });
  }

  if (lastMessage.includes('image prompt') || lastMessage.includes('visual')) {
    return JSON.stringify({
      prompts: [
        {
          promptText:
            'Professional photo of a stylish young woman in her late 20s, sitting at a minimalist white desk with a MacBook and holographic AI interface floating above the screen, wearing a black turtleneck with subtle neon purple lighting, clean studio background, shot on Sony A7III, 85mm lens, shallow depth of field, futuristic yet approachable aesthetic',
          negativePrompt:
            'blurry, low quality, distorted face, extra fingers, cartoon, anime, oversaturated',
          style: 'Editorial tech photography',
          aspectRatio: '4:5',
          mood: 'Confident and futuristic',
          setting: 'Minimalist studio with tech elements',
        },
      ],
    });
  }

  if (lastMessage.includes('trend')) {
    return JSON.stringify({
      trendingTopics: [
        {
          topic: 'AI Agents replacing SaaS',
          platform: 'instagram',
          relevanceScore: 9.2,
          suggestedAngle: 'Show 3 AI agents that replace expensive subscriptions',
          exampleContent: 'Carousel: "3 Free AI Agents > $500/mo in SaaS"',
        },
        {
          topic: 'Day in my life with AI',
          platform: 'tiktok',
          relevanceScore: 8.8,
          suggestedAngle: 'Film a genuine day showing AI integration at every step',
          exampleContent: 'Vlog-style reel from morning routine to work to evening',
        },
      ],
      viralFormats: [
        {
          name: 'The "I Tried" Format',
          description: 'Testing a viral AI tool/trend for 7 days and sharing results',
          platform: 'instagram',
          adaptationSuggestion: 'Try the latest AI tool for a week, document daily progress',
          exampleHook: 'I tried letting AI run my life for 7 days... here\'s what happened',
        },
      ],
      competitorInsights: [
        {
          competitorName: '@ai_explained',
          platform: 'instagram',
          topPerformingContent: 'Simple AI tool tutorials with screen recordings',
          strategy: 'Educational content with clean visuals',
          weakness: 'Lacks personality and lifestyle integration',
          opportunity: 'Combine education with lifestyle content for broader appeal',
        },
      ],
      remixStrategies: [
        {
          originalFormat: 'Standard AI tool review',
          remixedVersion: 'AI tool review as a "get ready with me" format',
          platform: 'tiktok',
          expectedImpact: 'Higher engagement due to lifestyle crossover appeal',
          executionSteps: [
            'Film morning routine',
            'Integrate AI tool naturally',
            'Show results casually',
            'End with hook for next video',
          ],
        },
      ],
    });
  }

  if (lastMessage.includes('growth') || lastMessage.includes('engagement')) {
    return JSON.stringify({
      weeklyPlan: {
        goals: [
          { metric: 'Followers', currentValue: 1000, targetValue: 1500, strategy: 'Viral reel series + collaboration' },
          { metric: 'Engagement Rate', currentValue: 3.2, targetValue: 5.0, strategy: 'Interactive content + polls' },
          { metric: 'Saves per Post', currentValue: 50, targetValue: 150, strategy: 'High-value educational carousels' },
        ],
        dailyActions: [
          { day: 'Monday', actions: ['Post carousel', 'Engage 30 min'], postingTimes: ['9:00 AM', '6:00 PM'], engagementTasks: ['Reply to all comments', 'Engage with 20 accounts in niche'] },
          { day: 'Tuesday', actions: ['Post reel', 'Story polls'], postingTimes: ['12:00 PM'], engagementTasks: ['DM 5 new followers', 'Comment on 10 competitor posts'] },
          { day: 'Wednesday', actions: ['Story series', 'Go live'], postingTimes: ['7:00 PM'], engagementTasks: ['Host Q&A in stories', 'Share user-generated content'] },
          { day: 'Thursday', actions: ['Post reel', 'Collaboration'], postingTimes: ['11:00 AM', '5:00 PM'], engagementTasks: ['Reach out to 3 creators', 'Engage with trending posts'] },
          { day: 'Friday', actions: ['Carousel + reel'], postingTimes: ['10:00 AM', '7:00 PM'], engagementTasks: ['Reply to DMs', 'Run engagement pod session'] },
          { day: 'Saturday', actions: ['Behind-the-scenes'], postingTimes: ['11:00 AM'], engagementTasks: ['Casual engagement', 'Plan next week'] },
          { day: 'Sunday', actions: ['Inspirational post'], postingTimes: ['10:00 AM'], engagementTasks: ['Batch content creation', 'Analytics review'] },
        ],
        ctaStrategy: {
          primaryCTA: 'Follow for daily AI tips that actually work ✨',
          secondaryCTAs: ['Save this for later 🔖', 'Share with a friend who needs this', 'Drop a 🚀 if you agree'],
          bioLinkStrategy: 'Link-in-bio to free AI toolkit landing page with email capture',
          storyCtAs: ['Swipe up for the full guide', 'Poll: Which tool should I review next?', 'DM me "AI" for the free resource'],
        },
      },
      commentReplies: [
        { commentType: 'positive', replyTemplate: 'Thank you so much! 🙌 Glad this was helpful — which tip was your favorite?', tone: 'warm' },
        { commentType: 'question', replyTemplate: 'Great question! [Answer]. I\'m actually making a full video on this — follow so you don\'t miss it! 🚀', tone: 'helpful' },
        { commentType: 'negative', replyTemplate: 'I appreciate the feedback! Everyone\'s workflow is different — what tools work best for you?', tone: 'graceful' },
      ],
      dmScripts: [
        { purpose: 'welcome', messageSequence: ['Hey! Thanks for following 🙌 I\'m curious — what\'s the #1 thing you want to learn about AI?', 'I\'ve got a free AI toolkit that might help — want me to send the link?'], triggerCondition: 'New follower' },
        { purpose: 'lead_gen', messageSequence: ['Hey! I noticed you saved my post about AI tools 🔖', 'I actually have a free guide with 20+ AI tools organized by use case — want it?', 'Here\'s the link: [landing page]. Let me know which tool you try first!'], triggerCondition: 'Post save' },
      ],
    });
  }

  if (lastMessage.includes('monetization') || lastMessage.includes('brand pitch')) {
    return JSON.stringify({
      brandPitch: {
        subjectLine: 'Collaboration Opportunity — Luna Vega x [Brand Name]',
        introduction: 'Hi [Name],\n\nI\'m Luna Vega, a tech & AI lifestyle creator reaching 50K+ engaged followers across Instagram, TikTok, and YouTube Shorts.',
        valueProposition: 'My audience is highly engaged (5%+ engagement rate) and consists of tech-savvy professionals aged 22-35 who actively purchase productivity tools and tech products.',
        audienceStats: '50K+ followers | 5.2% engagement rate | 70% aged 22-35 | 65% purchase tech products monthly',
        collaborationOptions: ['Sponsored Reel/TikTok ($500-1500)', 'Carousel Review ($300-800)', 'Story Series ($200-500)', 'Brand Ambassador (Monthly retainer)', 'Affiliate Partnership (Commission-based)'],
        pricing: 'Starting at $300 for a single post, with packages available for multi-platform campaigns.',
        closingCTA: 'I\'d love to explore how we can create authentic content that resonates with my audience while showcasing [Brand]. Can we schedule a quick call this week?',
      },
      affiliateStrategy: {
        recommendedPrograms: ['Amazon Associates (tech products)', 'Impact.com (SaaS tools)', 'ShareASale (digital products)', 'Direct brand partnerships'],
        contentIntegrationTips: ['Naturally mention tools in tutorials', 'Create "tools I use" highlight', 'Include links in carousel last slides', 'Monthly "tech stack" roundup posts'],
        disclosureTemplate: '#ad #sponsored | I only recommend tools I genuinely use and love 💜',
        trackingStrategy: 'Use unique UTM parameters per platform and content type for accurate attribution',
      },
      digitalProductFunnel: {
        productIdeas: [
          { name: 'The AI Starter Kit', type: 'template', description: 'Curated collection of 50+ AI prompts and workflows', priceRange: '$27-47', targetAudience: 'AI beginners' },
          { name: 'AI Productivity Masterclass', type: 'course', description: '4-week video course on building an AI-powered workflow', priceRange: '$97-197', targetAudience: 'Professionals wanting to level up' },
          { name: 'The Inner Circle', type: 'membership', description: 'Monthly community with live sessions, tool reviews, and networking', priceRange: '$29/mo', targetAudience: 'Dedicated followers wanting ongoing value' },
        ],
        funnelStages: [
          { stage: 'awareness', content: 'Viral reels and carousels showcasing AI tips', platform: 'instagram', cta: 'Follow for more' },
          { stage: 'interest', content: 'Free AI toolkit (lead magnet) via DM or bio link', platform: 'instagram', cta: 'DM "AI" for free toolkit' },
          { stage: 'desire', content: 'Email sequence with advanced tips and success stories', platform: 'instagram', cta: 'Join the waitlist' },
          { stage: 'action', content: 'Limited-time launch with bonuses', platform: 'instagram', cta: 'Enroll now — 48hr bonus expires' },
        ],
        launchStrategy: 'Build anticipation with 2-week teaser campaign, launch with 48-hour early bird pricing, follow up with testimonials and urgency',
      },
      pricingStrategy: {
        sponsoredPost: '$300-800 (single image/carousel)',
        sponsoredReel: '$500-1500 (30-60 second reel)',
        sponsoredStory: '$200-500 (3-5 story frames)',
        brandAmbassador: '$2000-5000/month (ongoing partnership)',
        affiliateRate: '15-30% commission per sale',
        digitalProducts: '$27-197 per product',
      },
    });
  }

  // Default fallback
  return JSON.stringify({
    message: 'Generated content placeholder',
    note: 'Configure OPENAI_API_KEY in .env for real AI-generated content',
  });
}
