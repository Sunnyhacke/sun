import { v4 as uuidv4 } from 'uuid';
import { generateJSON, type ChatMessage } from '../../core/openai-client';
import { getDatabase } from '../../core/database';
import { createAgentLogger } from '../../core/logger';
import type {
  InfluencerProfile,
  MonetizationStrategy,
  BrandPitch,
  AffiliateStrategy,
  DigitalProductFunnel,
  PricingStrategy,
} from '../../core/types';

const log = createAgentLogger('MonetizationAgent');

/**
 * Monetization Agent
 * Generates brand pitches, affiliate strategies, product funnels, and pricing.
 */
export class MonetizationAgent {
  /**
   * Generate a complete monetization strategy.
   */
  async generateFullStrategy(
    profile: InfluencerProfile,
    followerCount = 10000
  ): Promise<MonetizationStrategy> {
    log.info('Generating full monetization strategy', { profileId: profile.id });

    const [brandPitch, affiliateStrategy, digitalProductFunnel, pricingStrategy] =
      await Promise.all([
        this.generateBrandPitch(profile, followerCount),
        this.generateAffiliateStrategy(profile),
        this.generateDigitalProductFunnel(profile),
        this.generatePricingStrategy(profile, followerCount),
      ]);

    const strategy: MonetizationStrategy = {
      id: uuidv4(),
      profileId: profile.id,
      brandPitch,
      affiliateStrategy,
      digitalProductFunnel,
      pricingStrategy,
    };

    this.saveStrategy(strategy);
    log.info('Monetization strategy generated', { id: strategy.id });

    return strategy;
  }

  /**
   * Generate a brand collaboration pitch template.
   */
  async generateBrandPitch(
    profile: InfluencerProfile,
    followerCount = 10000
  ): Promise<BrandPitch> {
    log.info('Generating brand pitch', { profileId: profile.id });

    const messages: ChatMessage[] = [
      {
        role: 'system',
        content: `You are an influencer marketing expert who writes compelling brand collaboration pitches.
Return valid JSON only.`,
      },
      {
        role: 'user',
        content: `Create a brand collaboration pitch template:

Influencer: ${profile.name}
Niche: ${profile.niche}
Followers: ${followerCount}
Platforms: ${profile.targetAudience.platforms.join(', ')}
Target Audience: ${profile.targetAudience.ageRange}, ${profile.targetAudience.interests.join(', ')}
Tone: ${profile.tone}

Return JSON:
{
  "subjectLine": "Email subject line with [Brand Name] placeholder",
  "introduction": "Opening paragraph introducing yourself",
  "valueProposition": "Why brands should work with you",
  "audienceStats": "Audience demographics and engagement stats",
  "collaborationOptions": ["Option 1 with price range", "Option 2", "Option 3", "Option 4", "Option 5"],
  "pricing": "General pricing overview",
  "closingCTA": "Closing paragraph with call to action",
  "fullTemplate": "Complete email template with all sections combined and [Brand Name] placeholders"
}`,
      },
    ];

    return generateJSON<BrandPitch>(messages, { temperature: 0.8, maxTokens: 2000 });
  }

  /**
   * Generate an affiliate marketing strategy.
   */
  async generateAffiliateStrategy(
    profile: InfluencerProfile
  ): Promise<AffiliateStrategy> {
    log.info('Generating affiliate strategy', { profileId: profile.id });

    const messages: ChatMessage[] = [
      {
        role: 'system',
        content: 'You are an affiliate marketing strategist. Return valid JSON only.',
      },
      {
        role: 'user',
        content: `Create an affiliate marketing strategy:

Niche: ${profile.niche}
Sub-niches: ${profile.subNiches.join(', ')}
Audience Interests: ${profile.targetAudience.interests.join(', ')}
Platforms: ${profile.targetAudience.platforms.join(', ')}

Return JSON:
{
  "recommendedPrograms": ["Program 1 (with why)", "Program 2", "Program 3", "Program 4"],
  "contentIntegrationTips": ["Tip 1", "Tip 2", "Tip 3", "Tip 4", "Tip 5"],
  "disclosureTemplate": "FTC-compliant disclosure text",
  "trackingStrategy": "How to track and optimize affiliate performance"
}`,
      },
    ];

    return generateJSON<AffiliateStrategy>(messages, { temperature: 0.8, maxTokens: 1500 });
  }

