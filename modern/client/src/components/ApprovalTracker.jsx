import { useEffect, useState } from 'react';
import { useSocket } from './SocketProvider.jsx';

const STATES = ['New York', 'Massachusetts', 'Georgia', 'South Carolina', 'Pennsylvania', 'Virginia'];
const STATE_KEYS = ['ny', 'ma', 'ga', 'sc', 'pa', 'va'];

export default function ApprovalTracker() {
  const socket = useSocket();
  const [approvals, setApprovals] = useState(Array(6).fill(false));

  useEffect(() => {
    if (!socket) return;

    function onApproval(data) {
      setApprovals(data.data);
    }

    socket.on('approval_granted', onApproval);
    socket.emit('request_approval_data');
    return () => socket.off('approval_granted', onApproval);
  }, [socket]);

  return (
    <div className="approval-tracker">
      <h3>Approval Tracker</h3>
      <div className="approval-progress-bar">
        {STATE_KEYS.map((key, idx) => (
          <div
            key={key}
            className={`approval-segment ${approvals[idx] ? 'approved' : 'pending'}`}
            style={{ width: `${100 / 6}%` }}
          >
            {STATES[idx]}: {approvals[idx] ? 'Approved' : 'Pending'}
          </div>
        ))}
      </div>
    </div>
  );
}
