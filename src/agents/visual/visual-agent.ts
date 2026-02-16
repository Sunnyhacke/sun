import { v4 as uuidv4 } from 'uuid';
import { generateJSON, type ChatMessage } from '../../core/openai-client';
import { getDatabase } from '../../core/database';
import { createAgentLogger } from '../../core/logger';
import type {
  InfluencerProfile,
  ContentIdea,
  ImagePrompt,
  CharacterConsistency,
} from '../../core/types';

const log = createAgentLogger('VisualAgent');

/**
 * Visual Creation Agent
 * Generates AI image prompts, maintains character consistency,
 * and creates visual direction for all content.
 */
export class VisualAgent {
  /**
   * Generate an AI image prompt for an influencer photo.
   */
  async generateImagePrompt(
    profile: InfluencerProfile,
    contentIdea?: ContentIdea,
    context?: string
  ): Promise<ImagePrompt> {
    log.info('Generating image prompt', { profileId: profile.id });

    const messages: ChatMessage[] = [
      {
        role: 'system',
        content: `You are an expert AI image prompt engineer specializing in creating consistent virtual influencer imagery.
You create detailed, specific prompts that produce high-quality, photorealistic images.
Always maintain character consistency across all prompts.
Return valid JSON only.`,
      },
      {
        role: 'user',
        content: `Generate an AI image prompt for this influencer:

Name: ${profile.name}
Visual Identity:
- Aesthetic: ${profile.visualIdentity.aestheticStyle}
- Colors: ${profile.visualIdentity.colorPalette.join(', ')}
- Photography Style: ${profile.visualIdentity.photographyStyle}
- Outfit Style: ${profile.visualIdentity.outfitStyle}
- Hair: ${profile.visualIdentity.hairStyle}
- Body Type: ${profile.visualIdentity.bodyType}
- Ethnicity: ${profile.visualIdentity.ethnicity}
- Age: ${profile.visualIdentity.age}

${contentIdea ? `Content Context: ${contentIdea.title} — ${contentIdea.outline}` : ''}
${context ? `Additional Context: ${context}` : ''}

Return JSON:
{
  "promptText": "Detailed image generation prompt (be very specific about appearance, setting, lighting, camera angle, lens)",
  "negativePrompt": "What to avoid in the image",
  "style": "Photography/art style",
  "aspectRatio": "Aspect ratio (4:5 for Instagram feed, 9:16 for reels/stories, 16:9 for YouTube)",
  "mood": "Overall mood/feeling",
  "setting": "Location/background description",
  "characterConsistency": {
    "faceDescription": "Detailed face description for consistency",
    "bodyDescription": "Body type and posture",
    "outfitDescription": "Specific outfit details",
    "poseDescription": "Pose and body language",
    "expressionDescription": "Facial expression",
    "lightingDescription": "Lighting setup"
  }
}`,
      },
    ];

    const promptData = await generateJSON<Omit<ImagePrompt, 'id' | 'profileId' | 'contentIdeaId'>>(
      messages,
      { temperature: 0.85, maxTokens: 2000 }
    );

    const imagePrompt: ImagePrompt = {
      id: uuidv4(),
      profileId: profile.id,
      contentIdeaId: contentIdea?.id,
      ...promptData,
    };

    this.saveImagePrompt(imagePrompt);
    return imagePrompt;
  }

  /**
   * Generate a reel/video background prompt.
   */
  async generateReelBackgroundPrompt(
    profile: InfluencerProfile,
    scene: string
  ): Promise<ImagePrompt> {
    log.info('Generating reel background prompt', { scene });

    const messages: ChatMessage[] = [
      {
        role: 'system',
        content: `You are an expert at creating background/environment prompts for short-form video content.
Return valid JSON only.`,
      },
      {
        role: 'user',
        content: `Generate a background/environment prompt for a reel scene:

Influencer Aesthetic: ${profile.visualIdentity.aestheticStyle}
Color Palette: ${profile.visualIdentity.colorPalette.join(', ')}
Scene Description: ${scene}

Return JSON:
{
  "promptText": "Detailed background/environment prompt",
  "negativePrompt": "What to avoid",
  "style": "Visual style",
  "aspectRatio": "9:16",
  "mood": "Mood/atmosphere",
  "setting": "Setting description",
  "characterConsistency": {
    "faceDescription": "N/A - background only",
    "bodyDescription": "N/A - background only",
    "outfitDescription": "N/A - background only",
    "poseDescription": "N/A - background only",
    "expressionDescription": "N/A - background only",
    "lightingDescription": "Lighting for the environment"
  }
}`,
      },
    ];

    const promptData = await generateJSON<Omit<ImagePrompt, 'id' | 'profileId' | 'contentIdeaId'>>(
      messages,
      { temperature: 0.8, maxTokens: 1500 }
    );

    const imagePrompt: ImagePrompt = {
      id: uuidv4(),
      profileId: profile.id,
      ...promptData,
    };

    this.saveImagePrompt(imagePrompt);
    return imagePrompt;
  }

