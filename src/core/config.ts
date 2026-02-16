import dotenv from 'dotenv';
import path from 'path';

dotenv.config();

export interface AppConfig {
  openai: {
    apiKey: string;
    model: string;
  };
  server: {
    port: number;
    env: string;
  };
  database: {
    path: string;
  };
  instagram: {
    accessToken: string;
    businessAccountId: string;
  };
  youtube: {
    apiKey: string;
    channelId: string;
  };
  tiktok: {
    accessToken: string;
  };
  googleSheets: {
    credentialsPath: string;
    spreadsheetId: string;
  };
  scheduling: {
    dailyContentCron: string;
    engagementCheckCron: string;
  };
  logging: {
    level: string;
    file: string;
  };
}

function getEnv(key: string, defaultValue = ''): string {
  return process.env[key] || defaultValue;
}

export function loadConfig(): AppConfig {
  return {
    openai: {
      apiKey: getEnv('OPENAI_API_KEY'),
      model: getEnv('OPENAI_MODEL', 'gpt-4'),
    },
    server: {
      port: parseInt(getEnv('PORT', '3000'), 10),
      env: getEnv('NODE_ENV', 'development'),
    },
    database: {
      path: getEnv('DATABASE_PATH', path.join(process.cwd(), 'data', 'influencer.db')),
    },
    instagram: {
      accessToken: getEnv('INSTAGRAM_ACCESS_TOKEN'),
      businessAccountId: getEnv('INSTAGRAM_BUSINESS_ACCOUNT_ID'),
    },
    youtube: {
      apiKey: getEnv('YOUTUBE_API_KEY'),
      channelId: getEnv('YOUTUBE_CHANNEL_ID'),
    },
    tiktok: {
      accessToken: getEnv('TIKTOK_ACCESS_TOKEN'),
    },
    googleSheets: {
      credentialsPath: getEnv('GOOGLE_SHEETS_CREDENTIALS_PATH'),
      spreadsheetId: getEnv('GOOGLE_SHEETS_SPREADSHEET_ID'),
    },
    scheduling: {
      dailyContentCron: getEnv('DAILY_CONTENT_CRON', '0 8 * * *'),
      engagementCheckCron: getEnv('ENGAGEMENT_CHECK_CRON', '*/30 * * * *'),
    },
    logging: {
      level: getEnv('LOG_LEVEL', 'info'),
      file: getEnv('LOG_FILE', path.join(process.cwd(), 'logs', 'agent.log')),
    },
  };
}

export const config = loadConfig();
