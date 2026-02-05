import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import CongratulationsPage from '../pages/CongratulationsPage.jsx';
import { SocketProvider } from '../components/SocketProvider.jsx';

vi.mock('socket.io-client', () => ({
  io: () => ({
    on: vi.fn(),
    off: vi.fn(),
    emit: vi.fn(),
    disconnect: vi.fn(),
    once: vi.fn(),
  }),
}));

vi.mock('canvas-confetti', () => ({
  default: vi.fn(),
}));

function renderCongrats() {
  return render(
    <MemoryRouter>
      <SocketProvider>
        <CongratulationsPage />
      </SocketProvider>
    </MemoryRouter>
  );
}

describe('CongratulationsPage', () => {
  it('renders congratulations message by default', () => {
    renderCongrats();
    expect(screen.getByText('Congratulations!')).toBeInTheDocument();
  });

  it('renders results table header', () => {
    renderCongrats();
    expect(screen.getByText('Final Results')).toBeInTheDocument();
    expect(screen.getByText('State')).toBeInTheDocument();
    expect(screen.getByText('Round 1')).toBeInTheDocument();
    expect(screen.getByText('Round 5')).toBeInTheDocument();
  });

  it('renders champion message', () => {
    renderCongrats();
    expect(screen.getByText('Champion of the Game')).toBeInTheDocument();
  });

  it('renders trophy image by default', () => {
    renderCongrats();
    const img = screen.getByAltText('Trophy');
    expect(img).toBeInTheDocument();
    expect(img.src).toContain('trophy.png');
  });
});
