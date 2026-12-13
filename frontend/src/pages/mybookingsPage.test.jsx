
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import MyBookingsPage from './MyBookingsPage';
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

const mockBooking = {
  id: 'booking-1',
  tickets: 2,
  totalPrice: 1000,
  status: 'CONFIRMED',
  createdAt: '2027-01-10T10:00:00.000Z',
  event: {
    id: 'event-1',
    name: 'Tech Conference',
    venue: 'Hyderabad',
    dateTime: '2027-05-20T10:00:00.000Z',
    ticketPrice: 500,
  },
};

const renderPage = () =>
  render(
    <MemoryRouter>
      <MyBookingsPage />
    </MemoryRouter>
  );

describe('MyBookingsPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();

    useAuth.mockReturnValue({
      isAuthenticated: true,
    });

    api.get.mockResolvedValue({
      data: {
        bookings: [mockBooking],
      },
    });
  });

  it('should display the user bookings', async () => {
    renderPage();

    expect(
      await screen.findByText('Tech Conference')
    ).toBeInTheDocument();

    expect(screen.getByText('Hyderabad')).toBeInTheDocument();
  });

  it('should display the number of tickets booked', async () => {
    renderPage();

    expect(
      await screen.findByText(/2 tickets/i)
    ).toBeInTheDocument();
  });

  it('should display the total booking price', async () => {
    renderPage();

    expect(
      await screen.findByText(/₹1,000/)
    ).toBeInTheDocument();
  });

  it('should call the my bookings API', async () => {
    renderPage();

    await screen.findByText('Tech Conference');

    expect(api.get).toHaveBeenCalledWith('/bookings/me');
  });

  it('should show an empty message when the user has no bookings', async () => {
    api.get.mockResolvedValue({
      data: {
        bookings: [],
      },
    });

    renderPage();

    expect(
      await screen.findByText(/you haven't booked any tickets yet/i)
    ).toBeInTheDocument();
  });

  it('should display an error when bookings cannot be loaded', async () => {
    api.get.mockRejectedValue({
      response: {
        data: {
          message: 'Unable to load bookings',
        },
      },
    });

    renderPage();

    expect(
      await screen.findByText('Unable to load bookings')
    ).toBeInTheDocument();
  });
});
