
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CalendarDays,
  MapPin,
  Ticket,
  LoaderCircle,
  Clock,
} from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

function MyBookingsPage() {
  const { isAuthenticated } = useAuth();

  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [cancellingId, setCancellingId] = useState(null);
  const [cancellationError, setCancellationError] = useState('');

  useEffect(() => {
    if (!isAuthenticated) {
      setBookings([]);
      setLoading(false);
      return;
    }

    const fetchBookings = async () => {
      try {
        setLoading(true);
        setError('');

        const response = await api.get('/bookings/me');
        setBookings(response.data.bookings || []);
      } catch (err) {
        setError(
          err.response?.data?.message ||
          'Unable to load bookings. Please try again.'
        );
      } finally {
        setLoading(false);
      }
    };

    fetchBookings();
  }, [isAuthenticated]);

  const handleCancel = async (booking) => {
    if (!window.confirm('Are you sure you want to cancel this booking?')) {
      return;
    }

    try {
      setCancellingId(booking.id);
      setCancellationError('');

      const response = await api.post(
        `/bookings/${booking.id}/cancel`
      );

      setBookings((currentBookings) =>
        currentBookings.map((item) =>
          item.id === booking.id
            ? { ...item, ...response.data.booking }
            : item
        )
      );
    } catch (err) {
      setCancellationError(
        err.response?.data?.message ||
        'Unable to cancel booking. Please try again.'
      );
    } finally {
      setCancellingId(null);
    }
  };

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
        <div className="text-center">
          <Ticket className="mx-auto text-amber-400 mb-5" size={50} />
          <h1 className="text-3xl font-bold mb-4">Please log in</h1>
          <p className="text-gray-400 mb-6">
            Log in to view your bookings.
          </p>
          <Link
            to="/login"
            className="inline-block bg-amber-400 text-black px-6 py-3 rounded-xl font-semibold"
          >
            Log in
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#0d0f18] text-white">
      <div className="max-w-7xl mx-auto px-5 py-10">
        <section className="mb-10">
          <p className="text-amber-400 text-sm font-semibold uppercase tracking-widest mb-3">
            Your experiences
          </p>
          <h1 className="text-4xl font-bold mb-3">
            My <span className="text-amber-400">Bookings</span>
          </h1>
          <p className="text-gray-400">
            View and manage all your event tickets in one place.
          </p>
        </section>

        {loading && (
          <div className="flex justify-center items-center gap-3 py-20 text-amber-400">
            <LoaderCircle className="animate-spin" />
            Loading your bookings...
          </div>
        )}

        {!loading && error && (
          <div role="alert" className="bg-red-500/10 border border-red-500/20 text-red-400 p-5 rounded-xl text-center">
            {error}
          </div>
        )}

        {!loading && !error && (
          <>
            {cancellationError && (
              <div role="alert" className="mb-5 text-red-400">
                {cancellationError}
              </div>
            )}

            {bookings.length === 0 ? (
              <div className="bg-[#171a27] border border-white/10 rounded-2xl text-center py-20 px-5">
                <Ticket className="mx-auto text-gray-500 mb-5" size={48} />
                <h2 className="text-2xl font-bold mb-3">No bookings yet</h2>
                <p className="text-gray-400 mb-6">
                  You haven't booked any tickets yet.
                </p>
                <Link
                  to="/"
                  className="inline-block bg-amber-400 text-black px-6 py-3 rounded-xl font-semibold hover:bg-amber-300"
                >
                  Explore events
                </Link>
              </div>
            ) : (
              <section>
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-2xl font-bold">Your tickets</h2>
                  <span className="text-gray-400 text-sm">
                    {bookings.length} bookings
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {bookings.map((booking) => {
                    const isUpcoming =
                      new Date(booking.event.dateTime) > new Date();

                    const isConfirmed = booking.status === 'CONFIRMED';

                    return (
                      <article
                        key={booking.id}
                        className="bg-[#171a27] border border-white/10 rounded-2xl p-6 hover:border-amber-400/40 transition"
                      >
                        <div className="flex items-start justify-between gap-3 mb-5">
                          <div>
                            <p className="text-amber-400 text-sm mb-2">
                              Booking #{booking.id}
                            </p>
                            <h3 className="text-xl font-bold">
                              {booking.event.name}
                            </h3>
                          </div>

                          <span className={`text-xs px-3 py-1 rounded-full ${
                            isConfirmed
                              ? 'bg-green-500/10 text-green-400'
                              : 'bg-red-500/10 text-red-400'
                          }`}>
                            {booking.status}
                          </span>
                        </div>

                        <div className="space-y-4 text-gray-400 text-sm">
                          <p className="flex items-center gap-3">
                            <CalendarDays size={18} className="text-amber-400" />
                            {formatDate(booking.event.dateTime)}
                          </p>
                          <p className="flex items-center gap-3">
                            <Clock size={18} className="text-amber-400" />
                            {formatTime(booking.event.dateTime)}
                          </p>
                          <p className="flex items-center gap-3">
                            <MapPin size={18} className="text-amber-400" />
                            {booking.event.venue}
                          </p>
                          <p className="flex items-center gap-3">
                            <Ticket size={18} className="text-amber-400" />
                            {booking.tickets} tickets
                          </p>
                        </div>

                        <div className="border-t border-white/10 mt-6 pt-5 flex justify-between items-center gap-3">
                          <div>
                            <p className="text-gray-500 text-xs mb-1">
                              Total paid
                            </p>
                            <p className="text-xl font-bold text-amber-400">
                              {formatPrice(booking.totalPrice)}
                            </p>
                          </div>

                          <span className="text-gray-500 text-xs">
                            Booked {formatDate(booking.bookedAt || booking.createdAt)}
                          </span>
                        </div>

                        {isConfirmed && isUpcoming && (
                          <button
                            type="button"
                            onClick={() => handleCancel(booking)}
                            disabled={cancellingId === booking.id}
                            className="mt-5 w-full rounded-xl border border-red-500/40 px-4 py-3 text-red-400 hover:bg-red-500/10 disabled:opacity-50"
                          >
                            {cancellingId === booking.id
                              ? 'Cancelling...'
                              : 'Cancel Booking'}
                          </button>
                        )}
                      </article>
                    );
                  })}
                </div>
              </section>
            )}
          </>
        )}
      </div>
    </main>
  );
}

export default MyBookingsPage;

