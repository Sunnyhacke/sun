import { PersonalityEngine } from './personality-engine';
import { initializeDatabase, closeDatabase } from '../../core/database';

describe('PersonalityEngine', () => {
  let engine: PersonalityEngine;

  beforeAll(() => {
    process.env.DATABASE_PATH = ':memory:';
    initializeDatabase();
    engine = new PersonalityEngine();
  });

  afterAll(() => {
    closeDatabase();
  });

  it('should create a profile', async () => {
    const profile = await engine.createProfile({
      niche: 'Tech & AI Lifestyle',
      tone: 'witty',
      platforms: ['instagram', 'tiktok'],
    });

    expect(profile).toBeDefined();
    expect(profile.id).toBeDefined();
    expect(profile.name).toBeDefined();
    expect(profile.niche).toBeDefined();
    expect(profile.bio).toBeDefined();
    expect(profile.brandVoice).toBeDefined();
    expect(profile.visualIdentity).toBeDefined();
  });

  it('should retrieve a profile by ID', async () => {
    const created = await engine.createProfile({
      niche: 'Fitness',
      tone: 'inspirational',
    });

    const retrieved = engine.getProfile(created.id);
    expect(retrieved).toBeDefined();
    expect(retrieved?.id).toBe(created.id);
    expect(retrieved?.name).toBe(created.name);
  });

  it('should list all profiles', async () => {
    const profiles = engine.listProfiles();
    expect(profiles.length).toBeGreaterThanOrEqual(2);
  });

  it('should delete a profile', async () => {
    const profile = await engine.createProfile({
      niche: 'Travel',
    });

    const deleted = engine.deleteProfile(profile.id);
    expect(deleted).toBe(true);

    const retrieved = engine.getProfile(profile.id);
    expect(retrieved).toBeNull();
  });

  it('should return null for non-existent profile', () => {
    const profile = engine.getProfile('non-existent-id');
    expect(profile).toBeNull();
  });
});
