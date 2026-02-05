import { useEffect, useState } from 'react';
import confetti from 'canvas-confetti';
import { useSocket } from '../components/SocketProvider.jsx';
import '../styles/congratulations.css';

const STATES = ['New York', 'Massachusetts', 'Georgia', 'South Carolina', 'Pennsylvania', 'Virginia'];
const COLORS = ['#FF6B6B', '#4ECDC4', '#FFD93D', '#FF8C42', '#6C5CE7', '#A8E6CF', '#FDFFAB', '#FF99C8'];

export default function CongratulationsPage() {
  const socket = useSocket();
  const [gameData, setGameData] = useState(null);
  const [winner, setWinner] = useState('');
  const [result, setResult] = useState('win');

  useEffect(() => {
    // Initial burst
    confetti({ particleCount: 150, spread: 100, colors: COLORS, origin: { y: 0.6 } });

    // Continuous confetti
    let animId;
    function frame() {
      confetti({ particleCount: 3, angle: 60, spread: 55, origin: { x: 0 }, colors: COLORS });
      confetti({ particleCount: 3, angle: 120, spread: 55, origin: { x: 1 }, colors: COLORS });
      animId = requestAnimationFrame(frame);
    }
    animId = requestAnimationFrame(frame);

    return () => cancelAnimationFrame(animId);
  }, []);

  useEffect(() => {
    if (!socket) return;

    socket.emit('request_congrats_data');
    function onData(data) {
      setResult(data.result);
      setWinner(data.winner);
      setGameData(data.gameData);
    }
    socket.on('congrats_data', onData);
    return () => socket.off('congrats_data', onData);
  }, [socket]);

  const isFailure = result === 'collective_failure';

  return (
    <div className="confetti-container">
      <div className="congrats-content">
        <div className="congrats-wrapper">
          <div className="winner-card">
            <h1 className={isFailure ? 'failure-message' : ''}>
              {isFailure ? 'Complete Failure!' : 'Congratulations!'}
            </h1>
            <div className="winner-details">
              <img
                src={isFailure ? '/images/game-over.png' : '/images/trophy.png'}
                alt={isFailure ? 'Game Over' : 'Trophy'}
                className="trophy-image"
              />
              <p className="winner-message">Champion of the Game</p>
              <p className="winner-name">
                Winner(s): <span id="winnerName">{isFailure ? 'Nobody' : winner}</span>
              </p>
            </div>
          </div>

          <div className="results-table">
            <h2>Final Results</h2>
            <table>
              <thead>
                <tr>
                  <th>State</th>
                  <th>Round 1</th>
                  <th>Round 2</th>
                  <th>Round 3</th>
                  <th>Round 4</th>
                  <th>Round 5</th>
                  <th>Total</th>
                </tr>
              </thead>
              <tbody>
                {gameData &&
                  STATES.map((state) => {
                    const rounds = gameData[state] || {};
                    let total = 0;
                    const cells = [];
                    for (let r = 1; r <= 5; r++) {
                      const val = rounds[r] || 0;
                      total += val;
                      cells.push(<td key={r}>{val}</td>);
                    }
                    const isWinner = winner && winner.includes(state);
                    return (
                      <tr key={state} className={isWinner ? 'winner-row' : ''}>
                        <td>{state}</td>
                        {cells}
                        <td className="total-column">{total}</td>
                      </tr>
                    );
                  })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
