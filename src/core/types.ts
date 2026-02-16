// ============================================
// AI Influencer Agent System — Core Type Definitions
// ============================================

// ---- Personality Engine Types ----

export interface InfluencerProfile {
  id: string;
  name: string;
  niche: string;
  subNiches: string[];
  tone: ToneStyle;
  personalityTraits: string[];
  brandVoice: BrandVoice;
  bio: string;
  positioningStatement: string;
  targetAudience: TargetAudience;
  visualIdentity: VisualIdentity;
  createdAt: string;
  updatedAt: string;
}

export type ToneStyle =
  | 'professional'
  | 'casual'
  | 'witty'
  | 'inspirational'
  | 'edgy'
  | 'educational'
  | 'luxurious'
  | 'relatable';

export interface BrandVoice {
  vocabulary: string[];
  phrases: string[];
  emojiStyle: string;
  doList: string[];
  dontList: string[];
  contentPillars: string[];
}

export interface TargetAudience {
  ageRange: string;
  gender: string;
  interests: string[];
  painPoints: string[];
  platforms: Platform[];
}

export type Platform = 'instagram' | 'youtube_shorts' | 'tiktok';

export interface VisualIdentity {
  aestheticStyle: string;
  colorPalette: string[];
  photographyStyle: string;
  outfitStyle: string;
  hairStyle: string;
  bodyType: string;
  ethnicity: string;
  age: string;
}

// ---- Content Generation Types ----

export interface ContentIdea {
  id: string;
  profileId: string;
  title: string;
  format: ContentFormat;
  platform: Platform;
  hook: string;
  outline: string;
  estimatedEngagement: 'low' | 'medium' | 'high' | 'viral';
  trendReference?: string;
  createdAt: string;
}

export type ContentFormat =
  | 'reel'
  | 'carousel'
  | 'single_image'
  | 'story'
  | 'short'
  | 'text_post';

export interface InstagramCaption {
  id: string;
  contentIdeaId: string;
  hook: string;
  body: string;
  callToAction: string;
  hashtags: string[];
  fullCaption: string;
}

export interface ReelScript {
  id: string;
  contentIdeaId: string;
  hook: string;
  scenes: ReelScene[];
  duration: number;
  musicSuggestion: string;
  callToAction: string;
  platform: Platform;
}

export interface ReelScene {
  sceneNumber: number;
  duration: number;
  visualDescription: string;
  dialogue: string;
  textOverlay: string;
  transition: string;
}

export interface CarouselPost {
  id: string;
  contentIdeaId: string;
  title: string;
  slides: CarouselSlide[];
  caption: InstagramCaption;
}

export interface CarouselSlide {
  slideNumber: number;
  headline: string;
  body: string;
  visualPrompt: string;
  designNotes: string;
}

// ---- Visual Creation Types ----

export interface ImagePrompt {
  id: string;
  profileId: string;
  contentIdeaId?: string;
  promptText: string;
  negativePrompt: string;
  style: string;
  aspectRatio: string;
  mood: string;
  setting: string;
  characterConsistency: CharacterConsistency;
}

export interface CharacterConsistency {
  faceDescription: string;
  bodyDescription: string;
  outfitDescription: string;
  poseDescription: string;
  expressionDescription: string;
  lightingDescription: string;
}

// ---- Trend Research Types ----

export interface TrendReport {
  id: string;
  profileId: string;
  date: string;
  trendingTopics: TrendingTopic[];
  viralFormats: ViralFormat[];
  competitorInsights: CompetitorInsight[];
  remixStrategies: RemixStrategy[];
}

export interface TrendingTopic {
  topic: string;
  platform: Platform;
  relevanceScore: number;
  suggestedAngle: string;
  exampleContent: string;
}

export interface ViralFormat {
  name: string;
  description: string;
  platform: Platform;
  adaptationSuggestion: string;
  exampleHook: string;
}

