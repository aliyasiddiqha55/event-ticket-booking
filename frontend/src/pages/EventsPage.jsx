
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Search,
  CalendarDays,
  MapPin,
  Ticket,
  LoaderCircle,
} from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

function EventsPage() {
  const { isAuthenticated } = useAuth();

  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Booking states
  const [quantities, setQuantities] = useState({});
  const [bookingEvent, setBookingEvent] = useState(null);
  const [bookingMessage, setBookingMessage] = useState('');
  const [bookingError, setBookingError] = useState('');

  const [filters, setFilters] = useState({
    name: '',
    venue: '',
    category: '',
    dateFrom: '',
    dateTo: '',
    minPrice: '',
    maxPrice: '',
  });

  useEffect(() => {
    if (!isAuthenticated) {
      setEvents([]);
      setLoading(false);
      return;
    }

    const fetchEvents = async () => {
      setLoading(true);
      setError('');

      try {
        const params = {};

        Object.entries(filters).forEach(([key, value]) => {
          if (value !== '') {
            params[key] =
              key === 'dateTo'
                ? `${value}T23:59:59.999`
                : value;
          }
        });

        const hasFilters = Object.keys(params).length > 0;

        const response = hasFilters
          ? await api.get('/events/search', { params })
          : await api.get('/events');

        setEvents(response.data.events || []);
      } catch (err) {
        setError(
          err.response?.data?.message ||
          'Unable to load events. Please try again.'
        );
      } finally {
        setLoading(false);
      }
    };

    const timer = setTimeout(fetchEvents, 350);

    return () => clearTimeout(timer);
  }, [filters, isAuthenticated]);

  const updateFilter = (key, value) => {
    setFilters((previous) => ({
      ...previous,
      [key]: value,
    }));
  };

  const clearFilters = () => {
    setFilters({
      name: '',
      venue: '',
      category: '',
      dateFrom: '',
      dateTo: '',
      minPrice: '',
      maxPrice: '',
    });
  };

  const updateQuantity = (eventId, value) => {
    setQuantities((previous) => ({
      ...previous,
      [eventId]: value,
    }));
  };

  // Book tickets
  const bookTickets = async (event) => {
    const tickets = Number(quantities[event.id] || 1);

    setBookingMessage('');
    setBookingError('');

    if (!Number.isInteger(tickets) || tickets < 1) {
      setBookingError('Please select a valid ticket quantity.');
      return;
    }

    if (tickets > event.seatsAvailable) {
      setBookingError('Not enough seats available.');
      return;
    }

    try {
      setBookingEvent(event.id);

      await api.post(`/events/${event.id}/book`, {
        tickets,
      });

      setEvents((previous) =>
        previous.map((item) =>
          item.id === event.id
            ? {
                ...item,
                seatsAvailable: item.seatsAvailable - tickets,
              }
            : item
        )
      );

      setBookingMessage('Tickets booked successfully!');

      setQuantities((previous) => ({
        ...previous,
        [event.id]: 1,
      }));
    } catch (err) {
      setBookingError(
        err.response?.data?.message ||
        'Booking failed. Please try again.'
      );
    } finally {
      setBookingEvent(null);
    }
  };

  const categories = [
    ...new Set(events.map((event) => event.category)),
  ];

  const featuredEvent = events[0];
  const otherEvents = events.slice(1);

  const formatDate = (date) =>
    new Date(date).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });

  const formatTime = (date) =>
    new Date(date).toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
    });

  const formatPrice = (price) =>
    new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(price);

  if (!isAuthenticated) {
    return (
      <main className="min-h-screen bg-[#0d0f18] text-white flex items-center justify-center px-6">
        <div className="text-center max-w-lg">
          <Ticket className="mx-auto text-amber-400 mb-5" size={55} />

          <h1 className="text-4xl font-bold mb-4">
            Discover your next experience.
          </h1>

          <p className="text-gray-400 mb-7">
            Log in to explore upcoming events and book your tickets.
          </p>

          <Link
            to="/login"
            className="inline-block bg-amber-400 text-black font-semibold px-7 py-3 rounded-xl hover:bg-amber-300"
          >
            Log in to explore
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#0d0f18] text-white">
      <div className="max-w-7xl mx-auto px-5 py-10">

        {/* Header */}
        <section className="mb-10">
          <p className="text-amber-400 font-semibold tracking-widest text-sm uppercase mb-3">
            Experiences worth remembering
          </p>

          <h1 className="text-4xl md:text-5xl font-bold mb-4">
            Find your next <span className="text-amber-400">event.</span>
          </h1>

          <p className="text-gray-400 max-w-xl">
            Discover conferences, concerts, sports, workshops and
            experiences happening around you.
          </p>
        </section>

        {/* Search */}
        <section className="bg-[#171a27] border border-white/10 rounded-2xl p-5 mb-8">
          <div className="flex items-center gap-2 mb-5">
            <Search className="text-amber-400" />
            <h2 className="font-semibold text-lg">Find events</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <input
              value={filters.name}
              onChange={(e) => updateFilter('name', e.target.value)}
              placeholder="Search event name..."
              className="bg-[#0d0f18] border border-white/10 rounded-xl px-4 py-3 outline-none focus:border-amber-400"
            />

            <input
              value={filters.venue}
              onChange={(e) => updateFilter('venue', e.target.value)}
              placeholder="Search venue..."
              className="bg-[#0d0f18] border border-white/10 rounded-xl px-4 py-3 outline-none focus:border-amber-400"
            />

            <select
              value={filters.category}
              onChange={(e) => updateFilter('category', e.target.value)}
              className="bg-[#0d0f18] border border-white/10 rounded-xl px-4 py-3 outline-none focus:border-amber-400"
            >
              <option value="">All categories</option>
              {categories.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </div>

          {/* Advanced filters */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-4">
            <div>
              <label className="text-gray-400 text-sm block mb-2">
                From date
              </label>
              <input
                type="date"
                value={filters.dateFrom}
                onChange={(e) => updateFilter('dateFrom', e.target.value)}
                className="w-full bg-[#0d0f18] border border-white/10 rounded-xl px-3 py-3 text-white"
              />
            </div>

            <div>
              <label className="text-gray-400 text-sm block mb-2">
                To date
              </label>
              <input
                type="date"
                value={filters.dateTo}
                onChange={(e) => updateFilter('dateTo', e.target.value)}
                className="w-full bg-[#0d0f18] border border-white/10 rounded-xl px-3 py-3 text-white"
              />
            </div>

            <div>
              <label className="text-gray-400 text-sm block mb-2">
                Minimum price
              </label>
              <input
                type="number"
                min="0"
                value={filters.minPrice}
                onChange={(e) => updateFilter('minPrice', e.target.value)}
                placeholder="₹ Min"
                className="w-full bg-[#0d0f18] border border-white/10 rounded-xl px-3 py-3 outline-none focus:border-amber-400"
              />
            </div>

            <div>
              <label className="text-gray-400 text-sm block mb-2">
                Maximum price
              </label>
              <input
                type="number"
                min="0"
                value={filters.maxPrice}
                onChange={(e) => updateFilter('maxPrice', e.target.value)}
                placeholder="₹ Max"
                className="w-full bg-[#0d0f18] border border-white/10 rounded-xl px-3 py-3 outline-none focus:border-amber-400"
              />
            </div>
          </div>

          <div className="flex justify-end mt-4">
            <button
              onClick={clearFilters}
              className="text-amber-400 hover:text-amber-300 text-sm font-medium"
            >
              Clear all filters
            </button>
          </div>
        </section>

        {/* Loading */}
        {loading && (
          <div className="flex justify-center items-center py-20 gap-3 text-amber-400">
            <LoaderCircle className="animate-spin" />
            Loading events...
          </div>
        )}

        {/* Event loading error */}
        {!loading && error && (
          <div className="bg-red-500/10 border border-red-500/20 text-red-400 p-5 rounded-xl text-center">
            {error}
          </div>
        )}

        {/* Booking feedback */}
        {bookingMessage && (
          <div
            role="status"
            className="bg-green-500/10 border border-green-500/20 text-green-400 p-4 rounded-xl mb-6"
          >
            {bookingMessage}
          </div>
        )}

        {bookingError && (
          <div
            role="alert"
            className="bg-red-500/10 border border-red-500/20 text-red-400 p-4 rounded-xl mb-6"
          >
            {bookingError}
          </div>
        )}

        {/* Empty state */}
        {!loading && !error && events.length === 0 && (
          <div className="text-center py-20 bg-[#171a27] rounded-2xl border border-white/10">
            <CalendarDays className="mx-auto text-gray-500 mb-4" size={45} />

            <h2 className="text-2xl font-semibold mb-2">
              No events found
            </h2>

            <p className="text-gray-400 mb-5">
              Try changing your search or filters.
            </p>

            <button
              onClick={clearFilters}
              className="text-amber-400 font-semibold"
            >
              Clear filters
            </button>
          </div>
        )}

        {/* Featured event */}
        {!loading && !error && featuredEvent && (
          <section className="mb-12">
            <div className="flex justify-between items-center mb-5">
              <h2 className="text-2xl font-bold">Featured event</h2>
              <span className="text-amber-400 text-sm">Upcoming</span>
            </div>

            <div className="bg-gradient-to-r from-[#242033] to-[#171a27] border border-amber-400/20 rounded-2xl p-7 md:p-10">
              <span className="inline-block bg-amber-400/10 text-amber-400 px-3 py-1 rounded-full text-sm mb-5">
                {featuredEvent.category}
              </span>

              <h3 className="text-3xl md:text-4xl font-bold mb-5">
                {featuredEvent.name}
              </h3>

              <div className="flex flex-wrap gap-5 text-gray-300 mb-7">
                <span className="flex items-center gap-2">
                  <CalendarDays size={18} className="text-amber-400" />
                  {formatDate(featuredEvent.dateTime)}
                </span>

                <span className="flex items-center gap-2">
                  <MapPin size={18} className="text-amber-400" />
                  {featuredEvent.venue}
                </span>

                <span className="flex items-center gap-2">
                  <Ticket size={18} className="text-amber-400" />
                  {featuredEvent.seatsAvailable} seats left
                </span>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-5">
                <div>
                  <p className="text-gray-400 text-sm">Starting from</p>
                  <p className="text-3xl font-bold text-amber-400">
                    {formatPrice(featuredEvent.ticketPrice)}
                  </p>
                </div>

                {/* Featured event booking */}
                <div className="flex flex-wrap items-end gap-3">
                  <div>
                    <label
                      htmlFor="featured-quantity"
                      className="block text-gray-400 text-sm mb-2"
                    >
                      Tickets
                    </label>

                    <input
                      id="featured-quantity"
                      aria-label="Ticket quantity"
                      type="number"
                      min="1"
                      max={featuredEvent.seatsAvailable}
                      step="1"
                      value={quantities[featuredEvent.id] ?? 1}
                      onChange={(e) =>
                        updateQuantity(featuredEvent.id, e.target.value)
                      }
                      className="w-24 bg-[#0d0f18] border border-white/10 rounded-xl px-3 py-3 text-white outline-none focus:border-amber-400"
                    />
                  </div>

                  <div>
                    <p className="text-gray-400 text-xs mb-2">Total</p>
                    <p className="text-amber-400 font-bold py-3">
                      {formatPrice(
                        featuredEvent.ticketPrice *
                        Number(quantities[featuredEvent.id] || 1)
                      )}
                    </p>
                  </div>

                  <button
                    onClick={() => bookTickets(featuredEvent)}
                    disabled={
                      bookingEvent === featuredEvent.id ||
                      featuredEvent.seatsAvailable < 1
                    }
                    className="bg-amber-400 text-black font-semibold px-7 py-3 rounded-xl hover:bg-amber-300 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {bookingEvent === featuredEvent.id
                      ? 'Booking...'
                      : 'Book tickets'}
                  </button>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* All events */}
        {!loading && !error && events.length > 0 && (
          <section>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold">Explore events</h2>

              <span className="text-gray-400 text-sm">
                {events.length} events found
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {otherEvents.map((event) => (
                <article
                  key={event.id}
                  className="bg-[#171a27] border border-white/10 rounded-2xl p-6 hover:border-amber-400/50 transition"
                >
                  <span className="inline-block bg-amber-400/10 text-amber-400 px-3 py-1 rounded-full text-xs font-semibold mb-4">
                    {event.category}
                  </span>

                  <h3 className="text-xl font-bold mb-4">
                    {event.name}
                  </h3>

                  <div className="space-y-3 text-gray-400 text-sm mb-6">
                    <p className="flex items-center gap-2">
                      <CalendarDays size={17} className="text-amber-400" />
                      {formatDate(event.dateTime)} · {formatTime(event.dateTime)}
                    </p>

                    <p className="flex items-center gap-2">
                      <MapPin size={17} className="text-amber-400" />
                      {event.venue}
                    </p>

                    <p className="flex items-center gap-2">
                      <Ticket size={17} className="text-amber-400" />
                      {event.seatsAvailable} seats available
                    </p>
                  </div>

                  <div className="border-t border-white/10 pt-5">
                    <div className="flex items-center justify-between mb-4">
                      <div>
                        <p className="text-gray-500 text-xs">Ticket price</p>
                        <p className="text-xl font-bold text-amber-400">
                          {formatPrice(event.ticketPrice)}
                        </p>
                      </div>

                      <div>
                        <label
                          htmlFor={`quantity-${event.id}`}
                          className="block text-gray-400 text-xs mb-2"
                        >
                          Quantity
                        </label>

                        <input
                          id={`quantity-${event.id}`}
                          aria-label={`Ticket quantity for ${event.name}`}
                          type="number"
                          min="1"
                          max={event.seatsAvailable}
                          step="1"
                          value={quantities[event.id] ?? 1}
                          onChange={(e) =>
                            updateQuantity(event.id, e.target.value)
                          }
                          className="w-20 bg-[#0d0f18] border border-white/10 rounded-lg px-3 py-2 text-white outline-none focus:border-amber-400"
                        />
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-3">
                      <p className="text-sm text-gray-400">
                        Total:{' '}
                        <span className="text-amber-400 font-bold">
                          {formatPrice(
                            event.ticketPrice *
                            Number(quantities[event.id] || 1)
                          )}
                        </span>
                      </p>

                      <button
                        onClick={() => bookTickets(event)}
                        disabled={
                          bookingEvent === event.id ||
                          event.seatsAvailable < 1
                        }
                        className="bg-amber-400 text-black px-4 py-2 rounded-lg text-sm font-semibold hover:bg-amber-300 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        {bookingEvent === event.id
                          ? 'Booking...'
                          : 'Book tickets'}
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}
      </div>
    </main>
  );
}

export default EventsPage;

