import React from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Sparkles, Compass, ShieldCheck, HeartHandshake, Trees, Waves, Utensils, Award, ArrowRight, Sun, Moon, Feather, Clock } from 'lucide-react';

export const About = () => {
  return (
    <div className="min-h-screen bg-resort-50 pt-28 pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-resort-100 border border-resort-200 text-xs font-bold uppercase tracking-widest text-resort-800 mb-3">
            <Sparkles className="w-3.5 h-3.5 text-resort-600" />
            Our Story & Heritage
          </div>
          <h1 className="text-4xl sm:text-5xl font-serif font-bold text-stone-900 mb-4">
            About Vashudhara Resort & Cottages
          </h1>
          <p className="text-stone-600 text-base sm:text-lg leading-relaxed">
            Where unhurried natural tranquility meets authentic Madhya Pradesh hospitality across 30 sprawling acres in Bhedaghat, Jabalpur.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center mb-20">
          <div className="space-y-6">
            <h2 className="text-2xl sm:text-3xl font-serif font-bold text-stone-900 leading-tight">
              A 30-Acre Natural Sanctuary in the Heart of Central India
            </h2>
            <p className="text-stone-600 leading-relaxed text-sm sm:text-base">
              Vashudhara Resort & Cottages was established to offer travelers an authentic riverside retreat that balances modern luxury with ecological harmony. Situated just 1 km from the iconic Bhedaghat Marble Rocks gorge, our 30-acre property features lush landscaped lawns, traditional stone cottages, blooming fruit groves, and expansive banquet spaces.
            </p>
            <p className="text-stone-600 leading-relaxed text-sm sm:text-base">
              Whether you are visiting for the world-renowned full-moon boat rides through the marble canyons, witnessing the thunderous cascade of Dhuandhar Falls, offering prayers at the sacred Narmada Aarti, or hosting a destination wedding, Vashudhara provides an unparalleled experience of peace, luxury, and warmth.
            </p>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 pt-2">
              <div className="p-4 bg-white rounded-2xl border border-stone-100 shadow-sm text-center">
                <span className="block text-2xl font-serif font-bold text-resort-600">30+</span>
                <span className="text-xs text-stone-500 font-medium">Acres of Greens</span>
              </div>
              <div className="p-4 bg-white rounded-2xl border border-stone-100 shadow-sm text-center">
                <span className="block text-2xl font-serif font-bold text-resort-600">1 km</span>
                <span className="text-xs text-stone-500 font-medium">From Marble Rocks</span>
              </div>
              <div className="p-4 bg-white rounded-2xl border border-stone-100 shadow-sm text-center col-span-2 sm:col-span-1">
                <span className="block text-2xl font-serif font-bold text-resort-600">2,000</span>
                <span className="text-xs text-stone-500 font-medium">Lawn Capacity</span>
              </div>
            </div>
          </div>

          <div className="relative">
            <div className="rounded-3xl overflow-hidden shadow-2xl border-4 border-white">
              <img
                src="https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1000&q=80"
                alt="Vashudhara Resort Lawns and Cottages"
                className="w-full h-[440px] object-cover will-change-transform transform-gpu"
              />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-3xl p-8 sm:p-12 border border-stone-200 shadow-xl mb-20">
          <div className="text-center max-w-3xl mx-auto mb-12">
            <h3 className="text-2xl sm:text-3xl font-serif font-bold text-stone-900 mb-3">
              The Magic of Bhedaghat & Marble Rocks
            </h3>
            <p className="text-stone-600 text-sm sm:text-base">
              Bhedaghat is renowned worldwide for its 100-foot magnesian limestone cliffs carved by the Holy Narmada River over millions of years.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="p-6 rounded-2xl bg-resort-50/70 border border-resort-200">
              <div className="w-12 h-12 rounded-xl bg-resort-200 text-resort-800 flex items-center justify-center font-bold mb-4">
                <Moon className="w-6 h-6" />
              </div>
              <h4 className="font-serif font-bold text-stone-900 text-lg mb-2">Moonlight Boat Rides</h4>
              <p className="text-xs sm:text-sm text-stone-600 leading-relaxed">
                On Sharad Purnima and full moon nights, the white marble cliffs shimmer like silver under the moonlight, creating an ethereal boating experience along the river gorge.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-amber-50/70 border border-amber-200">
              <div className="w-12 h-12 rounded-xl bg-amber-200 text-amber-800 flex items-center justify-center font-bold mb-4">
                <Waves className="w-6 h-6" />
              </div>
              <h4 className="font-serif font-bold text-stone-900 text-lg mb-2">Dhuandhar Waterfalls</h4>
              <p className="text-xs sm:text-sm text-stone-600 leading-relaxed">
                The massive Narmada River narrows into a 30-meter gorge and plunges with tremendous force, generating clouds of misty spray nicknamed "Smoke Cascade" (Dhuan Dhar).
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-emerald-50/70 border border-emerald-200">
              <div className="w-12 h-12 rounded-xl bg-emerald-200 text-emerald-800 flex items-center justify-center font-bold mb-4">
                <Feather className="w-6 h-6" />
              </div>
              <h4 className="font-serif font-bold text-stone-900 text-lg mb-2">Chausath Yogini Temple</h4>
              <p className="text-xs sm:text-sm text-stone-600 leading-relaxed">
                Built in the 10th century during the Kalachuri dynasty, this circular hilltop temple houses 64 intricately carved stone idols of Yoginis and offers panoramic river views.
              </p>
            </div>
          </div>
        </div>

        <div className="bg-stone-900 rounded-3xl p-8 sm:p-12 text-white shadow-2xl relative overflow-hidden">
          <div className="relative z-10 max-w-3xl mx-auto text-center">
            <h3 className="text-2xl sm:text-3xl font-serif font-bold text-white mb-4">
              Best Time to Visit Bhedaghat & Jabalpur
            </h3>
            <p className="text-stone-300 text-sm sm:text-base leading-relaxed mb-8">
              October to April offers pleasant winter weather with daytime temperatures around 20°C–25°C, ideal for boat rides, temple visits, and poolside relaxation.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-4">
              <Link
                to="/rooms"
                className="py-3 px-8 rounded-full bg-resort-600 hover:bg-resort-500 text-white font-semibold text-sm transition-all shadow-lg active:scale-95 flex items-center gap-2"
              >
                <span>Reserve Your Stay</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/contact"
                className="py-3 px-8 rounded-full border border-white/30 hover:bg-white/10 text-white font-semibold text-sm transition-all"
              >
                Contact Directions Desk
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
