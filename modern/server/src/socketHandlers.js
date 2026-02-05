import {
  STATE_NAMES,
  STATE_KEYS,
  TOPIC_NAMES,
  ROUND_TOPICS,
  ADMIN_PASSWORD,
} from './gameData.js';
import {
  resetScores,
  resetApprovals,
  startRound,
  endRound,
  getCongratsData,
} from './gameState.js';
import { analyzeAgreement } from './ai.js';

export function registerSocketHandlers(io, state) {
  io.on('connection', (socket) => {
    // Send current state to new client
    socket.emit('text_update', { text: state.currentText });
    socket.emit('phase_update', {
      phase: state.currentPhase,
      time_remaining: state.timeRemaining,
    });
    socket.emit('data_update', { data: state.data });

    socket.on('request_phase_update', () => {
      socket.emit('phase_update', {
        phase: state.currentPhase,
        time_remaining: state.timeRemaining,
      });
    });

    socket.on('request_approval_data', () => {
      socket.emit('approval_granted', { data: state.stateApprovals });
    });

    socket.on('request_topic_update', () => {
      if (state.roundIndex < TOPIC_NAMES.length) {
        socket.emit('topic_update', { topic: TOPIC_NAMES[state.roundIndex] });
      } else {
        socket.emit('topic_update', { topic: 'No topic available' });
      }
    });

    socket.on('text_update', (payload) => {
      state.currentText = payload.text || '';
      socket.broadcast.emit('text_update', payload);
      resetApprovals(state);
      io.emit('approval_granted', { data: state.stateApprovals });
    });

    socket.on('approval_granted', (stateIndex) => {
      if (!state.roundRunning) return;
      state.stateApprovals[parseInt(stateIndex, 10)] = true;
      io.emit('approval_granted', { data: state.stateApprovals });

      if (state.stateApprovals.filter(Boolean).length >= 5) {
        resetApprovals(state);
        handleSubmitAgreement(io, state);
      }
    });

    socket.on('begin_round', (round) => {
      io.emit('show_notification', { message: `Round ${round} has started.` });
      const roundIndex = round - 1;
      io.emit('topic_update', { topic: TOPIC_NAMES[roundIndex] });

      if (!state.roundRunning) {
        startRound(state, round, io);
        io.emit('phase_update', { phase: 'Round Started.', time_remaining: 0 });
      } else {
        socket.emit('phase_update', {
          phase: 'Round is already running.',
          time_remaining: state.timeRemaining,
        });
      }
    });

    socket.on('toggle_pause', () => {
      state.paused = !state.paused;
      io.emit('phase_update', {
        phase: state.paused ? 'Paused' : state.currentPhase,
        time_remaining: state.timeRemaining,
      });
    });

    socket.on('verify_password', (payload) => {
      const password = payload.password || '';
      socket.emit('password_verification', { success: password === ADMIN_PASSWORD });
    });

    socket.on('submit_agreement', () => {
      handleSubmitAgreement(io, state);
    });

    socket.on('reset_scores', () => {
      resetScores(state);
      io.emit('data_update', { data: state.data });
      io.emit('show_notification', { message: 'Scores have been reset.' });
    });

    socket.on('exit_round', () => {
      io.emit('show_notification', { message: 'The current round has been exited.' });
      endRound(state, io, 'exited by force');
    });

    socket.on('adjust_failures', (payload) => {
      const newFailures = payload.failures;
      if (typeof newFailures === 'number' && newFailures >= 0) {
        state.collectiveFailures = newFailures;
        io.emit('show_notification', {
          message: `Collective failures adjusted to ${state.collectiveFailures}.`,
        });
      } else {
        io.emit('show_notification', { message: 'Invalid value for collective failures.' });
      }

      if (state.collectiveFailures >= 2) {
        io.emit('show_notification', {
          message: 'Two rounds have been inconclusive. Redirecting to the congratulations screen...',
        });
        io.emit('redirect', { url: '/congratulations' });
      }
    });

    socket.on('request_congrats_data', () => {
      socket.emit('congrats_data', getCongratsData(state));
    });
  });
}

async function handleSubmitAgreement(io, state) {
  if (!state.currentText || state.currentText.trim() === '') {
    io.emit('show_notification', { message: 'Error: Agreement text cannot be empty!' });
    return;
  }

  io.emit('show_notification', { message: 'Agreement submitted. Analyzing...' });

  try {
    const points = await analyzeAgreement(
      ROUND_TOPICS[state.roundIndex],
      state.currentText
    );

    if (points.length !== 6) {
      io.emit('show_notification', {
        message: 'Error: Invalid points received from analysis.',
      });
      return;
    }

    io.emit('show_notification', { message: 'Agreement evaluated. Updating scores...' });

    for (let i = 0; i < points.length; i++) {
      state.data[state.roundIndex][i] += points[i];
    }

    io.emit('data_update', { data: state.data });
    endRound(state, io);

    if (state.roundIndex === 4) {
      io.emit('show_notification', {
        message: 'Game over! Redirecting to the congratulations screen...',
      });
      io.emit('redirect', { url: '/congratulations' });
    }
  } catch (err) {
    console.error('AI analysis error:', err);
    io.emit('show_notification', {
      message: 'Error analyzing agreement. Please try again.',
    });
  }
}
