#!/usr/bin/env node

import { Command } from 'commander';
import { initializeDatabase } from '../core/database';
import { Orchestrator } from '../orchestrator';
import { AutomationFlow } from '../automation';
import { createAgentLogger } from '../core/logger';

const log = createAgentLogger('CLI');
const program = new Command();

program
  .name('ai-influencer')
  .description('AI Influencer Agent System — Create, manage, and grow AI influencer brands')
  .version('1.0.0');

// ---- Profile Commands ----

program
  .command('create-profile')
  .description('Create a new AI influencer profile')
  .requiredOption('-n, --niche <niche>', 'Primary niche (e.g., "Tech & AI Lifestyle")')
  .option('-t, --tone <tone>', 'Tone style', 'witty')
  .option('-p, --platforms <platforms>', 'Comma-separated platforms', 'instagram,youtube_shorts,tiktok')
  .option('-c, --context <context>', 'Additional context for profile generation')
  .action(async (options) => {
    try {
      initializeDatabase();
      const orchestrator = new Orchestrator();
      const agents = orchestrator.getAgents();

      console.log('\n🤖 Creating AI influencer profile...\n');

      const profile = await agents.personality.createProfile({
        niche: options.niche,
        tone: options.tone,
        platforms: options.platforms.split(','),
        additionalContext: options.context,
      });

      console.log('✅ Profile created successfully!\n');
      console.log(`   ID:    ${profile.id}`);
      console.log(`   Name:  ${profile.name}`);
      console.log(`   Niche: ${profile.niche}`);
      console.log(`   Tone:  ${profile.tone}`);
      console.log(`   Bio:   ${profile.bio}`);
      console.log(`\n   Positioning: ${profile.positioningStatement}`);
      console.log(`\n   Content Pillars: ${profile.brandVoice.contentPillars.join(', ')}`);
      console.log(`   Color Palette: ${profile.visualIdentity.colorPalette.join(', ')}`);
      console.log(`\n💡 Use this profile ID for content generation:`);
      console.log(`   ai-influencer generate --daily --profile ${profile.id}\n`);
    } catch (error) {
      console.error('❌ Error:', error instanceof Error ? error.message : error);
      process.exit(1);
    }
  });

program
  .command('list-profiles')
  .description('List all influencer profiles')
  .action(() => {
    try {
      initializeDatabase();
      const orchestrator = new Orchestrator();
      const agents = orchestrator.getAgents();
      const profiles = agents.personality.listProfiles();

      if (profiles.length === 0) {
        console.log('\n📭 No profiles found. Create one with: ai-influencer create-profile -n "Your Niche"\n');
        return;
      }

      console.log(`\n📋 Influencer Profiles (${profiles.length}):\n`);
      for (const p of profiles) {
        console.log(`   [${p.id.substring(0, 8)}] ${p.name} — ${p.niche} (${p.tone})`);
        console.log(`   Bio: ${p.bio}`);
        console.log('');
      }
    } catch (error) {
      console.error('❌ Error:', error instanceof Error ? error.message : error);
      process.exit(1);
    }
  });

// ---- Generate Commands ----

