import { STATE_KEYS, STATE_NAMES, ROUND_PHASES, ROUND_TOPICS, TOPIC_NAMES } from './gameData.js';

export function createGameState() {
  return {
    stateApprovals: Array(6).fill(false),
    roundIndex: 0,
    collectiveFailures: 0,
    data: Array.from({ length: 5 }, () => Array(6).fill(0)),
    currentText: ' ',
    currentPhase: 'Waiting for round to start.',
    timeRemaining: 0,
    roundRunning: false,
    paused: false,
    _roundTimer: null,
  };
}

export function resetScores(state) {
  state.data = Array.from({ length: 5 }, () => Array(6).fill(0));
}

export function resetApprovals(state) {
  state.stateApprovals = Array(6).fill(false);
}

export function getHighestTotalIndices(data) {
  const totals = data[0].map((_, colIdx) =>
    data.reduce((sum, row) => sum + row[colIdx], 0)
  );
  const max = Math.max(...totals);
  if (max === 0) return [];
  return totals.reduce((acc, val, idx) => (val === max ? [...acc, idx] : acc), []);
}

export function formatWinnerNames(indices) {
  if (!indices.length) return '';
  const names = indices.map((i) => STATE_NAMES[i]);
  if (names.length === 1) return names[0];
  return names.slice(0, -1).join(', ') + ' and ' + names[names.length - 1];
}

export function getCongratsData(state) {
  const formatted = {};
  STATE_NAMES.forEach((name, i) => {
    formatted[name] = {};
    for (let r = 0; r < 5; r++) {
      formatted[name][r + 1] = state.data[r][i];
    }
  });

  const winnerIndices = getHighestTotalIndices(state.data);
  const result = state.collectiveFailures >= 2 ? 'collective_failure' : 'win';

  return {
    gameData: formatted,
    winner: formatWinnerNames(winnerIndices),
    result,
  };
}

export function startRound(state, roundNum, io) {
  const roundIndex = roundNum - 1;
  state.roundIndex = roundIndex;
  state.roundRunning = true;
  state.paused = false;
  resetApprovals(state);

  let phaseIdx = 0;

  function runPhase() {
    if (phaseIdx >= ROUND_PHASES.length || !state.roundRunning) {
      if (state.roundRunning) {
        endRound(state, io);
      }
      return;
    }

    const phase = ROUND_PHASES[phaseIdx];
    state.currentPhase = phase.name;
    state.timeRemaining = phase.duration;

    io.emit('phase_update', {
      phase: state.currentPhase,
      time_remaining: state.timeRemaining,
    });

    function tick() {
      if (!state.roundRunning) return;

      if (!state.paused) {
        state.timeRemaining -= 1;
        io.emit('phase_update', {
          phase: state.currentPhase,
          time_remaining: state.timeRemaining,
        });

        if (state.timeRemaining <= 0) {
          phaseIdx++;
          runPhase();
          return;
        }
      }

      state._roundTimer = setTimeout(tick, 1000);
    }

    state._roundTimer = setTimeout(tick, 1000);
  }

  runPhase();
}

export function endRound(state, io, mode = 'normal') {
  if (mode !== 'normal') {
    state.collectiveFailures += 1;
    if (state.collectiveFailures >= 2) {
      io.emit('show_notification', {
        message: 'Two rounds have been inconclusive. Redirecting to the congratulations screen...',
      });
      io.emit('redirect', { url: '/congratulations' });
      return;
    }
  }

  if (state._roundTimer) {
    clearTimeout(state._roundTimer);
    state._roundTimer = null;
  }

  state.roundRunning = false;
  state.currentPhase = 'Round Ended.';
  state.timeRemaining = 0;

  io.emit('phase_update', {
    phase: state.currentPhase,
    time_remaining: state.timeRemaining,
  });

  state.currentText = ' ';
  io.emit('text_update', { text: state.currentText });
  resetApprovals(state);
  io.emit('approval_granted', { data: state.stateApprovals });
}
