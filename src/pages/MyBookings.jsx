import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { CalendarCheck, Clock, MapPin, AlertCircle, ArrowRight, ShieldCheck, Banknote, Utensils, Waves, Calendar } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useModal } from '../context/ModalContext';

export const MyBookings = () => {
  const { user, token, openLoginModal } = useAuth();
  const { showToast } = useModal();
  const navigate = useNavigate();

  const [activeSubTab, setActiveSubTab] = useState('rooms');
  const [bookings, setBookings] = useState([]);
  const [tableBookings, setTableBookings] = useState([]);
  const [poolBookings, setPoolBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!token) {
      setLoading(false);
      return;
    }

    const fetchAllMyBookings = async () => {
      try {
        const [bRes, tbRes, pbRes] = await Promise.all([
          fetch('/api/bookings/my', { headers: { Authorization: `Bearer ${token}` } }),
          fetch('/api/restaurant/bookings/my', { headers: { Authorization: `Bearer ${token}` } }),
          fetch('/api/pool/bookings/my', { headers: { Authorization: `Bearer ${token}` } })
        ]);

        if (bRes.ok) setBookings((await bRes.json()).bookings || []);
        if (tbRes.ok) setTableBookings((await tbRes.json()).table_bookings || []);
        if (pbRes.ok) setPoolBookings((await pbRes.json()).pool_bookings || []);
      } catch (err) {
        showToast('Failed to load your reservations', 'error');
      } finally {
        setLoading(false);
      }
    };

    fetchAllMyBookings();
  }, [token, showToast]);

  if (!user) {
    return (
      <div className="min-h-screen bg-resort-50 pt-36 pb-20 px-4 flex items-center justify-center">
        <div className="bg-white p-8 rounded-3xl border border-stone-200 shadow-xl max-w-md w-full text-center">
          <div className="w-16 h-16 bg-resort-100 text-resort-700 rounded-full flex items-center justify-center mx-auto mb-4">
            <CalendarCheck className="w-8 h-8" />
          </div>
          <h2 className="text-2xl font-serif font-bold text-stone-900 mb-2">
            My Reservations & Passes
          </h2>
          <p className="text-stone-600 text-sm mb-6">
            Please sign in to your guest account to view your cottages, restaurant table bookings, and pool day passes.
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
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-8 mb-8 border-b border-stone-200 gap-4">
          <div>
            <span className="text-xs uppercase tracking-widest text-resort-600 font-bold">
              Guest Dashboard
            </span>
            <h1 className="text-3xl sm:text-4xl font-serif font-bold text-stone-900 mt-1">
              My Reservations & Passes
            </h1>
            <p className="text-stone-600 text-sm mt-1">
              Welcome back, <strong>{user.name || user.email}</strong>. View details of all your reservations.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to="/rooms"
              className="py-2.5 px-5 rounded-xl bg-stone-900 hover:bg-stone-800 text-white font-semibold text-xs transition-all shadow-md flex items-center gap-2"
            >
              <span>Book Cottage</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        <div className="flex flex-wrap gap-2 mb-8">
          <button
            type="button"
            onClick={() => setActiveSubTab('rooms')}
            className={`px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all flex items-center gap-2 ${
              activeSubTab === 'rooms' ? 'bg-stone-900 text-white shadow-md' : 'bg-white text-stone-700 hover:bg-stone-100 border border-stone-200'
            }`}
          >
            <CalendarCheck className="w-4 h-4 text-resort-600" />
            <span>Cottage Stays ({bookings.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveSubTab('tables')}
            className={`px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all flex items-center gap-2 ${
              activeSubTab === 'tables' ? 'bg-stone-900 text-white shadow-md' : 'bg-white text-stone-700 hover:bg-stone-100 border border-stone-200'
            }`}
          >
            <Utensils className="w-4 h-4 text-amber-600" />
            <span>Dining Tables ({tableBookings.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveSubTab('pool')}
            className={`px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all flex items-center gap-2 ${
              activeSubTab === 'pool' ? 'bg-stone-900 text-white shadow-md' : 'bg-white text-stone-700 hover:bg-stone-100 border border-stone-200'
            }`}
          >
            <Waves className="w-4 h-4 text-sky-600" />
            <span>Pool Passes ({poolBookings.length})</span>
          </button>
        </div>

        {activeSubTab === 'rooms' && (
          <div>
            {bookings.length === 0 ? (
              <div className="bg-white rounded-3xl p-12 text-center border border-stone-200 shadow-xl">
                <CalendarCheck className="w-12 h-12 text-stone-300 mx-auto mb-3" />
                <h3 className="text-xl font-serif font-bold text-stone-900 mb-1">No Room Bookings Found</h3>
                <p className="text-xs text-stone-500 max-w-sm mx-auto mb-6">You haven't reserved any cottages yet. Explore our riverside cottages and book with Pay at Desk flexibility.</p>
                <Link to="/rooms" className="py-2.5 px-6 rounded-xl bg-resort-600 text-white text-xs font-bold shadow-md hover:bg-resort-700 transition-all">Explore Cottages</Link>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {bookings.map((b) => (
                  <div key={b.id} className="bg-white rounded-3xl p-6 border border-stone-200 shadow-xl flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between pb-3 mb-4 border-b border-stone-100">
                        <span className="text-xs font-mono font-bold text-resort-800 bg-resort-50 px-2.5 py-1 rounded-lg border border-resort-200">{b.id}</span>
                        <span className="text-[10px] font-bold uppercase px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800">{b.booking_status}</span>
                      </div>
                      <h3 className="text-xl font-serif font-bold text-stone-900 mb-2">{b.room_name}</h3>
                      <div className="space-y-2 text-xs text-stone-600 mb-4">
                        <div className="flex items-center gap-2"><Calendar className="w-4 h-4 text-resort-600" /><span>{b.check_in} to {b.check_out} ({b.nights} night(s))</span></div>
                        <div className="flex items-center gap-2"><MapPin className="w-4 h-4 text-resort-600" /><span>Vashudhara Resort, Bhedaghat</span></div>
                      </div>
                    </div>
                    <div className="pt-4 border-t border-stone-100 flex items-center justify-between">
                      <div><span className="text-[10px] uppercase text-stone-400 font-bold block">Total Amount</span><span className="text-xl font-serif font-bold text-resort-700">₹{b.total_price}</span></div>
                      <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-3 py-1.5 rounded-xl border border-emerald-200">{b.payment_mode === 'pay_at_desk' ? 'Pay at Desk on Arrival' : 'Online Paid'}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeSubTab === 'tables' && (
          <div>
            {tableBookings.length === 0 ? (
              <div className="bg-white rounded-3xl p-12 text-center border border-stone-200 shadow-xl">
                <Utensils className="w-12 h-12 text-stone-300 mx-auto mb-3" />
                <h3 className="text-xl font-serif font-bold text-stone-900 mb-1">No Dining Reservations</h3>
                <p className="text-xs text-stone-500 max-w-sm mx-auto mb-6">Reserve a candlelight dinner or lunch table overlooking our lawns.</p>
                <Link to="/dining" className="py-2.5 px-6 rounded-xl bg-amber-700 text-white text-xs font-bold shadow-md hover:bg-amber-800 transition-all">Reserve Table</Link>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {tableBookings.map((t) => (
                  <div key={t.id} className="bg-white rounded-3xl p-6 border border-stone-200 shadow-xl flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between pb-3 mb-4 border-b border-stone-100">
                        <span className="text-xs font-mono font-bold text-amber-900 bg-amber-50 px-2.5 py-1 rounded-lg border border-amber-200">{t.id}</span>
                        <span className="text-[10px] font-bold uppercase px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800">{t.status}</span>
                      </div>
                      <h3 className="text-xl font-serif font-bold text-stone-900 mb-2">{t.meal_type} Table ({t.seating})</h3>
                      <div className="space-y-2 text-xs text-stone-600 mb-4">
                        <div className="flex items-center gap-2"><Calendar className="w-4 h-4 text-amber-700" /><span>{t.date}</span></div>
                        <div className="flex items-center gap-2"><Clock className="w-4 h-4 text-amber-700" /><span>{t.time_slot}</span></div>
                      </div>
                    </div>
                    <div className="pt-4 border-t border-stone-100 flex items-center justify-between">
                      <span className="text-xs font-bold text-stone-700">{t.guests} Guests</span>
                      <span className="text-xs font-bold text-amber-800 bg-amber-50 px-3 py-1.5 rounded-xl border border-amber-200">Complimentary Reservation</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeSubTab === 'pool' && (
          <div>
            {poolBookings.length === 0 ? (
              <div className="bg-white rounded-3xl p-12 text-center border border-stone-200 shadow-xl">
                <Waves className="w-12 h-12 text-stone-300 mx-auto mb-3" />
                <h3 className="text-xl font-serif font-bold text-stone-900 mb-1">No Pool Day Passes</h3>
                <p className="text-xs text-stone-500 max-w-sm mx-auto mb-6">Enjoy our 80-foot turquoise swimming pool and sun loungers.</p>
                <Link to="/pool" className="py-2.5 px-6 rounded-xl bg-sky-700 text-white text-xs font-bold shadow-md hover:bg-sky-800 transition-all">Book Pool Pass</Link>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {poolBookings.map((p) => (
                  <div key={p.id} className="bg-white rounded-3xl p-6 border border-stone-200 shadow-xl flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between pb-3 mb-4 border-b border-stone-100">
                        <span className="text-xs font-mono font-bold text-sky-900 bg-sky-50 px-2.5 py-1 rounded-lg border border-sky-200">{p.id}</span>
                        <span className="text-[10px] font-bold uppercase px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800">{p.status}</span>
                      </div>
                      <h3 className="text-xl font-serif font-bold text-stone-900 mb-2">Swimming Pool Pass</h3>
                      <div className="space-y-2 text-xs text-stone-600 mb-4">
                        <div className="flex items-center gap-2"><Calendar className="w-4 h-4 text-sky-600" /><span>{p.date}</span></div>
                        <div className="flex items-center gap-2"><Clock className="w-4 h-4 text-sky-600" /><span>{p.slot}</span></div>
                        <div className="text-[11px] text-stone-500">{p.adults} Adults {p.children > 0 && `+ ${p.children} Children`}</div>
                      </div>
                    </div>
                    <div className="pt-4 border-t border-stone-100 flex items-center justify-between">
                      <div><span className="text-[10px] uppercase text-stone-400 font-bold block">Payable at Desk</span><span className="text-xl font-serif font-bold text-sky-900">₹{p.total_price}</span></div>
                      <span className="text-xs font-bold text-sky-800 bg-sky-50 px-3 py-1.5 rounded-xl border border-sky-200">Pay at Pool Desk</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
