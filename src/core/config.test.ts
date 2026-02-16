import { loadConfig } from './config';

describe('Config', () => {
  it('should load default configuration', () => {
    const config = loadConfig();

    expect(config.server.port).toBe(3000);
    expect(config.server.env).toBe('development');
    expect(config.openai.model).toBe('gpt-4');
    expect(config.scheduling.dailyContentCron).toBe('0 8 * * *');
    expect(config.logging.level).toBe('info');
  });

  it('should have database path configured', () => {
    const config = loadConfig();
    expect(config.database.path).toContain('influencer.db');
  });

  it('should have all required config sections', () => {
    const config = loadConfig();

    expect(config).toHaveProperty('openai');
    expect(config).toHaveProperty('server');
    expect(config).toHaveProperty('database');
    expect(config).toHaveProperty('instagram');
    expect(config).toHaveProperty('youtube');
    expect(config).toHaveProperty('tiktok');
    expect(config).toHaveProperty('googleSheets');
    expect(config).toHaveProperty('scheduling');
    expect(config).toHaveProperty('logging');
  });
});

describe('Types', () => {
  it('should export all required types', () => {
    // This test verifies the types module compiles correctly
    const types = require('./types');
    expect(types).toBeDefined();
  });
});
