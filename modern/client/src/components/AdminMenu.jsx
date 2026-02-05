import { useState } from 'react';
import { useSocket } from './SocketProvider.jsx';

export default function AdminMenu() {
  const socket = useSocket();
  const [showPassword, setShowPassword] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const [password, setPassword] = useState('');

  function submitPassword() {
    if (!socket) return;
    socket.emit('verify_password', { password });
    socket.once('password_verification', (data) => {
      if (data.success) {
        setShowPassword(false);
        setShowMenu(true);
        setPassword('');
      } else {
        alert('Incorrect password');
      }
    });
  }

  function emitRound(num) {
    socket?.emit('begin_round', num);
  }

  function handleAdjustFailures() {
    const val = prompt('Enter the new value for collective failures:');
    if (val !== null) {
      socket?.emit('adjust_failures', { failures: parseInt(val, 10) });
    }
  }

  return (
    <>
      <button
        className="admin-menu-button"
        onClick={() => setShowPassword(true)}
      >
        Admin Menu
      </button>

      {showPassword && (
        <div className="password-prompt" style={{ display: 'flex' }}>
          <input
            type="password"
            placeholder="Enter Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && submitPassword()}
          />
          <button onClick={submitPassword}>Submit</button>
          <button
            id="closePasswordPromptButton"
            onClick={() => {
              setShowPassword(false);
              setPassword('');
            }}
          >
            X
          </button>
        </div>
      )}

      {showMenu && (
        <div className="admin-menu" style={{ display: 'flex' }}>
          <div className="admin-menu-grid">
            {[1, 2, 3, 4, 5].map((n) => (
              <button key={n} className="begin-round-button" onClick={() => emitRound(n)}>
                Begin Round {n}
              </button>
            ))}
            <button className="begin-round-button" onClick={() => socket?.emit('submit_agreement')}>
              Submit Agreement
            </button>
            <button className="pause-button" onClick={() => socket?.emit('toggle_pause')}>
              Pause
            </button>
            <button
              className="begin-round-button"
              onClick={() => {
                if (confirm('Are you sure you want to reset all scores? This cannot be undone.')) {
                  socket?.emit('reset_scores');
                }
              }}
            >
              Reset Scores
            </button>
            <button className="begin-round-button" onClick={() => socket?.emit('exit_round')}>
              Exit Round
            </button>
            <button className="begin-round-button" onClick={handleAdjustFailures}>
              Adjust Failures
            </button>
          </div>
          <button className="close-admin-menu-button" onClick={() => setShowMenu(false)}>
            X
          </button>
        </div>
      )}
    </>
  );
}
