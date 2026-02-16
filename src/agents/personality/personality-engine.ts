import { v4 as uuidv4 } from 'uuid';
import { generateJSON, type ChatMessage } from '../../core/openai-client';
import { getDatabase } from '../../core/database';
import { createAgentLogger } from '../../core/logger';
import type { InfluencerProfile, ToneStyle } from '../../core/types';

const log = createAgentLogger('PersonalityEngine');

export interface CreateProfileInput {
  niche: string;
  tone?: ToneStyle;
  platforms?: string[];
  additionalContext?: string;
}

/**
 * AI Influencer Personality Engine
 * Creates and manages virtual influencer profiles with consistent brand identity.
 */
export class PersonalityEngine {
  /**
   * Generate a complete influencer profile using AI.
   */
  async createProfile(input: CreateProfileInput): Promise<InfluencerProfile> {
    log.info('Creating new influencer profile', { niche: input.niche });

    const messages: ChatMessage[] = [
      {
        role: 'system',
        content: `You are an expert personal branding strategist and social media consultant. 
Create a complete, detailed virtual influencer profile. Return valid JSON only.
The profile should feel authentic, relatable, and optimized for growth on social media.`,
      },
      {
        role: 'user',
        content: `Create a complete AI influencer profile for the following niche:

Niche: ${input.niche}
Preferred Tone: ${input.tone || 'witty and relatable'}
Target Platforms: ${input.platforms?.join(', ') || 'Instagram, YouTube Shorts, TikTok'}
Additional Context: ${input.additionalContext || 'None'}

Return a JSON object with these exact fields:
{
  "name": "Creative influencer name",
  "niche": "Primary niche",
  "subNiches": ["sub-niche 1", "sub-niche 2", "sub-niche 3", "sub-niche 4"],
  "tone": "tone style",
  "personalityTraits": ["trait 1", "trait 2", "trait 3", "trait 4", "trait 5"],
  "brandVoice": {
    "vocabulary": ["word1", "word2", "word3", "word4", "word5"],
    "phrases": ["signature phrase 1", "signature phrase 2", "signature phrase 3"],
    "emojiStyle": "description of emoji usage",
    "doList": ["do 1", "do 2", "do 3", "do 4"],
    "dontList": ["don't 1", "don't 2", "don't 3", "don't 4"],
    "contentPillars": ["pillar 1", "pillar 2", "pillar 3", "pillar 4", "pillar 5"]
  },
  "bio": "Instagram bio (150 chars max, with emojis and CTA)",
  "positioningStatement": "One paragraph positioning statement",
  "targetAudience": {
    "ageRange": "e.g., 22-35",
    "gender": "target gender",
    "interests": ["interest 1", "interest 2", "interest 3", "interest 4", "interest 5"],
    "painPoints": ["pain point 1", "pain point 2", "pain point 3"],
    "platforms": ["instagram", "youtube_shorts", "tiktok"]
  },
  "visualIdentity": {
    "aestheticStyle": "description",
    "colorPalette": ["#hex1", "#hex2", "#hex3", "#hex4", "#hex5"],
    "photographyStyle": "description",
    "outfitStyle": "description",
    "hairStyle": "description",
    "bodyType": "description",
    "ethnicity": "description",
    "age": "apparent age"
  }
}`,
      },
    ];

    const profileData = await generateJSON<Omit<InfluencerProfile, 'id' | 'createdAt' | 'updatedAt'>>(
      messages,
      { temperature: 0.9, maxTokens: 3000 }
    );

    const profile: InfluencerProfile = {
      id: uuidv4(),
      ...profileData,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    this.saveProfile(profile);
    log.info('Profile created', { id: profile.id, name: profile.name });

    return profile;
  }

  /**
   * Save profile to database.
   */
  private saveProfile(profile: InfluencerProfile): void {
    const db = getDatabase();
    const stmt = db.prepare(`
      INSERT INTO profiles (id, name, niche, sub_niches, tone, personality_traits, brand_voice, bio, positioning_statement, target_audience, visual_identity, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    stmt.run(
      profile.id,
      profile.name,
      profile.niche,
      JSON.stringify(profile.subNiches),
      profile.tone,
      JSON.stringify(profile.personalityTraits),
      JSON.stringify(profile.brandVoice),
      profile.bio,
      profile.positioningStatement,
      JSON.stringify(profile.targetAudience),
      JSON.stringify(profile.visualIdentity),
      profile.createdAt,
      profile.updatedAt
    );
  }

  /**
   * Get a profile by ID.
   */
  getProfile(profileId: string): InfluencerProfile | null {
    const db = getDatabase();
    const row = db.prepare('SELECT * FROM profiles WHERE id = ?').get(profileId) as Record<string, string> | undefined;

    if (!row) return null;

    return {
      id: row.id,
      name: row.name,
      niche: row.niche,
      subNiches: JSON.parse(row.sub_niches),
      tone: row.tone as ToneStyle,
      personalityTraits: JSON.parse(row.personality_traits),
      brandVoice: JSON.parse(row.brand_voice),
      bio: row.bio,
      positioningStatement: row.positioning_statement,
      targetAudience: JSON.parse(row.target_audience),
      visualIdentity: JSON.parse(row.visual_identity),
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    };
  }

  /**
   * List all profiles.
   */
  listProfiles(): InfluencerProfile[] {
    const db = getDatabase();
    const rows = db.prepare('SELECT * FROM profiles ORDER BY created_at DESC').all() as Record<string, string>[];

    return rows.map((row) => ({
      id: row.id,
      name: row.name,
      niche: row.niche,
      subNiches: JSON.parse(row.sub_niches),
      tone: row.tone as ToneStyle,
      personalityTraits: JSON.parse(row.personality_traits),
      brandVoice: JSON.parse(row.brand_voice),
      bio: row.bio,
      positioningStatement: row.positioning_statement,
      targetAudience: JSON.parse(row.target_audience),
      visualIdentity: JSON.parse(row.visual_identity),
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    }));
  }

  /**
   * Delete a profile.
   */
  deleteProfile(profileId: string): boolean {
    const db = getDatabase();
    const result = db.prepare('DELETE FROM profiles WHERE id = ?').run(profileId);
    return result.changes > 0;
  }
}
