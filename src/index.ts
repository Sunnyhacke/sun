import { initializeDatabase } from './core/database';
import { startServer } from './api/server';
import { logger } from './core/logger';

/**
 * AI Influencer Agent System
 *
 * Main entry point — starts the API server with all agents initialized.
 *
 * Usage:
 *   npm start          — Start the API server
 *   npm run cli         — Run CLI commands
 *   npm run dev         — Start in development mode
 *
 * API Endpoints:
 *   GET  /api/v1/health                    — Health check
 *   POST /api/v1/profiles                  — Create influencer profile
 *   GET  /api/v1/profiles                  — List all profiles
 *   POST /api/v1/content/ideas             — Generate content ideas
 *   POST /api/v1/content/caption           — Generate Instagram caption
 *   POST /api/v1/content/reel-script       — Generate reel script
 *   POST /api/v1/content/carousel          — Generate carousel post
 *   POST /api/v1/visual/image-prompt       — Generate image prompt
 *   POST /api/v1/trends/report             — Generate trend report
 *   POST /api/v1/growth/weekly-plan        — Generate growth plan
 *   POST /api/v1/monetization/full-strategy — Generate monetization strategy
 *   POST /api/v1/pipeline/daily            — Run full daily pipeline
 *   POST /api/v1/pipeline/example          — Generate example output
 *   GET  /api/v1/automation/workflows      — List automation workflows
 *   GET  /api/v1/automation/diagram        — Get workflow diagram
 */

async function main() {
  try {
    logger.info('Initializing AI Influencer Agent System...');

    // Initialize database
    initializeDatabase();
    logger.info('Database initialized');

    // Start API server
    startServer();
  } catch (error) {
    logger.error('Failed to start system', { error });
    process.exit(1);
  }
}

main();