program
  .command('generate')
  .description('Generate content using the AI agents')
  .option('-d, --daily', 'Run the full daily content pipeline')
  .option('-e, --example', 'Generate a complete example output')
  .option('-p, --profile <profileId>', 'Profile ID to use')
  .option('--ideas', 'Generate content ideas only')
  .option('--trends', 'Generate trend report only')
  .option('--growth', 'Generate growth plan only')
  .option('--monetization', 'Generate monetization strategy only')
  .action(async (options) => {
    try {
      initializeDatabase();
      const orchestrator = new Orchestrator();
      const agents = orchestrator.getAgents();

      if (options.example) {
        console.log('\n🚀 Generating complete example output...\n');
        console.log('This creates a demo profile and runs the full daily pipeline.\n');

        const plan = await orchestrator.generateExampleOutput();
        printDailyPlan(plan);
        return;
      }

      if (options.daily) {
        if (!options.profile) {
          console.error('❌ --profile <profileId> is required for daily generation');
          console.log('   Run "ai-influencer list-profiles" to see available profiles.\n');
          process.exit(1);
        }

        console.log('\n🚀 Running daily content pipeline...\n');
        const plan = await orchestrator.runDailyPipeline(options.profile);
        printDailyPlan(plan);
        return;
      }

      if (options.ideas && options.profile) {
        const profile = agents.personality.getProfile(options.profile);
        if (!profile) { console.error('❌ Profile not found'); process.exit(1); }

        console.log('\n💡 Generating content ideas...\n');
        const ideas = await agents.content.generateContentIdeas(profile);
        for (const idea of ideas) {
          console.log(`   📌 ${idea.title}`);
          console.log(`      Format: ${idea.format} | Platform: ${idea.platform} | Engagement: ${idea.estimatedEngagement}`);
          console.log(`      Hook: ${idea.hook}`);
          console.log('');
        }
        return;
      }

      if (options.trends && options.profile) {
        const profile = agents.personality.getProfile(options.profile);
        if (!profile) { console.error('❌ Profile not found'); process.exit(1); }

        console.log('\n📈 Generating trend report...\n');
        const report = await agents.trend.generateTrendReport(profile);
        console.log(`   Trending Topics: ${report.trendingTopics.length}`);
        for (const t of report.trendingTopics) {
          console.log(`   🔥 ${t.topic} (${t.platform}, relevance: ${t.relevanceScore})`);
        }
        console.log(`\n   Viral Formats: ${report.viralFormats.length}`);
        for (const f of report.viralFormats) {
          console.log(`   🎬 ${f.name}: ${f.description}`);
        }
        return;
      }

      if (options.growth && options.profile) {
        const profile = agents.personality.getProfile(options.profile);
        if (!profile) { console.error('❌ Profile not found'); process.exit(1); }

        console.log('\n📊 Generating growth plan...\n');
        const plan = await agents.growth.generateWeeklyGrowthPlan(profile);
        console.log('   Goals:');
        for (const g of plan.goals) {
          console.log(`   🎯 ${g.metric}: ${g.currentValue} → ${g.targetValue} (${g.strategy})`);
        }
        return;
      }

      if (options.monetization && options.profile) {
        const profile = agents.personality.getProfile(options.profile);
        if (!profile) { console.error('❌ Profile not found'); process.exit(1); }

        console.log('\n💰 Generating monetization strategy...\n');
        const strategy = await agents.monetization.generateFullStrategy(profile);
        console.log('   Pricing:');
        console.log(`   📸 Sponsored Post: ${strategy.pricingStrategy.sponsoredPost}`);
        console.log(`   🎬 Sponsored Reel: ${strategy.pricingStrategy.sponsoredReel}`);
        console.log(`   📱 Sponsored Story: ${strategy.pricingStrategy.sponsoredStory}`);
        console.log(`   🤝 Brand Ambassador: ${strategy.pricingStrategy.brandAmbassador}`);
        return;
      }

      program.help();
    } catch (error) {
      console.error('❌ Error:', error instanceof Error ? error.message : error);
      process.exit(1);
    }
  });

// ---- Automation Commands ----

program
  .command('workflows')
  .description('Show automation workflow templates')
  .option('--diagram', 'Show the workflow diagram')
  .action((options) => {
    const automation = new AutomationFlow();

    if (options.diagram) {
      console.log('\n' + automation.getWorkflowDiagram() + '\n');
      return;
    }

    const workflows = automation.getWorkflowTemplates();
    console.log(`\n⚙️  Automation Workflows (${workflows.length}):\n`);

    for (const wf of workflows) {
      console.log(`   📋 ${wf.name}`);
      console.log(`      Trigger: ${wf.trigger}`);
      console.log(`      Steps: ${wf.steps.length}`);
      for (const step of wf.steps) {
        console.log(`        ${step.stepNumber}. ${step.action} → ${step.service}`);
      }
      console.log('');
    }
  });

