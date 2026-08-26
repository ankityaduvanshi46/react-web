import React, { useState, useEffect } from 'react';
import { Utensils, Sparkles, Clock, Calendar, Users, CheckCircle2, ArrowRight, ShieldCheck, HeartHandshake, Coffee, Award, Star, Search, Filter } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useModal } from '../context/ModalContext';

export const Dining = () => {
  const { user, token, openLoginModal } = useAuth();
  const { showToast, showAlert } = useModal();

  const [menuItems, setMenuItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedFilter, setSelectedFilter] = useState('all');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchTerm, setSearchTerm] = useState('');

  const [date, setDate] = useState('');
  const [timeSlot, setTimeSlot] = useState('7:30 PM - 9:00 PM (Dinner)');
  const [guests, setGuests] = useState('2');
  const [seating, setSeating] = useState('Garden Open-Air');
  const [mealType, setMealType] = useState('Dinner');
  const [specialRequests, setSpecialRequests] = useState('');
  const [bookingLoading, setBookingLoading] = useState(false);
  const [bookingSuccess, setBookingSuccess] = useState(null);

  useEffect(() => {
    const fetchMenu = async () => {
      try {
        const res = await fetch('/api/restaurant/menu');
        if (res.ok) {
          const data = await res.json();
          setMenuItems(data.menu || []);
        }
      } catch (err) {
      } finally {
        setLoading(false);
      }
    };
    fetchMenu();
  }, []);

  const handleTableBooking = async (e) => {
    e.preventDefault();

    if (!user) {
      openLoginModal('login');
      showToast('Please sign in to reserve a restaurant table', 'info');
      return;
    }

    if (!date || !timeSlot) {
      showAlert({
        title: 'Date & Time Required',
        message: 'Please select both a date and time slot for your table reservation.',
        type: 'warning'
      });
      return;
    }

    setBookingLoading(true);

    try {
      const res = await fetch('/api/restaurant/book', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          date,
          time_slot: timeSlot,
          guests: parseInt(guests, 10),
          seating,
          meal_type: mealType,
          special_requests: specialRequests,
          guest_name: user.name,
          guest_email: user.email,
          guest_phone: user.phone
        })
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to reserve table');
      }

      setBookingSuccess(data.booking);
      showToast('Table reserved successfully!', 'success');
    } catch (err) {
      showAlert({
        title: 'Reservation Error',
        message: err.message || 'Could not complete table reservation.',
        type: 'error'
      });
    } finally {
      setBookingLoading(false);
    }
  };

  const categories = ['All', 'Veg Starters', 'Non-Veg Starters', 'Veg Main Course', 'Non-Veg Main Course', 'Biryani & Rice', 'Breads', 'Desserts'];

  const filteredMenu = menuItems.filter((item) => {
    const matchesVeg = selectedFilter === 'all' || item.type === selectedFilter;
    const matchesCat = selectedCategory === 'All' || item.category === selectedCategory;
    const matchesSearch = !searchTerm || item.name.toLowerCase().includes(searchTerm.toLowerCase()) || item.description.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesVeg && matchesCat && matchesSearch;
  });

  return (
    <div className="min-h-screen bg-resort-50 pt-28 pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-amber-100 border border-amber-200 text-xs font-bold uppercase tracking-widest text-amber-900 mb-3">
            <Utensils className="w-3.5 h-3.5 text-amber-700" />
            Gourmet Dining Experience
          </div>
          <h1 className="text-4xl sm:text-5xl font-serif font-bold text-stone-900 mb-4">
            Vashudhara Multi-Cuisine Restaurant
          </h1>
          <p className="text-stone-600 text-base sm:text-lg leading-relaxed">
            Delight your palate with authentic Bundelkhandi delicacies, royal Mughlai curries, sizzling clay-oven kebabs, and continental treats overlooking scenic lush lawns.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10 mb-20">
          <div className="lg:col-span-2 bg-white rounded-3xl p-6 sm:p-10 border border-stone-200 shadow-xl">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 mb-6 border-b border-stone-100 gap-4">
              <div>
                <span className="text-xs uppercase tracking-widest text-amber-700 font-bold">Instant Confirmation</span>
                <h2 className="text-2xl sm:text-3xl font-serif font-bold text-stone-900">
                  Reserve a Dining Table
                </h2>
              </div>
              <div className="flex items-center gap-2 text-xs font-semibold text-emerald-700 bg-emerald-50 px-3 py-1.5 rounded-full border border-emerald-200">
                <CheckCircle2 className="w-4 h-4" />
                <span>Complimentary Table Booking</span>
              </div>
            </div>

            {bookingSuccess ? (
              <div className="text-center py-10">
                <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-4">
                  <CheckCircle2 className="w-10 h-10" />
                </div>
                <h3 className="text-2xl font-serif font-bold text-stone-900 mb-2">
                  Table Confirmed!
                </h3>
                <p className="text-stone-600 text-sm max-w-md mx-auto mb-6">
                  Reservation ID: <strong className="text-stone-900">{bookingSuccess.id}</strong>. Your table has been reserved for <strong>{bookingSuccess.date}</strong> at <strong>{bookingSuccess.time_slot}</strong> ({bookingSuccess.seating}).
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setBookingSuccess(null);
                    setDate('');
                  }}
                  className="py-2.5 px-6 rounded-xl bg-resort-600 hover:bg-resort-700 text-white text-xs font-bold transition-all shadow-md"
                >
                  Reserve Another Table
                </button>
              </div>
            ) : (
              <form onSubmit={handleTableBooking} className="space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-stone-700 uppercase tracking-wider mb-1.5">
                      Dining Date *
                    </label>
                    <div className="relative">
                      <Calendar className="w-4 h-4 text-amber-700 absolute left-3.5 top-3.5" />
                      <input
                        type="date"
                        required
                        value={date}
                        onChange={(e) => setDate(e.target.value)}
                        className="w-full pl-10 pr-3 py-2.5 rounded-xl border border-stone-200 text-sm focus:ring-2 focus:ring-amber-500 bg-stone-50"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-stone-700 uppercase tracking-wider mb-1.5">
                      Preferred Time Slot *
                    </label>
                    <div className="relative">
                      <Clock className="w-4 h-4 text-amber-700 absolute left-3.5 top-3.5" />
                      <select
                        value={timeSlot}
                        onChange={(e) => setTimeSlot(e.target.value)}
                        className="w-full pl-10 pr-3 py-2.5 rounded-xl border border-stone-200 text-sm focus:ring-2 focus:ring-amber-500 bg-white"
                      >
                        <option value="8:00 AM - 10:30 AM (Breakfast Buffet)">8:00 AM - 10:30 AM (Breakfast Buffet)</option>
                        <option value="12:30 PM - 2:30 PM (Lunch)">12:30 PM - 2:30 PM (Lunch)</option>
                        <option value="4:00 PM - 6:30 PM (Hi-Tea & Snacks)">4:00 PM - 6:30 PM (Hi-Tea & Snacks)</option>
                        <option value="7:30 PM - 9:00 PM (Dinner Slot 1)">7:30 PM - 9:00 PM (Dinner Slot 1)</option>
                        <option value="9:00 PM - 11:00 PM (Dinner Slot 2)">9:00 PM - 11:00 PM (Dinner Slot 2)</option>
                      </select>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-stone-700 uppercase tracking-wider mb-1.5">
                      Total Guests
                    </label>
                    <div className="relative">
                      <Users className="w-4 h-4 text-amber-700 absolute left-3.5 top-3.5" />
                      <select
                        value={guests}
                        onChange={(e) => setGuests(e.target.value)}
                        className="w-full pl-10 pr-3 py-2.5 rounded-xl border border-stone-200 text-sm focus:ring-2 focus:ring-amber-500 bg-white"
                      >
                        <option value="1">1 Person</option>
                        <option value="2">2 Persons (Couple)</option>
                        <option value="4">4 Persons (Family)</option>
                        <option value="6">6 Persons</option>
                        <option value="8">8+ Persons (Group)</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-stone-700 uppercase tracking-wider mb-1.5">
                      Seating Ambience
                    </label>
                    <select
                      value={seating}
                      onChange={(e) => setSeating(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-xl border border-stone-200 text-sm focus:ring-2 focus:ring-amber-500 bg-white"
                    >
                      <option value="Garden Open-Air">Garden Open-Air Lawn</option>
                      <option value="Poolside Candlelight">Poolside Candlelight</option>
                      <option value="Indoor Royal AC">Indoor Royal AC Hall</option>
                      <option value="Private Gazebo">Private Gazebo</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-stone-700 uppercase tracking-wider mb-1.5">
                      Meal Type
                    </label>
                    <select
                      value={mealType}
                      onChange={(e) => setMealType(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-xl border border-stone-200 text-sm focus:ring-2 focus:ring-amber-500 bg-white"
                    >
                      <option value="Dinner">Dinner</option>
                      <option value="Lunch">Lunch</option>
                      <option value="Breakfast Buffet">Breakfast Buffet</option>
                      <option value="Evening High Tea">Evening High Tea</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-stone-700 uppercase tracking-wider mb-1.5">
                    Special Dietary / Celebration Requests (Optional)
                  </label>
                  <textarea
                    rows={2}
                    value={specialRequests}
                    onChange={(e) => setSpecialRequests(e.target.value)}
                    placeholder="e.g. Birthday cake request, Jain food preference, anniversary table decor..."
                    className="w-full px-4 py-2.5 rounded-xl border border-stone-200 text-sm focus:ring-2 focus:ring-amber-500"
                  />
                </div>

                <button
                  type="submit"
                  disabled={bookingLoading}
                  className="w-full py-3.5 px-6 rounded-xl bg-amber-700 hover:bg-amber-800 text-white font-semibold text-sm shadow-lg transition-all flex items-center justify-center gap-2 active:scale-95 disabled:opacity-50"
                >
                  {bookingLoading ? (
                    'Confirming Table...'
                  ) : (
                    <>
                      <span>Confirm Table Reservation</span>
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
                Dining Highlights
              </h3>
              <div className="space-y-4 text-sm">
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-lg bg-amber-100 text-amber-800 flex items-center justify-center shrink-0 font-bold">
                    1
                  </div>
                  <div>
                    <h4 className="font-bold text-stone-900">Separate Veg & Non-Veg Kitchens</h4>
                    <p className="text-xs text-stone-500">Strict hygiene protocols with independent cookware & storage.</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-lg bg-amber-100 text-amber-800 flex items-center justify-center shrink-0 font-bold">
                    2
                  </div>
                  <div>
                    <h4 className="font-bold text-stone-900">Fresh Narmada River Fish</h4>
                    <p className="text-xs text-stone-500">Locally sourced catch prepared with signature spices.</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-lg bg-amber-100 text-amber-800 flex items-center justify-center shrink-0 font-bold">
                    3
                  </div>
                  <div>
                    <h4 className="font-bold text-stone-900">Candlelight Garden Dinners</h4>
                    <p className="text-xs text-stone-500">Romantic lawn setups under star-lit Bhedaghat skies.</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-stone-900 text-white rounded-3xl p-6 sm:p-8 shadow-xl">
              <h4 className="font-serif font-bold text-xl mb-2 text-amber-400">Timings & Room Service</h4>
              <p className="text-xs text-stone-300 leading-relaxed mb-4">
                In-room cottage dining available 24/7. Breakfast buffet served daily from 7:30 AM to 10:30 AM.
              </p>
              <div className="text-xs text-amber-300 font-semibold flex items-center gap-2">
                <Clock className="w-4 h-4" />
                <span>Restaurant Closes: 11:30 PM</span>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-3xl p-6 sm:p-10 border border-stone-200 shadow-xl mb-12">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-8 mb-8 border-b border-stone-200">
            <div>
              <span className="text-xs uppercase tracking-widest text-amber-700 font-bold">Digital Menu</span>
              <h2 className="text-3xl font-serif font-bold text-stone-900 mt-1">
                Explore Our Food & Beverages Menu
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="inline-flex rounded-2xl bg-stone-100 p-1 border border-stone-200">
                <button
                  type="button"
                  onClick={() => setSelectedFilter('all')}
                  className={`px-4 py-1.5 rounded-xl text-xs font-bold transition-all ${
                    selectedFilter === 'all' ? 'bg-white text-stone-900 shadow-sm' : 'text-stone-600 hover:text-stone-900'
                  }`}
                >
                  All Items
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedFilter('veg')}
                  className={`px-4 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                    selectedFilter === 'veg' ? 'bg-emerald-600 text-white shadow-sm' : 'text-emerald-700 hover:bg-emerald-50'
                  }`}
                >
                  <span className="w-2 h-2 rounded-full bg-emerald-300"></span>
                  Pure Veg
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedFilter('non-veg')}
                  className={`px-4 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                    selectedFilter === 'non-veg' ? 'bg-rose-600 text-white shadow-sm' : 'text-rose-700 hover:bg-rose-50'
                  }`}
                >
                  <span className="w-2 h-2 rounded-full bg-rose-300"></span>
                  Non-Veg
                </button>
              </div>

              <div className="relative">
                <Search className="w-4 h-4 text-stone-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  placeholder="Search dishes..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-9 pr-3 py-1.5 text-xs rounded-xl border border-stone-200 focus:ring-2 focus:ring-amber-500 bg-stone-50"
                />
              </div>
            </div>
          </div>

          <div className="flex gap-2 overflow-x-auto pb-4 mb-8 custom-scrollbar">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-4 py-2 rounded-full text-xs font-bold whitespace-nowrap transition-all ${
                  selectedCategory === cat
                    ? 'bg-amber-700 text-white shadow-md'
                    : 'bg-stone-100 hover:bg-stone-200 text-stone-700'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredMenu.map((item) => (
              <div
                key={item.id}
                className="bg-stone-50 rounded-2xl overflow-hidden border border-stone-200 hover:shadow-xl transition-all duration-300 flex flex-col justify-between group"
              >
                <div className="relative h-48 overflow-hidden bg-stone-200">
                  <img
                    src={item.image}
                    alt={item.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute top-3 left-3 flex items-center gap-1.5">
                    <span
                      className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider flex items-center gap-1 shadow-md ${
                        item.type === 'veg' ? 'bg-emerald-600 text-white' : 'bg-rose-600 text-white'
                      }`}
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-white"></span>
                      {item.type === 'veg' ? 'Veg' : 'Non-Veg'}
                    </span>
                    {item.is_bestseller && (
                      <span className="px-2.5 py-1 rounded-full text-[10px] font-bold uppercase bg-amber-500 text-white shadow-md">
                        ★ Chef Special
                      </span>
                    )}
                  </div>

                  <div className="absolute bottom-3 right-3">
                    <span className="px-3 py-1 rounded-full bg-stone-900/90 backdrop-blur-md text-white font-bold text-sm shadow-lg">
                      ₹{item.price}
                    </span>
                  </div>
                </div>

                <div className="p-5 flex-1 flex flex-col justify-between">
                  <div>
                    <h3 className="font-serif font-bold text-stone-900 text-lg mb-1 group-hover:text-amber-700 transition-colors">
                      {item.name}
                    </h3>
                    <p className="text-stone-600 text-xs leading-relaxed mb-3">
                      {item.description}
                    </p>
                  </div>
                  <div className="text-[11px] font-semibold text-stone-500 uppercase tracking-wider pt-2 border-t border-stone-200/80">
                    {item.category}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
