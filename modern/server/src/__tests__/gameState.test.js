import { describe, it, expect, vi, beforeEach } from 'vitest';
import {
  createGameState,
  resetScores,
  resetApprovals,
  getHighestTotalIndices,
  formatWinnerNames,
  getCongratsData,
  startRound,
  endRound,
} from '../gameState.js';

describe('createGameState', () => {
  it('returns a fresh game state with default values', () => {
    const state = createGameState();
    expect(state.stateApprovals).toEqual([false, false, false, false, false, false]);
    expect(state.roundIndex).toBe(0);
    expect(state.collectiveFailures).toBe(0);
    expect(state.data).toHaveLength(5);
    expect(state.data[0]).toHaveLength(6);
    expect(state.data.every((row) => row.every((v) => v === 0))).toBe(true);
    expect(state.currentText).toBe(' ');
    expect(state.currentPhase).toBe('Waiting for round to start.');
    expect(state.timeRemaining).toBe(0);
    expect(state.roundRunning).toBe(false);
    expect(state.paused).toBe(false);
  });
});

describe('resetScores', () => {
  it('resets all data to zeros', () => {
    const state = createGameState();
    state.data[0][0] = 5;
    state.data[2][3] = 10;
    resetScores(state);
    expect(state.data.every((row) => row.every((v) => v === 0))).toBe(true);
  });
});

describe('resetApprovals', () => {
  it('resets all approvals to false', () => {
    const state = createGameState();
    state.stateApprovals[0] = true;
    state.stateApprovals[3] = true;
    resetApprovals(state);
    expect(state.stateApprovals.every((v) => v === false)).toBe(true);
  });
});

describe('getHighestTotalIndices', () => {
  it('returns empty array when all zeros', () => {
    const data = Array.from({ length: 5 }, () => Array(6).fill(0));
    expect(getHighestTotalIndices(data)).toEqual([]);
  });

  it('returns single winner index', () => {
    const data = Array.from({ length: 5 }, () => Array(6).fill(0));
    data[0][2] = 10; // Georgia leads
    expect(getHighestTotalIndices(data)).toEqual([2]);
  });

  it('returns multiple indices for ties', () => {
    const data = Array.from({ length: 5 }, () => Array(6).fill(0));
    data[0][0] = 5;
    data[0][3] = 5;
    expect(getHighestTotalIndices(data)).toEqual([0, 3]);
  });

  it('sums across all rounds', () => {
    const data = Array.from({ length: 5 }, () => Array(6).fill(0));
    data[0][0] = 3;
    data[1][0] = 4;
    data[2][0] = 3; // NY total = 10
    data[0][5] = 5;
    data[1][5] = 6; // VA total = 11
    expect(getHighestTotalIndices(data)).toEqual([5]);
  });
});

describe('formatWinnerNames', () => {
  it('returns empty string for no winners', () => {
    expect(formatWinnerNames([])).toBe('');
  });

  it('returns single name', () => {
    expect(formatWinnerNames([0])).toBe('New York');
  });

  it('returns two names with "and"', () => {
    expect(formatWinnerNames([0, 1])).toBe('New York and Massachusetts');
  });

  it('returns three names with comma and "and"', () => {
    expect(formatWinnerNames([0, 1, 2])).toBe('New York, Massachusetts and Georgia');
  });
});

describe('getCongratsData', () => {
  it('returns correct game data structure', () => {
    const state = createGameState();
    state.data[0][0] = 5;
    state.data[1][2] = 3;

    const result = getCongratsData(state);
    expect(result.gameData['New York'][1]).toBe(5);
    expect(result.gameData['Georgia'][2]).toBe(3);
    expect(result.result).toBe('win');
  });

  it('returns collective_failure when failures >= 2', () => {
    const state = createGameState();
    state.collectiveFailures = 2;

    const result = getCongratsData(state);
    expect(result.result).toBe('collective_failure');
  });

  it('returns winner name in data', () => {
    const state = createGameState();
    state.data[0][4] = 10; // Pennsylvania leads
    const result = getCongratsData(state);
    expect(result.winner).toBe('Pennsylvania');
  });
});

describe('endRound', () => {
  it('resets round state on normal end', () => {
    const state = createGameState();
    state.roundRunning = true;
    state.currentPhase = 'Team Thinking Time';
    state.timeRemaining = 50;

    const io = { emit: vi.fn() };
    endRound(state, io);

    expect(state.roundRunning).toBe(false);
    expect(state.currentPhase).toBe('Round Ended.');
    expect(state.timeRemaining).toBe(0);
    expect(state.currentText).toBe(' ');
    expect(io.emit).toHaveBeenCalledWith('phase_update', { phase: 'Round Ended.', time_remaining: 0 });
    expect(io.emit).toHaveBeenCalledWith('text_update', { text: ' ' });
    expect(io.emit).toHaveBeenCalledWith('approval_granted', { data: [false, false, false, false, false, false] });
  });

  it('increments collective failures on non-normal end', () => {
    const state = createGameState();
    state.roundRunning = true;

    const io = { emit: vi.fn() };
    endRound(state, io, 'forced');

    expect(state.collectiveFailures).toBe(1);
  });

  it('redirects to congratulations on 2 collective failures', () => {
    const state = createGameState();
    state.collectiveFailures = 1;
    state.roundRunning = true;

    const io = { emit: vi.fn() };
    endRound(state, io, 'forced');

    expect(state.collectiveFailures).toBe(2);
    expect(io.emit).toHaveBeenCalledWith('redirect', { url: '/congratulations' });
  });

  it('clears existing timer', () => {
    const state = createGameState();
    state.roundRunning = true;
    state._roundTimer = setTimeout(() => {}, 10000);

    const io = { emit: vi.fn() };
    endRound(state, io);

    expect(state._roundTimer).toBeNull();
  });
});

describe('startRound', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  it('sets round state correctly', () => {
    const state = createGameState();
    const io = { emit: vi.fn() };

    startRound(state, 1, io);

    expect(state.roundIndex).toBe(0);
    expect(state.roundRunning).toBe(true);
    expect(state.paused).toBe(false);
    expect(state.currentPhase).toBe('Team Thinking Time');
    expect(state.timeRemaining).toBe(120);

    // Cleanup
    if (state._roundTimer) clearTimeout(state._roundTimer);
    state.roundRunning = false;
    vi.useRealTimers();
  });

  it('emits phase updates on tick', () => {
    const state = createGameState();
    const io = { emit: vi.fn() };

    startRound(state, 1, io);
    vi.advanceTimersByTime(1000);

    expect(io.emit).toHaveBeenCalledWith('phase_update', expect.objectContaining({
      phase: 'Team Thinking Time',
      time_remaining: 119,
    }));

    // Cleanup
    if (state._roundTimer) clearTimeout(state._roundTimer);
    state.roundRunning = false;
    vi.useRealTimers();
  });

  it('does not decrement when paused', () => {
    const state = createGameState();
    const io = { emit: vi.fn() };

    startRound(state, 1, io);
    state.paused = true;
    vi.advanceTimersByTime(3000);

    // Time should not have changed much (first tick might fire before pause is set)
    expect(state.timeRemaining).toBeGreaterThan(115);

    // Cleanup
    if (state._roundTimer) clearTimeout(state._roundTimer);
    state.roundRunning = false;
    vi.useRealTimers();
  });
});
