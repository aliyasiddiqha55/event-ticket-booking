
import { describe, it, expect, vi, beforeEach } from 'vitest';
import {
  render,
  screen,
  waitFor,
  fireEvent,
} from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import EventsPage from './EventsPage';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

vi.mock('../services/api', () => ({
  default: {
    get: vi.fn(),
    post: vi.fn(),
  },
}));

vi.mock('../context/AuthContext', () => ({
  useAuth: vi.fn(),
}));

const mockEvent = {
  id: 'event-1',
  name: 'Tech Conference',
  venue: 'Hyderabad',
  category: 'Technology',
  dateTime: '2027-05-20T10:00:00.000Z',
  ticketPrice: 500,
  seatsAvailable: 20,
};

function renderPage() {
  return render(
    <MemoryRouter>
      <EventsPage />
    </MemoryRouter>
  );
}

describe('Event Booking', () => {
  beforeEach(() => {
    vi.clearAllMocks();

    useAuth.mockReturnValue({
      isAuthenticated: true,
    });

    api.get.mockResolvedValue({
      data: {
        events: [mockEvent],
      },
    });

    api.post.mockResolvedValue({
      data: { message: 'Booking successful' },
    });
  });

  it('displays a booking option for an event', async () => {
    renderPage();

    expect(
      await screen.findByRole('button', { name: /book/i })
    ).toBeInTheDocument();
  });

  it('allows users to select ticket quantity', async () => {
    renderPage();

    expect(
      await screen.findByLabelText(/ticket quantity/i)
    ).toBeInTheDocument();
  });

  it('calculates the total ticket price', async () => {
    renderPage();

    const quantity = await screen.findByLabelText(/ticket quantity/i);

    fireEvent.change(quantity, {
      target: { value: '3' },
    });

    expect(screen.getByText(/₹1,500/)).toBeInTheDocument();
  });

  it('sends the selected ticket quantity to the API', async () => {
    renderPage();

    const quantity = await screen.findByLabelText(/ticket quantity/i);

    fireEvent.change(quantity, {
      target: { value: '2' },
    });

    fireEvent.click(
      screen.getByRole('button', { name: /book tickets/i })
    );

    await waitFor(() => {
      expect(api.post).toHaveBeenCalledWith(
        '/events/event-1/book',
        { tickets: 2 }
      );
    });
  });

  it('updates available seats after successful booking', async () => {
    renderPage();

    const quantity = await screen.findByLabelText(/ticket quantity/i);

    fireEvent.change(quantity, {
      target: { value: '2' },
    });

    fireEvent.click(
      screen.getByRole('button', { name: /book tickets/i })
    );

    expect(
      await screen.findByText('18 seats left')
    ).toBeInTheDocument();
  });

  it('displays a success message after booking', async () => {
    renderPage();

    const quantity = await screen.findByLabelText(/ticket quantity/i);

    fireEvent.click(
      await screen.findByRole('button', { name: /book tickets/i })
    );

    expect(
      await screen.findByRole('status')
    ).toHaveTextContent(/successfully/i);
  });
});

