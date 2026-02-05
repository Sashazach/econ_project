import { useEffect, useState } from 'react';
import { useSocket } from './SocketProvider.jsx';

export default function RoundInfo() {
  const socket = useSocket();
  const [phase, setPhase] = useState('Waiting for round to start.');
  const [timeRemaining, setTimeRemaining] = useState(0);
  const [topic, setTopic] = useState('Loading topic...');

  useEffect(() => {
    if (!socket) return;

    function onPhase(data) {
      setPhase(data.phase);
      setTimeRemaining(data.time_remaining);
    }
    function onTopic(data) {
      setTopic(data.topic);
    }

    socket.on('phase_update', onPhase);
    socket.on('topic_update', onTopic);
    socket.emit('request_phase_update');
    socket.emit('request_topic_update');

    return () => {
      socket.off('phase_update', onPhase);
      socket.off('topic_update', onTopic);
    };
  }, [socket]);

  const minutes = String(Math.floor(timeRemaining / 60)).padStart(2, '0');
  const seconds = String(timeRemaining % 60).padStart(2, '0');

  return (
    <>
      <div className="topic-info">
        <span>{topic}</span>
      </div>
      <div className="round-info">
        <span>{phase}</span>
        <span>{minutes}:{seconds}</span>
      </div>
    </>
  );
}
