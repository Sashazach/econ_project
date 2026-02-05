import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import App from '../App.jsx';

// Mock socket.io-client
vi.mock('socket.io-client', () => ({
  io: () => ({
    on: vi.fn(),
    off: vi.fn(),
    emit: vi.fn(),
    disconnect: vi.fn(),
    once: vi.fn(),
  }),
}));

describe('App', () => {
  it('renders home page at root route', () => {
    render(
      <MemoryRouter initialEntries={['/']}>
        <App />
      </MemoryRouter>
    );
    expect(screen.getByText('Econ Game: Constitution Compromise')).toBeInTheDocument();
  });

  it('renders state page for valid state key', () => {
    render(
      <MemoryRouter initialEntries={['/ny']}>
        <App />
      </MemoryRouter>
    );
    expect(screen.getByText('New York')).toBeInTheDocument();
  });

  it('renders congratulations page', () => {
    render(
      <MemoryRouter initialEntries={['/congratulations']}>
        <App />
      </MemoryRouter>
    );
    expect(screen.getByText('Congratulations!')).toBeInTheDocument();
  });
});
