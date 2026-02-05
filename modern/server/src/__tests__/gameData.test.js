import { describe, it, expect } from 'vitest';
import {
  STATE_KEYS,
  STATE_NAMES,
  ROUND_TOPICS,
  TOPIC_NAMES,
  ROUND_PHASES,
  ADMIN_PASSWORD,
  BLURBS,
} from '../gameData.js';

describe('gameData constants', () => {
  it('has 6 state keys', () => {
    expect(STATE_KEYS).toHaveLength(6);
    expect(STATE_KEYS).toEqual(['ny', 'ma', 'ga', 'sc', 'pa', 'va']);
  });

  it('has 6 state names matching keys order', () => {
    expect(STATE_NAMES).toHaveLength(6);
    expect(STATE_NAMES[0]).toBe('New York');
    expect(STATE_NAMES[5]).toBe('Virginia');
  });

  it('has 5 round topics', () => {
    expect(ROUND_TOPICS).toHaveLength(5);
    expect(ROUND_TOPICS[0]).toContain('presidential election');
  });

  it('has 5 topic names', () => {
    expect(TOPIC_NAMES).toHaveLength(5);
    expect(TOPIC_NAMES[0]).toContain('Pop Vote');
  });

  it('has 3 round phases with correct structure', () => {
    expect(ROUND_PHASES).toHaveLength(3);
    expect(ROUND_PHASES[0]).toEqual({ name: 'Team Thinking Time', duration: 120 });
    expect(ROUND_PHASES[1]).toEqual({ name: 'Discuss & Draft Agreement', duration: 300 });
    expect(ROUND_PHASES[2]).toEqual({ name: 'Final Decisions', duration: 45 });
  });

  it('has admin password set', () => {
    expect(ADMIN_PASSWORD).toBe('Econ');
  });

  it('has 6 blurbs matching the 6 states', () => {
    expect(BLURBS).toHaveLength(6);
    expect(BLURBS[0]).toContain('New York');
    expect(BLURBS[1]).toContain('Massachusetts');
    expect(BLURBS[2]).toContain('Georgia');
    expect(BLURBS[3]).toContain('South Carolina');
    expect(BLURBS[4]).toContain('Pennsylvania');
    expect(BLURBS[5]).toContain('Virginia');
  });
});
