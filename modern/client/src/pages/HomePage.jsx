import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSocket } from '../components/SocketProvider.jsx';
import RoundInfo from '../components/RoundInfo.jsx';
import AdminMenu from '../components/AdminMenu.jsx';
import Notification from '../components/Notification.jsx';
import '../styles/home.css';

const STATES = [
  { key: 'ny', name: 'New York', image: '/images/New_York.png' },
  { key: 'ma', name: 'Massachusetts', image: '/images/Massachussetts.png' },
  { key: 'pa', name: 'Pennsylvania', image: '/images/Pennsylvania.png' },
  { key: 'va', name: 'Virginia', image: '/images/Virginia.png' },
  { key: 'sc', name: 'S. Carolina', fullName: 'South Carolina', image: '/images/South_Carolina.png' },
  { key: 'ga', name: 'Georgia', image: '/images/Georgia.png' },
];

export default function HomePage() {
  const socket = useSocket();
  const navigate = useNavigate();

  useEffect(() => {
    if (!socket) return;
    function onRedirect(data) {
      navigate(data.url);
    }
    socket.on('redirect', onRedirect);
    return () => socket.off('redirect', onRedirect);
  }, [socket, navigate]);

  return (
    <div className="home-page">
      <Notification />
      <RoundInfo />
      <h1 className="title">Econ Game: Constitution Compromise</h1>
      <p className="container1">
        Its 1787; 2-7 delegates from each of the 13 colonies are meeting at a privately held convention
        in Philadelphia known as the Constitutional Convention. The purpose of this meeting is to create a
        new system of government for the US by drafting a constitution. Groups of 2 people from this class
        will each represent a state. Because of different demographics - population, slave count, access to
        certain materials - the states have differing opinions regarding each policy. The goal of this
        convention is to eventually compromise on 5 key policies: representation, slaves' right to vote,
        taxation, trade regulation, and slavery. A description of your state's condition coming into this
        meeting is outlined in a blurb. Based on your description, you need to decide on your preferences
        regarding these policies. Of course, there will be disagreement. In order to create a constitution
        beneficial to the greater United States, you will need to find compromises. In order for a policy to
        be passed, everyone needs to agree on the compromise. Some states may benefit more than others
        regarding certain policies; these states will gain more points. At the end of the game, if a
        constitution is not decided on, everyone will receive a collective failure. If everyone does decide
        on a constitution, the states that benefit the most will win.
      </p>

      <div className="buttons-container">
        {STATES.map((s) => (
          <div key={s.key} className="state-button" onClick={() => navigate(`/${s.key}`)}>
            <img src={s.image} alt={s.fullName || s.name} className="state-image" />
            <button>{s.name}</button>
          </div>
        ))}
      </div>

      <AdminMenu />
    </div>
  );
}
