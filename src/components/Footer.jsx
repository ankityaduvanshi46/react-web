import React from 'react';
import { Link } from 'react-router-dom';
import { Phone, Mail, MapPin, ShieldCheck, UserCheck, ArrowRight, Clock } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const Footer = () => {
  const { user, openLoginModal, setIsStaffRegisterOpen } = useAuth();

  return (
    <footer className="bg-stone-900 text-stone-300 pt-16 pb-24 sm:pb-16 border-t border-stone-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 pb-12 border-b border-stone-800">
          <div>
            <div className="flex items-center gap-3.5 mb-5">
              <div className="w-14 h-14 rounded-full overflow-hidden border-2 border-resort-400 bg-white p-0.5 shrink-0 shadow-lg">
                <img
                  src="/assets/logo.jpg"
                  alt="Vashudhara Logo"
                  className="w-full h-full object-cover rounded-full"
                />
              </div>
              <div>
                <h3 className="font-serif text-xl font-bold text-white tracking-wide">Vashudhara</h3>
                <p className="text-xs uppercase tracking-widest text-resort-400 font-semibold">Resort & Cottages</p>
              </div>
            </div>
            <p className="text-stone-400 text-sm leading-relaxed mb-4">
              A serene 30-acre natural oasis situated ~1 km from Bhedaghat's Marble Rocks and the roaring Dhuandhar Falls in Jabalpur. Featuring cottages, luxury rooms, swimming pool, and lavish event lawns.
            </p>
            <div className="flex items-center gap-2 text-xs text-resort-300 font-medium">
              <Clock className="w-4 h-4 text-resort-400" />
              <span>Front Desk Open 24/7</span>
            </div>
          </div>

          <div>
            <h4 className="text-white font-serif font-semibold text-lg mb-4">Explore Resort</h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/" className="text-stone-400 hover:text-resort-300 transition-colors">Home</Link>
              </li>
              <li>
                <Link to="/about" className="text-stone-400 hover:text-resort-300 transition-colors">About Our Resort & Story</Link>
              </li>
              <li>
                <Link to="/rooms" className="text-stone-400 hover:text-resort-300 transition-colors">Cottages & Room Booking</Link>
              </li>
              <li>
                <Link to="/dining" className="text-stone-400 hover:text-resort-300 transition-colors">Restaurant & Food Menu</Link>
              </li>
              <li>
                <Link to="/pool" className="text-stone-400 hover:text-resort-300 transition-colors">Swimming Pool & Day Pass</Link>
              </li>
              <li>
                <Link to="/gallery" className="text-stone-400 hover:text-resort-300 transition-colors">Photo & Video Gallery</Link>
              </li>
              <li>
                <Link to="/contact" className="text-stone-400 hover:text-resort-300 transition-colors">Contact & Directions</Link>
              </li>
              <li>
                <Link to="/my-bookings" className="text-stone-400 hover:text-resort-300 transition-colors">My Reservations & Passes</Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-white font-serif font-semibold text-lg mb-4">Contact Information</h4>
            <ul className="space-y-3.5 text-sm">
              <li className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-resort-400 shrink-0 mt-0.5" />
                <span className="text-stone-400">
                  Near Marble Rocks & Dhuandhar Falls, Bhedaghat, Jabalpur, Madhya Pradesh
                </span>
              </li>
              <li className="flex items-center gap-3">
                <Phone className="w-5 h-5 text-resort-400 shrink-0" />
                <a href="tel:+917310166562" className="text-stone-400 hover:text-white transition-colors">
                  +91 7310166562
                </a>
              </li>
              <li className="flex items-center gap-3">
                <Mail className="w-5 h-5 text-resort-400 shrink-0" />
                <a href="mailto:vashudharar@gmail.com" className="text-stone-400 hover:text-white transition-colors">
                  vashudharar@gmail.com
                </a>
              </li>
            </ul>
          </div>

          <div className="bg-stone-800/80 p-6 rounded-3xl border border-stone-700/60 shadow-xl">
            <div className="flex items-center gap-2 text-resort-300 text-sm font-bold uppercase tracking-wider mb-2">
              <ShieldCheck className="w-5 h-5 text-resort-400" />
              Staff & Admin Portal
            </div>
            <p className="text-xs text-stone-400 leading-relaxed mb-4">
              Authorized access for resort management, front desk operations, media updates, and employment applications.
            </p>
            <div className="flex flex-col gap-2.5">
              {user && (user.role === 'staff' || user.role === 'superadmin') ? (
                <Link
                  to={user.role === 'superadmin' ? '/admin' : '/staff'}
                  className="flex items-center justify-between w-full py-2.5 px-4 rounded-xl bg-resort-600 hover:bg-resort-500 text-white text-xs font-bold transition-all shadow-md"
                >
                  <span>Open {user.role === 'superadmin' ? 'Admin Console' : 'Staff Portal'}</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              ) : (
                <button
                  type="button"
                  onClick={() => openLoginModal('staff_login')}
                  className="flex items-center justify-between w-full py-2.5 px-4 rounded-xl bg-stone-700 hover:bg-stone-600 text-white text-xs font-bold transition-all"
                >
                  <span>Staff / Admin Login</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              )}

              <button
                type="button"
                onClick={() => setIsStaffRegisterOpen(true)}
                className="flex items-center justify-between w-full py-2.5 px-4 rounded-xl bg-stone-900/80 hover:bg-stone-900 text-resort-300 text-xs font-medium border border-stone-700 transition-all"
              >
                <div className="flex items-center gap-2">
                  <UserCheck className="w-3.5 h-3.5" />
                  <span>Apply as Staff</span>
                </div>
                <ArrowRight className="w-3.5 h-3.5 text-stone-500" />
              </button>
            </div>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-stone-500">
          <p>© {new Date().getFullYear()} Vashudhara Resort & Cottages. All rights reserved.</p>
          <p className="text-center sm:text-right">
            Bhedaghat, Jabalpur · Super Admin: ankityadavlko46@gmail.com
          </p>
        </div>
      </div>
    </footer>
  );
};
