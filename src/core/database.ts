import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';
import { config } from './config';
import { logger } from './logger';

let db: Database.Database | null = null;

export function getDatabase(): Database.Database {
  if (db) return db;

  const dbDir = path.dirname(config.database.path);
  if (!fs.existsSync(dbDir)) {
    fs.mkdirSync(dbDir, { recursive: true });
  }

  db = new Database(config.database.path);
  db.pragma('journal_mode = WAL');
  db.pragma('foreign_keys = ON');

  logger.info('Database connected', { path: config.database.path });
  return db;
}

export function initializeDatabase(): void {
  const database = getDatabase();

  database.exec(`
    -- Influencer Profiles
    CREATE TABLE IF NOT EXISTS profiles (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      niche TEXT NOT NULL,
      sub_niches TEXT NOT NULL DEFAULT '[]',
      tone TEXT NOT NULL,
      personality_traits TEXT NOT NULL DEFAULT '[]',
      brand_voice TEXT NOT NULL DEFAULT '{}',
      bio TEXT NOT NULL DEFAULT '',
      positioning_statement TEXT NOT NULL DEFAULT '',
      target_audience TEXT NOT NULL DEFAULT '{}',
      visual_identity TEXT NOT NULL DEFAULT '{}',
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    -- Content Ideas
    CREATE TABLE IF NOT EXISTS content_ideas (
      id TEXT PRIMARY KEY,
      profile_id TEXT NOT NULL,
      title TEXT NOT NULL,
      format TEXT NOT NULL,
      platform TEXT NOT NULL,
      hook TEXT NOT NULL DEFAULT '',
      outline TEXT NOT NULL DEFAULT '',
      estimated_engagement TEXT NOT NULL DEFAULT 'medium',
      trend_reference TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (profile_id) REFERENCES profiles(id)
    );

    -- Instagram Captions
    CREATE TABLE IF NOT EXISTS captions (
      id TEXT PRIMARY KEY,
      content_idea_id TEXT NOT NULL,
      hook TEXT NOT NULL,
      body TEXT NOT NULL,
      call_to_action TEXT NOT NULL,
      hashtags TEXT NOT NULL DEFAULT '[]',
      full_caption TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (content_idea_id) REFERENCES content_ideas(id)
    );

    -- Reel Scripts
    CREATE TABLE IF NOT EXISTS reel_scripts (
      id TEXT PRIMARY KEY,
      content_idea_id TEXT NOT NULL,
      hook TEXT NOT NULL,
      scenes TEXT NOT NULL DEFAULT '[]',
      duration INTEGER NOT NULL DEFAULT 30,
      music_suggestion TEXT NOT NULL DEFAULT '',
      call_to_action TEXT NOT NULL DEFAULT '',
      platform TEXT NOT NULL DEFAULT 'instagram',
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (content_idea_id) REFERENCES content_ideas(id)
    );

    -- Image Prompts
    CREATE TABLE IF NOT EXISTS image_prompts (
      id TEXT PRIMARY KEY,
      profile_id TEXT NOT NULL,
      content_idea_id TEXT,
      prompt_text TEXT NOT NULL,
      negative_prompt TEXT NOT NULL DEFAULT '',
      style TEXT NOT NULL DEFAULT '',
      aspect_ratio TEXT NOT NULL DEFAULT '1:1',
      mood TEXT NOT NULL DEFAULT '',
      setting TEXT NOT NULL DEFAULT '',
      character_consistency TEXT NOT NULL DEFAULT '{}',
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (profile_id) REFERENCES profiles(id)
    );

    -- Trend Reports
    CREATE TABLE IF NOT EXISTS trend_reports (
      id TEXT PRIMARY KEY,
      profile_id TEXT NOT NULL,
      date TEXT NOT NULL,
      trending_topics TEXT NOT NULL DEFAULT '[]',
      viral_formats TEXT NOT NULL DEFAULT '[]',
      competitor_insights TEXT NOT NULL DEFAULT '[]',
      remix_strategies TEXT NOT NULL DEFAULT '[]',
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (profile_id) REFERENCES profiles(id)
    );

    -- Growth Plans
    CREATE TABLE IF NOT EXISTS growth_plans (
      id TEXT PRIMARY KEY,
      profile_id TEXT NOT NULL,
      week_number INTEGER NOT NULL,
      goals TEXT NOT NULL DEFAULT '[]',
      daily_actions TEXT NOT NULL DEFAULT '[]',
      cta_strategy TEXT NOT NULL DEFAULT '{}',
      viral_roadmap TEXT NOT NULL DEFAULT '[]',
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (profile_id) REFERENCES profiles(id)
    );

    -- Monetization Strategies
    CREATE TABLE IF NOT EXISTS monetization_strategies (
      id TEXT PRIMARY KEY,
      profile_id TEXT NOT NULL,
      brand_pitch TEXT NOT NULL DEFAULT '{}',
      affiliate_strategy TEXT NOT NULL DEFAULT '{}',
      digital_product_funnel TEXT NOT NULL DEFAULT '{}',
      pricing_strategy TEXT NOT NULL DEFAULT '{}',
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (profile_id) REFERENCES profiles(id)
    );

    -- Daily Content Plans
    CREATE TABLE IF NOT EXISTS daily_plans (
      id TEXT PRIMARY KEY,
      profile_id TEXT NOT NULL,
      date TEXT NOT NULL,
      plan_data TEXT NOT NULL DEFAULT '{}',
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (profile_id) REFERENCES profiles(id)
    );

    -- Automation Workflows
    CREATE TABLE IF NOT EXISTS workflows (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      trigger_event TEXT NOT NULL,
      steps TEXT NOT NULL DEFAULT '[]',
      schedule TEXT,
      enabled INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    -- Create indexes
    CREATE INDEX IF NOT EXISTS idx_content_ideas_profile ON content_ideas(profile_id);
    CREATE INDEX IF NOT EXISTS idx_content_ideas_platform ON content_ideas(platform);
    CREATE INDEX IF NOT EXISTS idx_daily_plans_date ON daily_plans(date);
    CREATE INDEX IF NOT EXISTS idx_trend_reports_date ON trend_reports(date);
  `);

  logger.info('Database schema initialized');
}

export function closeDatabase(): void {
  if (db) {
    db.close();
    db = null;
    logger.info('Database connection closed');
  }
}
