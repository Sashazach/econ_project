import { useEffect, useState } from 'react';
import { useSocket } from './SocketProvider.jsx';

const STATE_KEYS = ['ny', 'ma', 'ga', 'sc', 'pa', 'va'];

export default function ScoreTable() {
  const socket = useSocket();
  const [data, setData] = useState(Array.from({ length: 5 }, () => Array(6).fill(0)));

  useEffect(() => {
    if (!socket) return;

    function onData(msg) {
      if (msg.data) setData(msg.data);
    }

    socket.on('data_update', onData);
    return () => socket.off('data_update', onData);
  }, [socket]);

  const totals = data[0].map((_, colIdx) =>
    data.reduce((sum, row) => sum + row[colIdx], 0)
  );
  const maxTotal = Math.max(...totals);

  return (
    <table className="score-table">
      <thead>
        <tr>
          <th></th>
          {STATE_KEYS.map((key) => (
            <th key={key}>{key}</th>
          ))}
        </tr>
      </thead>
      <tbody>
        {data.map((row, rIdx) => (
          <tr key={rIdx}>
            <th>R{rIdx + 1}</th>
            {row.map((val, cIdx) => (
              <td key={cIdx}>{val}</td>
            ))}
          </tr>
        ))}
        <tr className="totals-row">
          <th>Total</th>
          {totals.map((total, idx) => (
            <td key={idx} className={total === maxTotal && total > 0 ? 'highest-total' : ''}>
              {total}
            </td>
          ))}
        </tr>
      </tbody>
    </table>
  );
}