export interface CompetitorInsight {
  competitorName: string;
  platform: Platform;
  topPerformingContent: string;
  strategy: string;
  weakness: string;
  opportunity: string;
}

export interface RemixStrategy {
  originalFormat: string;
  remixedVersion: string;
  platform: Platform;
  expectedImpact: string;
  executionSteps: string[];
}

// ---- Growth & Engagement Types ----

export interface GrowthPlan {
  id: string;
  profileId: string;
  weekNumber: number;
  goals: GrowthGoal[];
  dailyActions: DailyAction[];
  ctaStrategy: CTAStrategy;
  viralRoadmap: ViralRoadmapItem[];
}

export interface GrowthGoal {
  metric: string;
  currentValue: number;
  targetValue: number;
  strategy: string;
}

export interface DailyAction {
  day: string;
  actions: string[];
  postingTimes: string[];
  engagementTasks: string[];
}

export interface CTAStrategy {
  primaryCTA: string;
  secondaryCTAs: string[];
  bioLinkStrategy: string;
  storyCtAs: string[];
}

export interface ViralRoadmapItem {
  week: number;
  strategy: string;
  contentType: ContentFormat;
  expectedOutcome: string;
}

export interface CommentReply {
  commentType: 'positive' | 'question' | 'negative' | 'spam' | 'collaboration';
  replyTemplate: string;
  tone: string;
}

export interface DMScript {
  purpose: 'welcome' | 'lead_gen' | 'collaboration' | 'follow_up';
  messageSequence: string[];
  triggerCondition: string;
}

// ---- Monetization Types ----

export interface MonetizationStrategy {
  id: string;
  profileId: string;
  brandPitch: BrandPitch;
  affiliateStrategy: AffiliateStrategy;
  digitalProductFunnel: DigitalProductFunnel;
  pricingStrategy: PricingStrategy;
}

export interface BrandPitch {
  subjectLine: string;
  introduction: string;
  valueProposition: string;
  audienceStats: string;
  collaborationOptions: string[];
  pricing: string;
  closingCTA: string;
  fullTemplate: string;
}

export interface AffiliateStrategy {
  recommendedPrograms: string[];
  contentIntegrationTips: string[];
  disclosureTemplate: string;
  trackingStrategy: string;
}

export interface DigitalProductFunnel {
  productIdeas: ProductIdea[];
  funnelStages: FunnelStage[];
  launchStrategy: string;
}

export interface ProductIdea {
  name: string;
  type: 'ebook' | 'course' | 'template' | 'membership' | 'coaching';
  description: string;
  priceRange: string;
  targetAudience: string;
}

export interface FunnelStage {
  stage: 'awareness' | 'interest' | 'desire' | 'action';
  content: string;
  platform: Platform;
  cta: string;
}

export interface PricingStrategy {
  sponsoredPost: string;
  sponsoredReel: string;
  sponsoredStory: string;
  brandAmbassador: string;
  affiliateRate: string;
  digitalProducts: string;
}

// ---- Automation Types ----

export interface AutomationWorkflow {
  id: string;
  name: string;
  trigger: string;
  steps: WorkflowStep[];
  schedule?: string;
  enabled: boolean;
}

export interface WorkflowStep {
  stepNumber: number;
  action: string;
  service: string;
  input: string;
  output: string;
  errorHandling: string;
}

// ---- Daily Output Types ----

export interface DailyContentPlan {
  id: string;
  profileId: string;
  date: string;
  contentIdeas: ContentIdea[];
  instagramCaption: InstagramCaption;
  reelScript: ReelScript;
  carouselPost: CarouselPost;
  imagePrompts: ImagePrompt[];
  trendReport: TrendReport;
  growthActions: DailyAction;
  createdAt: string;
}

// ---- API Types ----

export interface AgentResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  timestamp: string;
  agentName: string;
}

export interface GenerateRequest {
  profileId?: string;
  platform?: Platform;
  contentFormat?: ContentFormat;
  topic?: string;
  count?: number;
}