// ---- Server Command ----

program
  .command('serve')
  .description('Start the API server')
  .option('-p, --port <port>', 'Port number', '3000')
  .action(async (options) => {
    process.env.PORT = options.port;
    initializeDatabase();

    const { startServer } = await import('../api/server');
    startServer();
  });

// ---- Helper Functions ----

function printDailyPlan(plan: ReturnType<Orchestrator['getDailyPlan']> extends infer T ? NonNullable<T> : never): void {
  console.log('═══════════════════════════════════════════════════════════');
  console.log(`  📅 DAILY CONTENT PLAN — ${plan.date}`);
  console.log('═══════════════════════════════════════════════════════════\n');

  // Content Ideas
  console.log('  💡 CONTENT IDEAS:');
  console.log('  ─────────────────');
  for (const idea of plan.contentIdeas) {
    console.log(`  📌 ${idea.title}`);
    console.log(`     Format: ${idea.format} | Platform: ${idea.platform}`);
    console.log(`     Hook: ${idea.hook}`);
    console.log(`     Engagement: ${idea.estimatedEngagement}`);
    console.log('');
  }

  // Instagram Caption
  console.log('  📝 INSTAGRAM CAPTION:');
  console.log('  ─────────────────────');
  console.log(`  Hook: ${plan.instagramCaption.hook}`);
  console.log(`  Body: ${plan.instagramCaption.body.substring(0, 200)}...`);
  console.log(`  CTA: ${plan.instagramCaption.callToAction}`);
  console.log(`  Hashtags: ${plan.instagramCaption.hashtags.slice(0, 5).join(' ')} ...`);
  console.log('');

  // Reel Script
  console.log('  🎬 REEL SCRIPT:');
  console.log('  ────────────────');
  console.log(`  Hook: ${plan.reelScript.hook}`);
  console.log(`  Duration: ${plan.reelScript.duration}s | Scenes: ${plan.reelScript.scenes.length}`);
  for (const scene of plan.reelScript.scenes) {
    console.log(`    Scene ${scene.sceneNumber} (${scene.duration}s): ${scene.textOverlay}`);
  }
  console.log(`  Music: ${plan.reelScript.musicSuggestion}`);
  console.log('');

  // Image Prompts
  console.log('  🎨 IMAGE PROMPTS:');
  console.log('  ──────────────────');
  for (const prompt of plan.imagePrompts) {
    console.log(`  Style: ${prompt.style} | Ratio: ${prompt.aspectRatio}`);
    console.log(`  Prompt: ${prompt.promptText.substring(0, 150)}...`);
    console.log('');
  }

  // Trend Report Summary
  console.log('  📈 TREND HIGHLIGHTS:');
  console.log('  ─────────────────────');
  for (const topic of plan.trendReport.trendingTopics.slice(0, 3)) {
    console.log(`  🔥 ${topic.topic} (relevance: ${topic.relevanceScore})`);
  }
  console.log('');

  // Growth Actions
  console.log('  📊 TODAY\'S GROWTH ACTIONS:');
  console.log('  ──────────────────────────');
  console.log(`  Day: ${plan.growthActions.day}`);
  console.log(`  Post at: ${plan.growthActions.postingTimes.join(', ')}`);
  for (const task of plan.growthActions.engagementTasks) {
    console.log(`  ✅ ${task}`);
  }
  console.log('');

  console.log('═══════════════════════════════════════════════════════════');
  console.log(`  ✅ Plan saved to database (ID: ${plan.id.substring(0, 8)}...)`);
  console.log('═══════════════════════════════════════════════════════════\n');
}

program.parse();