  /**
   * Generate outfit, pose, and expression suggestions.
   */
  async generateLookSuggestions(
    profile: InfluencerProfile,
    occasion: string,
    count = 3
  ): Promise<CharacterConsistency[]> {
    log.info('Generating look suggestions', { occasion, count });

    const messages: ChatMessage[] = [
      {
        role: 'system',
        content: `You are a virtual influencer styling expert.
Create outfit, pose, and expression combinations that maintain brand consistency.
Return valid JSON only.`,
      },
      {
        role: 'user',
        content: `Generate ${count} look suggestions:

Influencer Style: ${profile.visualIdentity.outfitStyle}
Aesthetic: ${profile.visualIdentity.aestheticStyle}
Occasion: ${occasion}
Hair: ${profile.visualIdentity.hairStyle}
Body Type: ${profile.visualIdentity.bodyType}

Return JSON:
{
  "looks": [
    {
      "faceDescription": "Face details",
      "bodyDescription": "Body positioning",
      "outfitDescription": "Complete outfit description",
      "poseDescription": "Pose description",
      "expressionDescription": "Facial expression",
      "lightingDescription": "Ideal lighting"
    }
  ]
}`,
      },
    ];

    const response = await generateJSON<{ looks: CharacterConsistency[] }>(
      messages,
      { temperature: 0.9, maxTokens: 2000 }
    );

    return response.looks;
  }

  /**
   * Build a character consistency reference sheet.
   */
  buildConsistencySheet(profile: InfluencerProfile): string {
    const vi = profile.visualIdentity;
    return `
=== CHARACTER CONSISTENCY REFERENCE ===
Name: ${profile.name}
Age: ${vi.age}
Ethnicity: ${vi.ethnicity}
Body Type: ${vi.bodyType}
Hair: ${vi.hairStyle}
Outfit Style: ${vi.outfitStyle}
Aesthetic: ${vi.aestheticStyle}
Photography: ${vi.photographyStyle}
Color Palette: ${vi.colorPalette.join(', ')}

ALWAYS INCLUDE IN PROMPTS:
- Same face structure and features across all images
- Consistent hair color and style
- Brand color palette in backgrounds/outfits
- Same body proportions
- Consistent skin tone and texture

NEGATIVE PROMPT (always include):
blurry, low quality, distorted face, extra fingers, extra limbs,
deformed, disfigured, bad anatomy, wrong proportions, watermark,
text, signature, cartoon, anime, 3d render (unless specified)
===================================`.trim();
  }

  // ---- Database Operations ----

  private saveImagePrompt(prompt: ImagePrompt): void {
    const db = getDatabase();
    db.prepare(`
      INSERT INTO image_prompts (id, profile_id, content_idea_id, prompt_text, negative_prompt, style, aspect_ratio, mood, setting, character_consistency)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      prompt.id, prompt.profileId, prompt.contentIdeaId || null,
      prompt.promptText, prompt.negativePrompt, prompt.style,
      prompt.aspectRatio, prompt.mood, prompt.setting,
      JSON.stringify(prompt.characterConsistency)
    );
  }

  getImagePrompts(profileId: string, limit = 10): ImagePrompt[] {
    const db = getDatabase();
    const rows = db.prepare(
      'SELECT * FROM image_prompts WHERE profile_id = ? ORDER BY created_at DESC LIMIT ?'
    ).all(profileId, limit) as Record<string, string>[];

    return rows.map((row) => ({
      id: row.id,
      profileId: row.profile_id,
      contentIdeaId: row.content_idea_id || undefined,
      promptText: row.prompt_text,
      negativePrompt: row.negative_prompt,
      style: row.style,
      aspectRatio: row.aspect_ratio,
      mood: row.mood,
      setting: row.setting,
      characterConsistency: JSON.parse(row.character_consistency),
    }));
  }
}
