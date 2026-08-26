import React, { useState } from 'react';
import { Waves, Sparkles, Clock, Calendar, Users, CheckCircle2, ArrowRight, ShieldCheck, Sun, Info, AlertCircle, HeartHandshake } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useModal } from '../context/ModalContext';

export const Pool = () => {
  const { user, token, openLoginModal } = useAuth();
  const { showToast, showAlert } = useModal();

  const [date, setDate] = useState('');
  const [slot, setSlot] = useState('Morning Slot (7:00 AM - 11:00 AM)');
  const [adults, setAdults] = useState('1');
  const [children, setChildren] = useState('0');
  const [lockersRequested, setLockersRequested] = useState(true);
  const [bookingLoading, setBookingLoading] = useState(false);
  const [bookingSuccess, setBookingSuccess] = useState(null);

  const passPriceAdult = 400;
  const passPriceChild = 250;
  const totalAmount = (parseInt(adults, 10) * passPriceAdult) + (parseInt(children, 10) * passPriceChild);

  const handlePoolBooking = async (e) => {
    e.preventDefault();

    if (!user) {
      openLoginModal('login');
      showToast('Please sign in to book swimming pool day passes', 'info');
      return;
    }

    if (!date || !slot) {
      showAlert({
        title: 'Date & Slot Required',
        message: 'Please choose a date and preferred swimming slot.',
        type: 'warning'
      });
      return;
    }

    setBookingLoading(true);

    try {
      const res = await fetch('/api/pool/book', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          date,
          slot,
          adults: parseInt(adults, 10),
          children: parseInt(children, 10),
          lockers_requested: lockersRequested,
          guest_name: user.name,
          guest_email: user.email,
          guest_phone: user.phone
        })
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to book pool pass');
      }

      setBookingSuccess(data.booking);
      showToast('Pool Pass confirmed successfully!', 'success');
    } catch (err) {
      showAlert({
        title: 'Booking Error',
        message: err.message || 'Could not complete pool pass reservation.',
        type: 'error'
      });
    } finally {
      setBookingLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-resort-50 pt-28 pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-sky-100 border border-sky-200 text-xs font-bold uppercase tracking-widest text-sky-900 mb-3">
            <Waves className="w-3.5 h-3.5 text-sky-700" />
            Aqua Leisure & Relaxation
          </div>
          <h1 className="text-4xl sm:text-5xl font-serif font-bold text-stone-900 mb-4">
            Crystal-Clear Swimming Pool & Day Pass
          </h1>
          <p className="text-stone-600 text-base sm:text-lg leading-relaxed">
            Relax beside our 80-foot turquoise lap pool with an attached shallow kids splash pool, sun loungers, fresh towels, and poolside mocktail bar. Complimentary for in-house room guests!
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10 mb-20">
          <div className="lg:col-span-2 bg-white rounded-3xl p-6 sm:p-10 border border-stone-200 shadow-xl">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 mb-6 border-b border-stone-100 gap-4">
              <div>
                <span className="text-xs uppercase tracking-widest text-sky-700 font-bold">Visitor Day Pass</span>
                <h2 className="text-2xl sm:text-3xl font-serif font-bold text-stone-900">
                  Book Swimming Pool Slot
                </h2>
              </div>
              <div className="flex items-center gap-2 text-xs font-semibold text-sky-800 bg-sky-50 px-3 py-1.5 rounded-full border border-sky-200">
                <Sun className="w-4 h-4 text-sky-600" />
                <span>Pay at Pool Reception</span>
              </div>
            </div>

            {bookingSuccess ? (
              <div className="text-center py-10">
                <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-4">
                  <CheckCircle2 className="w-10 h-10" />
                </div>
                <h3 className="text-2xl font-serif font-bold text-stone-900 mb-2">
                  Pool Pass Reserved!
                </h3>
                <p className="text-stone-600 text-sm max-w-md mx-auto mb-6">
                  Pass ID: <strong className="text-stone-900">{bookingSuccess.id}</strong>. Valid for <strong>{bookingSuccess.date}</strong> ({bookingSuccess.slot}). Total Payable: <strong>₹{bookingSuccess.total_price}</strong> at desk.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setBookingSuccess(null);
                    setDate('');
                  }}
                  className="py-2.5 px-6 rounded-xl bg-resort-600 hover:bg-resort-700 text-white text-xs font-bold transition-all shadow-md"
                >
                  Book Another Pass
                </button>
              </div>
            ) : (
              <form onSubmit={handlePoolBooking} className="space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-stone-700 uppercase tracking-wider mb-1.5">
                      Visit Date *
                    </label>
                    <div className="relative">
                      <Calendar className="w-4 h-4 text-sky-700 absolute left-3.5 top-3.5" />
                      <input
                        type="date"
                        required
                        value={date}
                        onChange={(e) => setDate(e.target.value)}
                        className="w-full pl-10 pr-3 py-2.5 rounded-xl border border-stone-200 text-sm focus:ring-2 focus:ring-sky-500 bg-stone-50"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-stone-700 uppercase tracking-wider mb-1.5">
                      Session Time Slot *
                    </label>
                    <div className="relative">
                      <Clock className="w-4 h-4 text-sky-700 absolute left-3.5 top-3.5" />
                      <select
                        value={slot}
                        onChange={(e) => setSlot(e.target.value)}
                        className="w-full pl-10 pr-3 py-2.5 rounded-xl border border-stone-200 text-sm focus:ring-2 focus:ring-sky-500 bg-white"
                      >
                        <option value="Morning Slot (7:00 AM - 11:00 AM)">Morning Slot (7:00 AM - 11:00 AM)</option>
                        <option value="Afternoon Slot (11:30 AM - 3:30 PM)">Afternoon Slot (11:30 AM - 3:30 PM)</option>
                        <option value="Sunset Slot (4:00 PM - 7:00 PM)">Sunset Slot (4:00 PM - 7:00 PM)</option>
                        <option value="Full Day Pass (7:00 AM - 7:00 PM)">Full Day Pass (7:00 AM - 7:00 PM)</option>
                      </select>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-stone-700 uppercase tracking-wider mb-1.5">
                      Adults (₹400 / pass)
                    </label>
                    <select
                      value={adults}
                      onChange={(e) => setAdults(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl border border-stone-200 text-sm focus:ring-2 focus:ring-sky-500 bg-white"
                    >
                      <option value="1">1 Adult (₹400)</option>
                      <option value="2">2 Adults (₹800)</option>
                      <option value="3">3 Adults (₹1,200)</option>
                      <option value="4">4 Adults (₹1,600)</option>
                      <option value="6">6 Adults (₹2,400)</option>
                      <option value="10">10+ Group</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-stone-700 uppercase tracking-wider mb-1.5">
                      Children below 12 yrs (₹250 / pass)
                    </label>
                    <select
                      value={children}
                      onChange={(e) => setChildren(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl border border-stone-200 text-sm focus:ring-2 focus:ring-sky-500 bg-white"
                    >
                      <option value="0">0 Children</option>
                      <option value="1">1 Child (₹250)</option>
                      <option value="2">2 Children (₹500)</option>
                      <option value="3">3 Children (₹750)</option>
                      <option value="4">4 Children (₹1,000)</option>
                    </select>
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-sky-50/70 border border-sky-200 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <input
                      type="checkbox"
                      id="lockers"
                      checked={lockersRequested}
                      onChange={(e) => setLockersRequested(e.target.checked)}
                      className="w-4 h-4 text-sky-600 rounded focus:ring-sky-500"
                    />
                    <label htmlFor="lockers" className="text-xs font-bold text-stone-800 cursor-pointer">
                      Include Complimentary Locker & Towel Service
                    </label>
                  </div>
                  <span className="text-xs font-bold text-sky-800">FREE</span>
                </div>

                <div className="p-4 rounded-2xl bg-stone-100 flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-stone-600">Total Payable at Pool Desk:</span>
                  <span className="text-2xl font-serif font-bold text-sky-900">₹{totalAmount}</span>
                </div>

                <button
                  type="submit"
                  disabled={bookingLoading}
                  className="w-full py-3.5 px-6 rounded-xl bg-sky-700 hover:bg-sky-800 text-white font-semibold text-sm shadow-lg transition-all flex items-center justify-center gap-2 active:scale-95 disabled:opacity-50"
                >
                  {bookingLoading ? (
                    'Generating Pool Pass...'
                  ) : (
                    <>
                      <span>Confirm Pool Pass Reservation</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </form>
            )}
          </div>

          <div className="space-y-6">
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-stone-200 shadow-xl">
              <h3 className="font-serif font-bold text-stone-900 text-xl mb-4">
                Pool Specifications & Rules
              </h3>
              <div className="space-y-3.5 text-xs text-stone-600 leading-relaxed">
                <div className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-sky-600 shrink-0 mt-0.5" />
                  <span><strong>Depth:</strong> 4 ft to 7 ft (Adult pool) | 2 ft (Children splash area)</span>
                </div>
                <div className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-sky-600 shrink-0 mt-0.5" />
                  <span><strong>Water Quality:</strong> Continuous Ozone & Sand filtration with crystal clarity</span>
                </div>
                <div className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-sky-600 shrink-0 mt-0.5" />
                  <span><strong>Dress Code:</strong> Nylon / Lycra swimwear mandatory</span>
                </div>
                <div className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-sky-600 shrink-0 mt-0.5" />
                  <span><strong>Lifeguard:</strong> Certified lifeguard on duty during all open hours</span>
                </div>
                <div className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-sky-600 shrink-0 mt-0.5" />
                  <span><strong>Complimentary:</strong> Free for resident room/cottage guests</span>
                </div>
              </div>
            </div>

            <div className="rounded-3xl overflow-hidden shadow-xl border-4 border-white">
              <img
                src="https://images.unsplash.com/photo-1576013551627-0cc20b96c2a7?auto=format&fit=crop&w=800&q=80"
                alt="Vashudhara Grand Swimming Pool"
                className="w-full h-52 object-cover"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