  /**
   * Generate a digital product funnel.
   */
  async generateDigitalProductFunnel(
    profile: InfluencerProfile
  ): Promise<DigitalProductFunnel> {
    log.info('Generating digital product funnel', { profileId: profile.id });

    const messages: ChatMessage[] = [
      {
        role: 'system',
        content: 'You are a digital product and sales funnel strategist. Return valid JSON only.',
      },
      {
        role: 'user',
        content: `Create a digital product funnel:

Influencer: ${profile.name}
Niche: ${profile.niche}
Audience: ${profile.targetAudience.ageRange}, pain points: ${profile.targetAudience.painPoints.join(', ')}
Platforms: ${profile.targetAudience.platforms.join(', ')}

Return JSON:
{
  "productIdeas": [
    {
      "name": "Product name",
      "type": "ebook|course|template|membership|coaching",
      "description": "What it is and who it's for",
      "priceRange": "$XX-$XX",
      "targetAudience": "Specific segment"
    }
  ],
  "funnelStages": [
    {
      "stage": "awareness|interest|desire|action",
      "content": "Content for this stage",
      "platform": "instagram|youtube_shorts|tiktok",
      "cta": "Call to action for this stage"
    }
  ],
  "launchStrategy": "Step-by-step launch plan"
}

Include 3-4 product ideas (low to high ticket) and all 4 funnel stages.`,
      },
    ];

    return generateJSON<DigitalProductFunnel>(messages, { temperature: 0.85, maxTokens: 2500 });
  }

  /**
   * Generate a pricing strategy.
   */
  async generatePricingStrategy(
    profile: InfluencerProfile,
    followerCount = 10000
  ): Promise<PricingStrategy> {
    log.info('Generating pricing strategy', { profileId: profile.id, followerCount });

    const messages: ChatMessage[] = [
      {
        role: 'system',
        content: 'You are an influencer pricing consultant. Return valid JSON only.',
      },
      {
        role: 'user',
        content: `Create a pricing strategy:

Niche: ${profile.niche}
Followers: ${followerCount}
Platforms: ${profile.targetAudience.platforms.join(', ')}
Engagement Rate: ~4-6% (estimated)

Return JSON:
{
  "sponsoredPost": "Price range for sponsored feed posts",
  "sponsoredReel": "Price range for sponsored reels/TikToks",
  "sponsoredStory": "Price range for sponsored stories",
  "brandAmbassador": "Monthly retainer range for brand ambassadorships",
  "affiliateRate": "Typical commission rate range",
  "digitalProducts": "Price range for digital products"
}

Base pricing on industry standards for the follower count and niche.`,
      },
    ];

    return generateJSON<PricingStrategy>(messages, { temperature: 0.7, maxTokens: 1000 });
  }

  // ---- Database Operations ----

  private saveStrategy(strategy: MonetizationStrategy): void {
    const db = getDatabase();
    db.prepare(`
      INSERT INTO monetization_strategies (id, profile_id, brand_pitch, affiliate_strategy, digital_product_funnel, pricing_strategy)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(
      strategy.id, strategy.profileId,
      JSON.stringify(strategy.brandPitch),
      JSON.stringify(strategy.affiliateStrategy),
      JSON.stringify(strategy.digitalProductFunnel),
      JSON.stringify(strategy.pricingStrategy)
    );
  }

  getStrategies(profileId: string): MonetizationStrategy[] {
    const db = getDatabase();
    const rows = db.prepare(
      'SELECT * FROM monetization_strategies WHERE profile_id = ? ORDER BY created_at DESC'
    ).all(profileId) as Record<string, string>[];

    return rows.map((row) => ({
      id: row.id,
      profileId: row.profile_id,
      brandPitch: JSON.parse(row.brand_pitch),
      affiliateStrategy: JSON.parse(row.affiliate_strategy),
      digitalProductFunnel: JSON.parse(row.digital_product_funnel),
      pricingStrategy: JSON.parse(row.pricing_strategy),
    }));
  }
}
