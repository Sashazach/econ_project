import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import StatePage from '../pages/StatePage.jsx';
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

function renderStatePage(stateKey) {
  return render(
    <MemoryRouter initialEntries={[`/${stateKey}`]}>
      <SocketProvider>
        <Routes>
          <Route path="/:stateKey" element={<StatePage />} />
        </Routes>
      </SocketProvider>
    </MemoryRouter>
  );
}

describe('StatePage', () => {
  it('renders New York page', () => {
    renderStatePage('ny');
    expect(screen.getByText('New York')).toBeInTheDocument();
  });

  it('renders Massachusetts page', () => {
    renderStatePage('ma');
    expect(screen.getByText('Massachusetts')).toBeInTheDocument();
  });

  it('renders Georgia page with blurb', () => {
    renderStatePage('ga');
    expect(screen.getByText('Georgia')).toBeInTheDocument();
    expect(screen.getByText(/large-scale agriculture/)).toBeInTheDocument();
  });

  it('renders score table', () => {
    renderStatePage('ny');
    expect(screen.getByText('Total')).toBeInTheDocument();
  });

  it('renders approval tracker', () => {
    renderStatePage('ny');
    expect(screen.getByText('Approval Tracker')).toBeInTheDocument();
  });

  it('renders agreement textarea', () => {
    renderStatePage('ny');
    expect(screen.getByPlaceholderText('Begin drafting your agreement here')).toBeInTheDocument();
  });

  it('renders approve button', () => {
    renderStatePage('ny');
    expect(screen.getByText('Approve')).toBeInTheDocument();
  });

  it('renders all state columns in score table', () => {
    renderStatePage('pa');
    expect(screen.getByText('ny')).toBeInTheDocument();
    expect(screen.getByText('ma')).toBeInTheDocument();
    expect(screen.getByText('ga')).toBeInTheDocument();
    expect(screen.getByText('sc')).toBeInTheDocument();
    expect(screen.getByText('pa')).toBeInTheDocument();
    expect(screen.getByText('va')).toBeInTheDocument();
  });
});
