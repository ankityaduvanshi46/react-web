import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { CalendarCheck, Clock, MapPin, AlertCircle, ArrowRight, ShieldCheck, Banknote } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useModal } from '../context/ModalContext';

export const MyBookings = () => {
  const { user, token, openLoginModal } = useAuth();
  const { showToast } = useModal();
  const navigate = useNavigate();

  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!token) {
      setLoading(false);
      return;
    }

    const fetchBookings = async () => {
      try {
        const res = await fetch('/api/bookings/my', {
          headers: {
            Authorization: `Bearer ${token}`
          }
        });
        if (res.ok) {
          const data = await res.json();
          setBookings(data.bookings || []);
        }
      } catch (err) {
        showToast('Failed to load your reservations', 'error');
      } finally {
        setLoading(false);
      }
    };

    fetchBookings();
  }, [token]);

  if (!user) {
    return (
      <div className="min-h-screen bg-resort-50 pt-36 pb-20 px-4 flex items-center justify-center">
        <div className="bg-white p-8 rounded-3xl border border-stone-200 shadow-xl max-w-md w-full text-center">
          <div className="w-16 h-16 bg-resort-100 text-resort-700 rounded-full flex items-center justify-center mx-auto mb-4">
            <CalendarCheck className="w-8 h-8" />
          </div>
          <h2 className="text-2xl font-serif font-bold text-stone-900 mb-2">
            My Reservations
          </h2>
          <p className="text-stone-600 text-sm mb-6">
            Please sign in to your guest account to view your past and upcoming bookings at Vashudhara Resort.
          </p>
          <button
            type="button"
            onClick={() => openLoginModal('login')}
            className="w-full py-3 rounded-xl bg-resort-600 hover:bg-resort-700 text-white font-semibold text-sm shadow-md transition-all"
          >
            Sign In to Account
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-resort-50 pt-28 pb-20">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-8 mb-8 border-b border-stone-200 gap-4">
          <div>
            <h1 className="text-3xl sm:text-4xl font-serif font-bold text-stone-900">
              My Reservations
            </h1>
            <p className="text-stone-600 text-sm mt-1">
              Track your confirmed stays, dates, and check-in payment details.
            </p>
          </div>
          <Link
            to="/rooms"
            className="inline-flex items-center gap-2 py-2.5 px-5 rounded-full bg-stone-900 hover:bg-resort-600 text-white text-xs font-bold transition-all shadow-md active:scale-95"
          >
            <span>Book Another Room</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {loading ? (
          <div className="text-center py-20 text-stone-500 font-medium">
            Loading your bookings...
          </div>
        ) : bookings.length === 0 ? (
          <div className="bg-white rounded-3xl p-12 text-center border border-stone-200 shadow-sm max-w-lg mx-auto">
            <CalendarCheck className="w-12 h-12 text-stone-400 mx-auto mb-3" />
            <h3 className="text-xl font-serif font-bold text-stone-800 mb-1">
              No Bookings Found
            </h3>
            <p className="text-stone-500 text-sm mb-6">
              You haven't reserved any cottages or rooms yet. Plan your relaxing getaway in Bhedaghat today!
            </p>
            <Link
              to="/rooms"
              className="py-3 px-6 rounded-xl bg-resort-600 text-white font-semibold text-sm hover:bg-resort-700 transition-colors shadow-md inline-block"
            >
              Browse Available Rooms
            </Link>
          </div>
        ) : (
          <div className="space-y-6">
            {bookings.map((b) => (
              <div
                key={b.id}
                className="bg-white rounded-3xl p-6 sm:p-8 border border-stone-200 shadow-lg hover:shadow-xl transition-all"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 mb-4 border-b border-stone-100 gap-2">
                  <div>
                    <span className="text-xs uppercase tracking-widest text-stone-400 font-bold">
                      Booking Reference
                    </span>
                    <h3 className="text-xl font-serif font-bold text-stone-900">
                      {b.id} — {b.room_name}
                    </h3>
                  </div>
                  <div className="flex items-center gap-2">
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${
                        b.booking_status === 'Confirmed'
                          ? 'bg-emerald-100 text-emerald-800'
                          : b.booking_status === 'Checked-in'
                          ? 'bg-sky-100 text-sky-800'
                          : b.booking_status === 'Cancelled'
                          ? 'bg-rose-100 text-rose-800'
                          : 'bg-stone-100 text-stone-800'
                      }`}
                    >
                      {b.booking_status}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 text-sm text-stone-600 mb-6">
                  <div>
                    <span className="block text-xs font-bold text-stone-400 uppercase tracking-wider">
                      Check-in
                    </span>
                    <span className="font-semibold text-stone-800">{b.check_in}</span>
                  </div>
                  <div>
                    <span className="block text-xs font-bold text-stone-400 uppercase tracking-wider">
                      Check-out
                    </span>
                    <span className="font-semibold text-stone-800">{b.check_out}</span>
                  </div>
                  <div>
                    <span className="block text-xs font-bold text-stone-400 uppercase tracking-wider">
                      Guests & Nights
                    </span>
                    <span className="font-semibold text-stone-800">{b.guests} Guests · {b.nights} Night(s)</span>
                  </div>
                  <div>
                    <span className="block text-xs font-bold text-stone-400 uppercase tracking-wider">
                      Total Cost
                    </span>
                    <span className="font-serif font-bold text-resort-700 text-base">
                      ₹{b.total_price?.toLocaleString('en-IN')}
                    </span>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center justify-between pt-4 border-t border-stone-100 gap-3 text-xs">
                  <div className="flex items-center gap-2 text-stone-600">
                    <Banknote className="w-4 h-4 text-resort-600" />
                    <span>Payment Status: <strong className="text-stone-900">{b.payment_status}</strong></span>
                  </div>
                  <div className="text-stone-500">
                    Booked on {new Date(b.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
