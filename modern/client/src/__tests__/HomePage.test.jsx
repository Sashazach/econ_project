import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import HomePage from '../pages/HomePage.jsx';

vi.mock('socket.io-client', () => ({
  io: () => ({
    on: vi.fn(),
    off: vi.fn(),
    emit: vi.fn(),
    disconnect: vi.fn(),
    once: vi.fn(),
  }),
}));

// Wrap in SocketProvider context
import { SocketProvider } from '../components/SocketProvider.jsx';

function renderWithProviders(ui) {
  return render(
    <MemoryRouter>
      <SocketProvider>{ui}</SocketProvider>
    </MemoryRouter>
  );
}

describe('HomePage', () => {
  it('renders the game title', () => {
    renderWithProviders(<HomePage />);
    expect(screen.getByText('Econ Game: Constitution Compromise')).toBeInTheDocument();
  });

  it('renders all 6 state buttons', () => {
    renderWithProviders(<HomePage />);
    expect(screen.getByText('New York')).toBeInTheDocument();
    expect(screen.getByText('Massachusetts')).toBeInTheDocument();
    expect(screen.getByText('Pennsylvania')).toBeInTheDocument();
    expect(screen.getByText('Virginia')).toBeInTheDocument();
    expect(screen.getByText('S. Carolina')).toBeInTheDocument();
    expect(screen.getByText('Georgia')).toBeInTheDocument();
  });

  it('renders the admin menu button', () => {
    renderWithProviders(<HomePage />);
    expect(screen.getByText('Admin Menu')).toBeInTheDocument();
  });

  it('renders the game description', () => {
    renderWithProviders(<HomePage />);
    expect(screen.getByText(/Constitutional Convention/)).toBeInTheDocument();
  });

  it('renders state images', () => {
    renderWithProviders(<HomePage />);
    const images = screen.getAllByRole('img');
    expect(images.length).toBe(6);
  });
});
