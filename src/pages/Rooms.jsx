import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { Calendar, Users, Check, ShieldCheck, CreditCard, Banknote, Sparkles, AlertCircle, ArrowRight, CheckCircle2, Info, Lock } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useModal } from '../context/ModalContext';

export const Rooms = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user, token, openLoginModal } = useAuth();
  const { showToast, showAlert } = useModal();

  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedRoom, setSelectedRoom] = useState(null);

  const initialCheckIn = searchParams.get('checkIn') || '';
  const initialCheckOut = searchParams.get('checkOut') || '';
  const initialGuests = searchParams.get('guests') || '2';

  const [checkIn, setCheckIn] = useState(initialCheckIn);
  const [checkOut, setCheckOut] = useState(initialCheckOut);
  const [guests, setGuests] = useState(initialGuests);
  const [paymentMode, setPaymentMode] = useState('pay_at_desk');
  const [guestName, setGuestName] = useState('');
  const [guestPhone, setGuestPhone] = useState('');
  const [bookingLoading, setBookingLoading] = useState(false);
  const [bookingSuccess, setBookingSuccess] = useState(null);

  useEffect(() => {
    fetchRooms();
  }, []);

  useEffect(() => {
    if (user) {
      setGuestName(user.name || '');
      setGuestPhone(user.phone || '');
    }
  }, [user]);

  const fetchRooms = async () => {
    try {
      const res = await fetch('/api/rooms');
      if (res.ok) {
        const text = await res.text();
        const data = text ? JSON.parse(text) : {};
        setRooms(data.rooms || []);
      }
    } catch (err) {
      showToast('Failed to load rooms catalog', 'error');
    } finally {
      setLoading(false);
    }
  };

  const calculateNights = () => {
    if (!checkIn || !checkOut) return 1;
    const d1 = new Date(checkIn);
    const d2 = new Date(checkOut);
    const diff = Math.ceil((d2 - d1) / (1000 * 60 * 60 * 24));
    return diff > 0 ? diff : 1;
  };

  const handleBookClick = (room) => {
    if (!user) {
      openLoginModal('login');
      showToast('Please sign in to your guest account before reserving a cottage', 'info');
      return;
    }
    setSelectedRoom(room);
    setBookingSuccess(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleConfirmBooking = async (e) => {
    e.preventDefault();

    if (!user) {
      openLoginModal('login');
      showToast('Please sign in or create an account to book your stay', 'info');
      return;
    }

    if (!checkIn || !checkOut) {
      showAlert({
        title: 'Dates Required',
        message: 'Please choose both Check-in and Check-out dates for your reservation.',
        type: 'warning'
      });
      return;
    }

    const d1 = new Date(checkIn);
    const d2 = new Date(checkOut);
    if (d1 >= d2) {
      showAlert({
        title: 'Invalid Date Range',
        message: 'Check-out date must be at least one day after Check-in date.',
        type: 'warning'
      });
      return;
    }

    setBookingLoading(true);

    try {
      const checkRes = await fetch('/api/rooms/check-availability', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          room_id: selectedRoom.id,
          check_in: checkIn,
          check_out: checkOut
        })
      });

      const checkText = await checkRes.text();
      const checkData = checkText ? JSON.parse(checkText) : {};
      if (!checkData.available) {
        showAlert({
          title: 'Room Unavailable on Selected Dates',
          message: checkData.message || 'This room is already reserved for the chosen date range. Please select alternative dates or another cottage.',
          type: 'error'
        });
        setBookingLoading(false);
        return;
      }

      const bookRes = await fetch('/api/bookings', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          room_id: selectedRoom.id,
          check_in: checkIn,
          check_out: checkOut,
          guests: parseInt(guests, 10),
          payment_mode: paymentMode,
          guest_name: guestName || user.name,
          guest_phone: guestPhone || user.phone,
          guest_email: user.email
        })
      });

      const bookText = await bookRes.text();
      const bookData = bookText ? JSON.parse(bookText) : {};
      if (!bookRes.ok) {
        throw new Error(bookData.error || 'Failed to complete booking');
      }

      setBookingSuccess(bookData.booking);
      showToast('Booking successfully confirmed!', 'success');
    } catch (err) {
      showAlert({
        title: 'Booking Error',
        message: err.message || 'Could not complete reservation. Please try again.',
        type: 'error'
      });
    } finally {
      setBookingLoading(false);
    }
  };

  const nights = calculateNights();

  return (
    <div className="min-h-screen bg-resort-50 pt-28 pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-12">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-resort-100 border border-resort-200 text-xs font-bold uppercase tracking-widest text-resort-800 mb-3">
            <Sparkles className="w-3.5 h-3.5 text-resort-600" />
            Vashudhara Accommodations
          </div>
          <h1 className="text-4xl sm:text-5xl font-serif font-bold text-stone-900 mb-4">
            Cottages & Room Reservations
          </h1>
          <p className="text-stone-600 text-base sm:text-lg">
            Experience true natural serenity near Marble Rocks with guaranteed real-time availability and Pay at Desk flexibility.
          </p>
        </div>

        {selectedRoom && (
          <div className="mb-16 bg-white rounded-3xl p-6 sm:p-10 border-2 border-resort-300 shadow-2xl animate-fadeIn">
            {bookingSuccess ? (
              <div className="text-center py-8">
                <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-4">
                  <CheckCircle2 className="w-10 h-10" />
                </div>
                <h3 className="text-3xl font-serif font-bold text-stone-900 mb-2">
                  Reservation Confirmed!
                </h3>
                <p className="text-stone-600 max-w-md mx-auto mb-6 text-sm">
                  Booking ID: <strong className="text-stone-900">{bookingSuccess.id}</strong>. A confirmation has been stored under your account.
                </p>

                <div className="max-w-md mx-auto bg-resort-50 p-5 rounded-2xl border border-resort-200 text-left text-sm space-y-2 mb-8">
                  <div className="flex justify-between">
                    <span className="text-stone-600">Room / Cottage:</span>
                    <span className="font-bold text-stone-900">{bookingSuccess.room_name}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-stone-600">Dates:</span>
                    <span className="font-bold text-stone-900">{bookingSuccess.check_in} to {bookingSuccess.check_out} ({bookingSuccess.nights} night(s))</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-stone-600">Total Amount:</span>
                    <span className="font-bold text-resort-700">₹{bookingSuccess.total_price.toLocaleString('en-IN')}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-stone-600">Payment Mode:</span>
                    <span className="font-bold text-stone-900">{bookingSuccess.payment_mode === 'pay_at_desk' ? 'Pay at Desk on Arrival' : 'Online Payment'}</span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-center gap-4">
                  <button
                    type="button"
                    onClick={() => navigate('/my-bookings')}
                    className="py-3 px-6 rounded-xl bg-resort-600 hover:bg-resort-700 text-white font-semibold text-sm shadow-md transition-all"
                  >
                    View My Bookings
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedRoom(null);
                      setBookingSuccess(null);
                    }}
                    className="py-3 px-6 rounded-xl border border-stone-300 hover:bg-stone-50 text-stone-700 font-semibold text-sm transition-all"
                  >
                    Book Another Cottage
                  </button>
                </div>
              </div>
            ) : (
              <div>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 mb-6 border-b border-stone-100 gap-4">
                  <div>
                    <span className="text-xs uppercase tracking-widest text-resort-600 font-bold">Booking Step</span>
                    <h3 className="text-2xl sm:text-3xl font-serif font-bold text-stone-900">
                      Reserve {selectedRoom.name}
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedRoom(null)}
                    className="text-xs font-semibold text-stone-500 hover:text-stone-900 underline"
                  >
                    ← Choose Different Room
                  </button>
                </div>

                <form onSubmit={handleConfirmBooking} className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                  <div className="lg:col-span-2 space-y-6">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-stone-700 uppercase tracking-wider mb-1.5">
                          Check-in Date *
                        </label>
                        <input
                          type="date"
                          required
                          value={checkIn}
                          onChange={(e) => setCheckIn(e.target.value)}
                          className="w-full px-4 py-2.5 rounded-xl border border-stone-200 focus:ring-2 focus:ring-resort-500 text-sm bg-stone-50"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-stone-700 uppercase tracking-wider mb-1.5">
                          Check-out Date *
                        </label>
                        <input
                          type="date"
                          required
                          value={checkOut}
                          onChange={(e) => setCheckOut(e.target.value)}
                          className="w-full px-4 py-2.5 rounded-xl border border-stone-200 focus:ring-2 focus:ring-resort-500 text-sm bg-stone-50"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-stone-700 uppercase tracking-wider mb-1.5">
                          Guest Name *
                        </label>
                        <input
                          type="text"
                          required
                          value={guestName}
                          onChange={(e) => setGuestName(e.target.value)}
                          placeholder="Primary guest name"
                          className="w-full px-4 py-2.5 rounded-xl border border-stone-200 focus:ring-2 focus:ring-resort-500 text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-stone-700 uppercase tracking-wider mb-1.5">
                          Contact Phone Number *
                        </label>
                        <input
                          type="tel"
                          required
                          value={guestPhone}
                          onChange={(e) => setGuestPhone(e.target.value)}
                          placeholder="10-digit mobile number"
                          className="w-full px-4 py-2.5 rounded-xl border border-stone-200 focus:ring-2 focus:ring-resort-500 text-sm"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-stone-700 uppercase tracking-wider mb-2">
                        Payment Preference
                      </label>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <label
                          className={`flex items-center gap-3 p-4 rounded-2xl border-2 cursor-pointer transition-all ${
                            paymentMode === 'pay_at_desk'
                              ? 'border-resort-600 bg-resort-50/60'
                              : 'border-stone-200 hover:border-stone-300'
                          }`}
                        >
                          <input
                            type="radio"
                            name="payment_mode"
                            value="pay_at_desk"
                            checked={paymentMode === 'pay_at_desk'}
                            onChange={() => setPaymentMode('pay_at_desk')}
                            className="text-resort-600 focus:ring-resort-500"
                          />
                          <div>
                            <div className="flex items-center gap-1.5 font-bold text-stone-900 text-sm">
                              <Banknote className="w-4 h-4 text-resort-600" />
                              Pay at Desk (On Arrival)
                            </div>
                            <p className="text-xs text-stone-500 mt-0.5">
                              No advance card charge today. Pay at reception upon check-in.
                            </p>
                          </div>
                        </label>

                        <label
                          className={`flex items-center gap-3 p-4 rounded-2xl border-2 cursor-pointer transition-all ${
                            paymentMode === 'online'
                              ? 'border-resort-600 bg-resort-50/60'
                              : 'border-stone-200 hover:border-stone-300'
                          }`}
                        >
                          <input
                            type="radio"
                            name="payment_mode"
                            value="online"
                            checked={paymentMode === 'online'}
                            onChange={() => setPaymentMode('online')}
                            className="text-resort-600 focus:ring-resort-500"
                          />
                          <div>
                            <div className="flex items-center gap-1.5 font-bold text-stone-900 text-sm">
                              <CreditCard className="w-4 h-4 text-resort-600" />
                              Online UPI / Card
                            </div>
                            <p className="text-xs text-stone-500 mt-0.5">
                              Instant digital confirmation via UPI, Cards, or Netbanking.
                            </p>
                          </div>
                        </label>
                      </div>
                    </div>
                  </div>

                  <div className="bg-stone-50 p-6 rounded-2xl border border-stone-200 flex flex-col justify-between">
                    <div>
                      <h4 className="font-serif font-bold text-stone-900 text-lg mb-4">
                        Booking Summary
                      </h4>
                      <div className="space-y-3 text-sm pb-4 border-b border-stone-200">
                        <div className="flex justify-between">
                          <span className="text-stone-600">Rate per night:</span>
                          <span className="font-medium text-stone-900">₹{selectedRoom.price.toLocaleString('en-IN')}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-stone-600">Duration:</span>
                          <span className="font-medium text-stone-900">{nights} night(s)</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-stone-600">Total Guests:</span>
                          <span className="font-medium text-stone-900">{guests} person(s)</span>
                        </div>
                      </div>

                      <div className="pt-4 flex justify-between items-center">
                        <span className="font-bold text-stone-900">Total Payable:</span>
                        <span className="text-2xl font-serif font-bold text-resort-700">
                          ₹{(selectedRoom.price * nights).toLocaleString('en-IN')}
                        </span>
                      </div>
                    </div>

                    <div className="mt-6 pt-4">
                      {!user && (
                        <div className="mb-3 p-3 bg-amber-50 rounded-xl border border-amber-200 text-xs text-amber-800 flex items-start gap-2">
                          <Lock className="w-4 h-4 shrink-0 mt-0.5" />
                          <span>Guest login is strictly required to reserve rooms on Vashudhara.</span>
                        </div>
                      )}

                      <button
                        type="submit"
                        disabled={bookingLoading}
                        className="w-full py-3.5 px-4 rounded-xl bg-resort-600 hover:bg-resort-700 text-white font-semibold text-sm shadow-xl transition-all flex items-center justify-center gap-2 active:scale-95 disabled:opacity-50"
                      >
                        {bookingLoading ? (
                          'Verifying Availability...'
                        ) : user ? (
                          <>
                            <span>Confirm Reservation</span>
                            <ArrowRight className="w-4 h-4" />
                          </>
                        ) : (
                          'Sign In & Book Now'
                        )}
                      </button>
                    </div>
                  </div>
                </form>
              </div>
            )}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {rooms.map((room) => (
            <div
              key={room.id}
              className="bg-white rounded-3xl overflow-hidden border border-stone-200 shadow-xl hover:shadow-2xl transition-all duration-300 flex flex-col group will-change-transform transform-gpu"
            >
              <div className="relative h-64 sm:h-72 overflow-hidden bg-stone-100">
                <img
                  src={room.images?.[0] || 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=1000&q=80'}
                  alt={room.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute top-4 left-4">
                  <span className="px-3.5 py-1 rounded-full bg-stone-900/80 backdrop-blur-md text-white text-xs font-bold uppercase tracking-wider">
                    {room.type}
                  </span>
                </div>
                <div className="absolute bottom-4 right-4">
                  <span className="px-4 py-1.5 rounded-full bg-white/95 backdrop-blur-md text-stone-900 font-serif font-bold text-base shadow-lg">
                    ₹{room.price.toLocaleString('en-IN')} <span className="text-xs font-normal text-stone-600">/ night</span>
                  </span>
                </div>
              </div>

              <div className="p-6 sm:p-8 flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="text-xl font-serif font-bold text-stone-900 group-hover:text-resort-700 transition-colors">
                      {room.name}
                    </h3>
                    <div className="flex items-center gap-1 text-xs font-semibold text-stone-500 shrink-0">
                      <Users className="w-4 h-4 text-resort-600" />
                      <span>{room.capacity} Guests</span>
                    </div>
                  </div>

                  <p className="text-stone-600 text-xs sm:text-sm leading-relaxed mb-6">
                    {room.description}
                  </p>

                  <div className="grid grid-cols-2 gap-2 mb-6">
                    {room.amenities?.map((amenity, idx) => (
                      <div key={idx} className="flex items-center gap-2 text-xs text-stone-700">
                        <Check className="w-3.5 h-3.5 text-resort-600 shrink-0" />
                        <span className="truncate">{amenity}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="pt-4 border-t border-stone-100 flex items-center justify-between gap-4">
                  <div className="text-xs text-emerald-700 font-semibold flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4" />
                    <span>Pay at Desk</span>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleBookClick(room)}
                    className="py-2.5 px-6 rounded-xl bg-stone-900 hover:bg-resort-600 text-white text-xs font-bold transition-all shadow-md active:scale-95 flex items-center gap-2"
                  >
                    <span>Reserve Cottage</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
