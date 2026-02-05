import { useEffect, useState } from 'react';
import { useSocket } from './SocketProvider.jsx';
import '../styles/notification.css';

export default function Notification() {
  const socket = useSocket();
  const [messages, setMessages] = useState([]);

  useEffect(() => {
    if (!socket) return;

    function onNotification(data) {
      const id = Date.now() + Math.random();
      setMessages((prev) => [...prev, { id, text: data.message }]);
      setTimeout(() => {
        setMessages((prev) => prev.filter((m) => m.id !== id));
      }, 3500);
    }

    socket.on('show_notification', onNotification);
    return () => socket.off('show_notification', onNotification);
  }, [socket]);

  return (
    <div className="notification-container">
      {messages.map((msg) => (
        <div key={msg.id} className="notification">
          {msg.text}
        </div>
      ))}
    </div>
  );
}
