import { Routes, Route } from 'react-router-dom';
import { SocketProvider } from './components/SocketProvider.jsx';
import HomePage from './pages/HomePage.jsx';
import StatePage from './pages/StatePage.jsx';
import CongratulationsPage from './pages/CongratulationsPage.jsx';

export default function App() {
  return (
    <SocketProvider>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/:stateKey" element={<StatePage />} />
        <Route path="/congratulations" element={<CongratulationsPage />} />
      </Routes>
    </SocketProvider>
  );
}
