
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';

import EventsPage from './EventsPage';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

vi.mock('../services/api', () => ({
  default: {
    get: vi.fn(),
  },
}));

vi.mock('../context/AuthContext', () => ({
  useAuth: vi.fn(),
}));

const sampleEvents = [
  {
    id: '1',
    name: 'India AI Summit 2027',
    category: 'Technology',
    venue: 'Bangalore Convention Centre',
    dateTime: '2027-01-15T10:00:00.000Z',
    ticketPrice: 1200,
    seatsAvailable: 100,
  },
  {
    id: '2',
    name: 'Startup Business Expo',
    category: 'Business',
    venue: 'Mumbai Convention Centre',
    dateTime: '2027-02-15T10:00:00.000Z',
    ticketPrice: 800,
    seatsAvailable: 50,
  },
];

function renderEventsPage() {
  return render(
    <MemoryRouter>
      <EventsPage />
    </MemoryRouter>
  );
}

describe('EventsPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should show login message when user is not authenticated', () => {
    useAuth.mockReturnValue({
      isAuthenticated: false,
    });

    renderEventsPage();

    expect(
      screen.getByText('Discover your next experience.')
    ).toBeInTheDocument();

    expect(
      screen.getByRole('link', { name: 'Log in to explore' })
    ).toHaveAttribute('href', '/login');

    expect(api.get).not.toHaveBeenCalled();
  });

  it('should display upcoming events for authenticated users', async () => {
    useAuth.mockReturnValue({
      isAuthenticated: true,
    });

    api.get.mockResolvedValue({
      data: {
        events: sampleEvents,
      },
    });

    renderEventsPage();

    expect(screen.getByText('Loading events...')).toBeInTheDocument();

    await waitFor(() => {
      expect(api.get).toHaveBeenCalledWith('/events');
    });

    expect(
      await screen.findByText('India AI Summit 2027')
    ).toBeInTheDocument();

    expect(
      screen.getByText('Startup Business Expo')
    ).toBeInTheDocument();
  });

  it('should show an empty message when no events are available', async () => {
    useAuth.mockReturnValue({
      isAuthenticated: true,
    });

    api.get.mockResolvedValue({
      data: {
        events: [],
      },
    });

    renderEventsPage();

    expect(
      await screen.findByText('No events found')
    ).toBeInTheDocument();
  });

  it('should show an error when events cannot be loaded', async () => {
    useAuth.mockReturnValue({
      isAuthenticated: true,
    });

    api.get.mockRejectedValue(new Error('Network error'));

    renderEventsPage();

    expect(
      await screen.findByText(
        'Unable to load events. Please try again.'
      )
    ).toBeInTheDocument();
  });
});
