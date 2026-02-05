import { useEffect, useState } from 'react';
import { useSocket } from './SocketProvider.jsx';

export default function AgreementBox({ stateIndex }) {
  const socket = useSocket();
  const [text, setText] = useState('');

  useEffect(() => {
    if (!socket) return;

    function onTextUpdate(data) {
      if (data.text !== undefined) setText(data.text);
    }

    socket.on('text_update', onTextUpdate);
    return () => socket.off('text_update', onTextUpdate);
  }, [socket]);

  function handleInput(e) {
    const val = e.target.value;
    setText(val);
    socket?.emit('text_update', { text: val });
  }

  function handleApprove() {
    socket?.emit('approval_granted', stateIndex);
  }

  return (
    <div className="agreement-box">
      <textarea
        className="agreement"
        placeholder="Begin drafting your agreement here"
        value={text}
        onChange={handleInput}
      />
      <button className="approveButton" onClick={handleApprove}>
        Approve
      </button>
    </div>
  );
}
