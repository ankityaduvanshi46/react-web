import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Sparkles, Calendar, Users, MapPin, Waves, Utensils, Trees, PartyPopper, CheckCircle2, ArrowRight, ShieldCheck, Star, HelpCircle, Compass, Clock, Award, Coffee, Sun } from 'lucide-react';

export const Home = () => {
  const [checkIn, setCheckIn] = useState('');
  const [checkOut, setCheckOut] = useState('');
  const [guests, setGuests] = useState('2');
  const [heroImage, setHeroImage] = useState('https://images.unsplash.com/photo-1576013551627-0cc20b96c2a7?auto=format&fit=crop&w=1920&q=80');
  const [openFaq, setOpenFaq] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchHero = async () => {
      try {
        const res = await fetch('/api/gallery');
        if (res.ok) {
          const data = await res.json();
          const heroItem = data.media?.find((m) => m.is_hero);
          if (heroItem && heroItem.url) {
            setHeroImage(heroItem.url);
          }
        }
      } catch (err) {}
    };
    fetchHero();
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    navigate(`/rooms?checkIn=${checkIn}&checkOut=${checkOut}&guests=${guests}`);
  };

  const faqs = [
    {
      q: 'How far is Vashudhara Resort from Bhedaghat Marble Rocks & Dhuandhar Falls?',
      a: 'We are situated approximately 1 km (3–4 minutes drive) from the main Bhedaghat Marble Rocks boating jetty and 1.5 km from the majestic Dhuandhar Waterfalls.'
    },
    {
      q: 'What are the check-in and check-out timings?',
      a: 'Standard Check-in time is 12:00 PM and Check-out is 11:00 AM. Early check-in and late check-out can be requested subject to room availability.'
    },
    {
      q: 'Do you offer Pay at Desk upon arrival?',
      a: 'Yes! Guests can reserve any cottage or room online and choose "Pay at Desk" to pay upon arrival via Cash, UPI, Credit/Debit Cards, or Netbanking without requiring an immediate card charge.'
    },
    {
      q: 'Can Vashudhara host large destination weddings and corporate conferences?',
      a: 'Yes, our 30-acre property features expansive manicured banquet lawns capable of accommodating up to 2,000 guests, with complete stage setups, bridal dressing suites, premium catering, and parking.'
    },
    {
      q: 'Is the swimming pool available to all staying guests?',
      a: 'Yes, our large crystal-clear swimming pool with an attached children safe splash zone is complimentary for all in-house resident guests (operating 7:00 AM to 7:00 PM with clean poolside towels provided).'
    }
  ];

  return (
    <div className="min-h-screen bg-resort-50">
      <section className="relative min-h-[92vh] flex items-center justify-center pt-24 pb-16 px-4 sm:px-6 lg:px-8 overflow-hidden">
        <div className="absolute inset-0 z-0">
          <img
            src={heroImage}
            alt="Vashudhara Resort Grand View"
            className="w-full h-full object-cover brightness-[0.75] will-change-transform transform-gpu"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-stone-950 via-stone-950/40 to-stone-900/30" />
        </div>

        <div className="relative z-10 max-w-5xl mx-auto text-center text-white">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/20 backdrop-blur-md border border-white/30 text-xs sm:text-sm font-semibold uppercase tracking-widest text-resort-200 mb-6 animate-fadeIn">
            <Sparkles className="w-4 h-4 text-resort-300" />
            30-Acre Luxury Haven in Jabalpur
          </div>

          <h1 className="text-3xl sm:text-5xl md:text-6xl lg:text-7xl font-serif font-bold tracking-tight text-white mb-6 leading-tight drop-shadow-xl">
            Where Nature Meets Luxury at <br />
            <span className="text-resort-300 italic font-normal">Vashudhara Resort</span> & Cottages
          </h1>

          <p className="text-base sm:text-lg md:text-xl text-stone-200 max-w-3xl mx-auto font-light leading-relaxed mb-10 drop-shadow">
            Immerse yourself ~1 km from Bhedaghat's Marble Rocks and Dhuandhar Falls. Indulge in private stone cottages, large swimming pool, multi-cuisine dining, and lavish event lawns in Central India.
          </p>

          <div className="max-w-4xl mx-auto bg-white/95 backdrop-blur-md rounded-3xl p-5 sm:p-7 shadow-2xl border border-white/50 text-stone-800">
            <form onSubmit={handleSearch} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="text-left">
                <label className="block text-xs font-bold text-stone-600 uppercase tracking-wider mb-1">
                  Check-in Date
                </label>
                <div className="relative">
                  <Calendar className="w-4 h-4 text-resort-600 absolute left-3.5 top-3.5" />
                  <input
                    type="date"
                    required
                    value={checkIn}
                    onChange={(e) => setCheckIn(e.target.value)}
                    className="w-full pl-10 pr-3 py-2.5 rounded-xl border border-stone-200 text-sm focus:outline-none focus:ring-2 focus:ring-resort-500 bg-white font-medium"
                  />
                </div>
              </div>

              <div className="text-left">
                <label className="block text-xs font-bold text-stone-600 uppercase tracking-wider mb-1">
                  Check-out Date
                </label>
                <div className="relative">
                  <Calendar className="w-4 h-4 text-resort-600 absolute left-3.5 top-3.5" />
                  <input
                    type="date"
                    required
                    value={checkOut}
                    onChange={(e) => setCheckOut(e.target.value)}
                    className="w-full pl-10 pr-3 py-2.5 rounded-xl border border-stone-200 text-sm focus:outline-none focus:ring-2 focus:ring-resort-500 bg-white font-medium"
                  />
                </div>
              </div>

              <div className="text-left">
                <label className="block text-xs font-bold text-stone-600 uppercase tracking-wider mb-1">
                  Guests
                </label>
                <div className="relative">
                  <Users className="w-4 h-4 text-resort-600 absolute left-3.5 top-3.5" />
                  <select
                    value={guests}
                    onChange={(e) => setGuests(e.target.value)}
                    className="w-full pl-10 pr-3 py-2.5 rounded-xl border border-stone-200 text-sm focus:outline-none focus:ring-2 focus:ring-resort-500 bg-white font-medium"
                  >
                    <option value="1">1 Guest</option>
                    <option value="2">2 Guests</option>
                    <option value="3">3 Guests</option>
                    <option value="4">4 Guests</option>
                    <option value="5">5+ Guests (Family)</option>
                  </select>
                </div>
              </div>

              <div className="flex items-end">
                <button
                  type="submit"
                  className="w-full py-3 px-6 bg-resort-600 hover:bg-resort-700 text-white font-semibold text-sm rounded-xl shadow-lg transition-all active:scale-95 flex items-center justify-center gap-2"
                >
                  <span>Check Availability</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </form>
          </div>
        </div>
      </section>

      <section className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="text-xs font-bold uppercase tracking-widest text-resort-600">
            Unrivaled Resort Features
          </span>
          <h2 className="text-3xl sm:text-4xl font-serif font-bold text-stone-900 mt-2 mb-4">
            Everything You Need for a Blissful Getaway
          </h2>
          <p className="text-stone-600 text-sm sm:text-base leading-relaxed">
            From relaxed pool afternoons to monumental family celebrations, Vashudhara Resort offers expansive luxury across our 30-acre estate in Jabalpur.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          <div className="bg-white p-8 rounded-3xl border border-stone-100 shadow-xl hover:shadow-2xl transition-all duration-300 group">
            <div className="w-14 h-14 rounded-2xl bg-resort-100 text-resort-700 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
              <Waves className="w-7 h-7" />
            </div>
            <h3 className="text-xl font-serif font-bold text-stone-900 mb-2">Grand Swimming Pool</h3>
            <p className="text-stone-600 text-sm leading-relaxed mb-3">
              Crystal-clear 80-foot swimming pool with attached children splash zone, poolside sunbeds, and fresh towels.
            </p>
            <span className="text-xs font-semibold text-resort-600">Open 7:00 AM – 7:00 PM</span>
          </div>

          <div className="bg-white p-8 rounded-3xl border border-stone-100 shadow-xl hover:shadow-2xl transition-all duration-300 group">
            <div className="w-14 h-14 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
              <Utensils className="w-7 h-7" />
            </div>
            <h3 className="text-xl font-serif font-bold text-stone-900 mb-2">Multi-Cuisine Dining</h3>
            <p className="text-stone-600 text-sm leading-relaxed mb-3">
              Authentic Indian regional delicacies, Mughlai dishes, Continental flavors, and open-air garden candlelit dining.
            </p>
            <span className="text-xs font-semibold text-amber-700">Buffet & A-la-Carte</span>
          </div>

          <div className="bg-white p-8 rounded-3xl border border-stone-100 shadow-xl hover:shadow-2xl transition-all duration-300 group">
            <div className="w-14 h-14 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
              <PartyPopper className="w-7 h-7" />
            </div>
            <h3 className="text-xl font-serif font-bold text-stone-900 mb-2">Lush Banquet Lawns</h3>
            <p className="text-stone-600 text-sm leading-relaxed mb-3">
              Expansive manicured event lawns accommodating up to 2,000 guests for destination weddings, receptions, and corporate meets.
            </p>
            <span className="text-xs font-semibold text-emerald-700">30,000+ sq ft Space</span>
          </div>

          <div className="bg-white p-8 rounded-3xl border border-stone-100 shadow-xl hover:shadow-2xl transition-all duration-300 group">
            <div className="w-14 h-14 rounded-2xl bg-sky-100 text-sky-700 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
              <MapPin className="w-7 h-7" />
            </div>
            <h3 className="text-xl font-serif font-bold text-stone-900 mb-2">Prime Bhedaghat Location</h3>
            <p className="text-stone-600 text-sm leading-relaxed mb-3">
              Situated just 1 km from the famous Marble Rocks boat ride and Dhuandhar Waterfalls along the sacred Narmada.
            </p>
            <span className="text-xs font-semibold text-sky-700">3 Min from River Gorge</span>
          </div>
        </div>
      </section>

      <section className="py-20 bg-stone-900 text-white relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-resort-400">
                Accommodation Highlights
              </span>
              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-serif font-bold text-white mt-2 mb-6">
                Private Cottages & Deluxe Accommodations
              </h2>
              <p className="text-stone-300 text-base leading-relaxed mb-8">
                Wake up to bird songs and the gentle Narmada mist. Each cottage is crafted with authentic stone and wood aesthetics, modern climate control, plush bedding, and private verandahs.
              </p>

              <div className="space-y-4 mb-8">
                <div className="flex items-center gap-3">
                  <CheckCircle2 className="w-5 h-5 text-resort-400 shrink-0" />
                  <span className="text-stone-200 text-sm">Spacious stand-alone cottages with personal patio gardens</span>
                </div>
                <div className="flex items-center gap-3">
                  <CheckCircle2 className="w-5 h-5 text-resort-400 shrink-0" />
                  <span className="text-stone-200 text-sm">24-hour room service, complimentary high-speed Wi-Fi & breakfast</span>
                </div>
                <div className="flex items-center gap-3">
                  <CheckCircle2 className="w-5 h-5 text-resort-400 shrink-0" />
                  <span className="text-stone-200 text-sm">Pay at Desk / Flexible booking confirmation</span>
                </div>
              </div>

              <Link
                to="/rooms"
                className="inline-flex items-center gap-2 py-3.5 px-8 rounded-full bg-resort-600 hover:bg-resort-500 text-white font-semibold text-sm transition-all shadow-xl active:scale-95"
              >
                <span>View All Rooms & Book Now</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="relative">
              <div className="rounded-3xl overflow-hidden shadow-2xl border-4 border-stone-800">
                <img
                  src="https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=1000&q=80"
                  alt="Luxury Cottage Bedroom"
                  className="w-full h-[400px] object-cover hover:scale-105 transition-transform duration-500 will-change-transform transform-gpu"
                />
              </div>
              <div className="absolute -bottom-6 -left-6 bg-resort-700 p-6 rounded-3xl shadow-2xl border-2 border-stone-800 hidden sm:block">
                <p className="text-xs uppercase tracking-widest text-resort-200 font-bold">Starting from</p>
                <p className="text-2xl font-serif font-bold text-white">₹3,500 <span className="text-xs font-normal">/ night</span></p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="text-xs font-bold uppercase tracking-widest text-resort-600">
            Frequently Asked Questions
          </span>
          <h2 className="text-3xl sm:text-4xl font-serif font-bold text-stone-900 mt-2 mb-4">
            Everything You Need to Know
          </h2>
          <p className="text-stone-600 text-sm sm:text-base">
            Find answers regarding distance to Bhedaghat attractions, booking flexibility, and resort amenities.
          </p>
        </div>

        <div className="max-w-4xl mx-auto space-y-4">
          {faqs.map((faq, idx) => (
            <div
              key={idx}
              className="bg-white rounded-2xl border border-stone-200 shadow-sm overflow-hidden transition-all"
            >
              <button
                type="button"
                onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                className="w-full p-5 sm:p-6 text-left flex items-center justify-between gap-4 focus:outline-none"
              >
                <span className="font-serif font-bold text-stone-900 text-base sm:text-lg">
                  {faq.q}
                </span>
                <span className="w-8 h-8 rounded-full bg-resort-100 text-resort-800 flex items-center justify-center font-bold text-sm shrink-0">
                  {openFaq === idx ? '−' : '+'}
                </span>
              </button>
              {openFaq === idx && (
                <div className="px-5 sm:px-6 pb-6 text-sm text-stone-600 leading-relaxed border-t border-stone-100 pt-4 animate-fadeIn">
                  {faq.a}
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      <section className="py-20 bg-resort-100/60 border-t border-stone-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <span className="text-xs font-bold uppercase tracking-widest text-resort-600">
              Guest Experiences
            </span>
            <h2 className="text-3xl sm:text-4xl font-serif font-bold text-stone-900 mt-2 mb-4">
              Cherished Memories at Vashudhara
            </h2>
            <p className="text-stone-600 text-sm sm:text-base">
              Read how travelers, families, and wedding guests describe their stay near Jabalpur's scenic Marble Rocks.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-white p-8 rounded-3xl border border-stone-100 shadow-lg">
              <div className="flex text-amber-400 mb-4">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-4 h-4 fill-amber-400" />
                ))}
              </div>
              <p className="text-stone-600 text-sm leading-relaxed mb-6">
                "The riverside cottage was simply enchanting! Being barely 5 minutes away from Dhuandhar Falls allowed us to take the morning boat ride without any crowd. The swimming pool is huge and very well maintained."
              </p>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-resort-200 flex items-center justify-center font-bold text-resort-800">
                  AK
                </div>
                <div>
                  <p className="text-sm font-bold text-stone-900">Amit & Kritika Sharma</p>
                  <p className="text-xs text-stone-500">Family Vacation</p>
                </div>
              </div>
            </div>

            <div className="bg-white p-8 rounded-3xl border border-stone-100 shadow-lg">
              <div className="flex text-amber-400 mb-4">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-4 h-4 fill-amber-400" />
                ))}
              </div>
              <p className="text-stone-600 text-sm leading-relaxed mb-6">
                "We hosted our sister's destination wedding reception on Vashudhara's expansive 30-acre lawns. The food, lighting, and hospitality by the staff made it an unforgettable event for 800+ guests."
              </p>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-emerald-200 flex items-center justify-center font-bold text-emerald-800">
                  RV
                </div>
                <div>
                  <p className="text-sm font-bold text-stone-900">Rajesh Verma</p>
                  <p className="text-xs text-stone-500">Wedding Host</p>
                </div>
              </div>
            </div>

            <div className="bg-white p-8 rounded-3xl border border-stone-100 shadow-lg">
              <div className="flex text-amber-400 mb-4">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-4 h-4 fill-amber-400" />
                ))}
              </div>
              <p className="text-stone-600 text-sm leading-relaxed mb-6">
                "Authentic Indian flavors at the restaurant and the convenience of 'Pay at Desk' made booking so smooth. Super clean rooms and peaceful environment away from city noise."
              </p>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-sky-200 flex items-center justify-center font-bold text-sky-800">
                  SM
                </div>
                <div>
                  <p className="text-sm font-bold text-stone-900">Dr. Sneha Mukherjee</p>
                  <p className="text-xs text-stone-500">Weekend Traveler</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
