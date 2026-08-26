import React, { useState, useEffect } from 'react';
import { NavLink, Link, useNavigate, useLocation } from 'react-router-dom';
import { Menu, X, User, LogOut, CalendarCheck, Sparkles, ChevronDown } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [userDropdown, setUserDropdown] = useState(false);
  const { user, logout, openLoginModal } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 20) {
        setScrolled(true);
      } else {
        setScrolled(false);
      }
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    setIsOpen(false);
    setUserDropdown(false);
  }, [location.pathname]);

  const navLinks = [
    { name: 'Home', path: '/' },
    { name: 'About', path: '/about' },
    { name: 'Rooms & Booking', path: '/rooms' },
    { name: 'Gallery', path: '/gallery' },
    { name: 'Contact', path: '/contact' },
  ];

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-40 transition-all duration-300 ${
        scrolled
          ? 'bg-white/95 backdrop-blur-md shadow-md py-3'
          : 'bg-gradient-to-b from-white/90 via-white/70 to-transparent py-4 sm:py-5'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between">
          <a
            href="/"
            onClick={(e) => { e.preventDefault(); window.location.href = '/'; }}
            className="flex items-center gap-3 group"
          >
            <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-full overflow-hidden border-2 border-resort-400 bg-transparent shadow-md group-hover:scale-105 transition-transform shrink-0 flex items-center justify-center">
              <img
                src="/assets/logo.jpg"
                alt="Vashudhara Logo"
                className="w-full h-full object-contain rounded-full"
                style={{ background: 'transparent', mixBlendMode: 'multiply' }}
              />
            </div>
            <div className="flex flex-col">
              <span className="font-serif text-lg sm:text-xl font-bold tracking-tight text-stone-900 leading-tight group-hover:text-resort-700 transition-colors">
                Vashudhara
              </span>
              <span className="text-[10px] sm:text-xs uppercase tracking-widest text-resort-600 font-semibold">
                Resort & Cottages
              </span>
            </div>
          </a>

          <nav className="hidden md:flex items-center gap-1 lg:gap-2">
            {navLinks.map((link) => (
              <NavLink
                key={link.path}
                to={link.path}
                className={({ isActive }) =>
                  `px-3.5 py-2 rounded-full text-sm font-medium transition-all ${
                    isActive
                      ? 'bg-resort-600 text-white shadow-sm font-semibold'
                      : 'text-stone-700 hover:text-resort-700 hover:bg-resort-100/60'
                  }`
                }
              >
                {link.name}
              </NavLink>
            ))}
          </nav>

          <div className="hidden md:flex items-center gap-3">
            {user ? (
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setUserDropdown(!userDropdown)}
                  className="flex items-center gap-2 py-2 px-3.5 rounded-full bg-resort-100/80 hover:bg-resort-200/80 text-stone-800 text-sm font-medium border border-resort-200 transition-all"
                >
                  <div className="w-7 h-7 rounded-full bg-resort-600 text-white flex items-center justify-center text-xs font-bold">
                    {user.name ? user.name.charAt(0).toUpperCase() : 'U'}
                  </div>
                  <span className="max-w-[120px] truncate">{user.name || user.email}</span>
                  <ChevronDown className="w-4 h-4 text-stone-500" />
                </button>

                {userDropdown && (
                  <div className="absolute right-0 mt-2 w-56 bg-white rounded-2xl shadow-xl border border-stone-100 py-2 z-50 animate-fadeIn">
                    <div className="px-4 py-2 border-b border-stone-100">
                      <p className="text-xs text-stone-500">Signed in as</p>
                      <p className="text-sm font-bold text-stone-800 truncate">{user.name || user.email}</p>
                      <span className="inline-block mt-1 text-[10px] font-semibold uppercase px-2 py-0.5 bg-resort-100 text-resort-800 rounded-full">
                        {user.role}
                      </span>
                    </div>

                    <Link
                      to="/my-bookings"
                      className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-stone-700 hover:bg-resort-50 hover:text-resort-700 transition-colors"
                      onClick={() => setUserDropdown(false)}
                    >
                      <CalendarCheck className="w-4 h-4 text-resort-600" />
                      My Bookings
                    </Link>

                    {user.role === 'superadmin' && (
                      <Link
                        to="/admin"
                        className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-amber-700 hover:bg-amber-50 transition-colors font-medium"
                        onClick={() => setUserDropdown(false)}
                      >
                        <Sparkles className="w-4 h-4 text-amber-600" />
                        Admin Console
                      </Link>
                    )}

                    {(user.role === 'staff' || user.role === 'superadmin') && (
                      <Link
                        to="/staff"
                        className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-emerald-700 hover:bg-emerald-50 transition-colors font-medium"
                        onClick={() => setUserDropdown(false)}
                      >
                        <User className="w-4 h-4 text-emerald-600" />
                        Staff Portal
                      </Link>
                    )}

                    <button
                      type="button"
                      onClick={() => {
                        setUserDropdown(false);
                        logout();
                        navigate('/');
                      }}
                      className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm text-rose-600 hover:bg-rose-50 transition-colors text-left"
                    >
                      <LogOut className="w-4 h-4 text-rose-500" />
                      Sign Out
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <button
                type="button"
                onClick={() => openLoginModal('login')}
                className="flex items-center gap-2 px-5 py-2.5 rounded-full bg-stone-900 hover:bg-resort-700 text-white text-sm font-semibold shadow-md transition-all active:scale-95"
              >
                <User className="w-4 h-4" />
                Sign In
              </button>
            )}
          </div>

          <div className="flex md:hidden items-center gap-2">
            {!user ? (
              <button
                type="button"
                onClick={() => openLoginModal('login')}
                className="px-3.5 py-1.5 rounded-full bg-stone-900 text-white text-xs font-semibold"
              >
                Sign In
              </button>
            ) : (
              <button
                type="button"
                onClick={() => navigate('/my-bookings')}
                className="p-2 rounded-full bg-resort-100 text-resort-800"
              >
                <CalendarCheck className="w-4 h-4" />
              </button>
            )}
            <button
              type="button"
              onClick={() => setIsOpen(!isOpen)}
              className="p-2 rounded-xl text-stone-700 hover:bg-stone-100 focus:outline-none"
              aria-label="Toggle navigation"
            >
              {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {isOpen && (
        <div className="md:hidden fixed inset-x-0 top-[65px] bg-white border-b border-stone-200 shadow-2xl p-6 animate-fadeIn">
          <div className="flex flex-col gap-3">
            {navLinks.map((link) => (
              <NavLink
                key={link.path}
                to={link.path}
                className={({ isActive }) =>
                  `px-4 py-3 rounded-2xl text-base font-medium transition-colors ${
                    isActive
                      ? 'bg-resort-600 text-white font-semibold'
                      : 'text-stone-700 hover:bg-resort-50'
                  }`
                }
              >
                {link.name}
              </NavLink>
            ))}

            {user && (
              <div className="pt-4 mt-2 border-t border-stone-100 flex flex-col gap-2">
                <div className="px-4 py-2 bg-stone-50 rounded-2xl flex items-center justify-between">
                  <span className="text-sm font-bold text-stone-800">{user.name || user.email}</span>
                  <span className="text-xs font-semibold px-2 py-0.5 bg-resort-100 text-resort-800 rounded-full">
                    {user.role}
                  </span>
                </div>
                <Link
                  to="/my-bookings"
                  className="px-4 py-2.5 text-sm font-medium text-stone-700 hover:bg-stone-50 rounded-xl flex items-center gap-2"
                >
                  <CalendarCheck className="w-4 h-4 text-resort-600" />
                  My Bookings
                </Link>
                {user.role === 'superadmin' && (
                  <Link
                    to="/admin"
                    className="px-4 py-2.5 text-sm font-medium text-amber-700 hover:bg-amber-50 rounded-xl flex items-center gap-2"
                  >
                    <Sparkles className="w-4 h-4 text-amber-600" />
                    Admin Console
                  </Link>
                )}
                {(user.role === 'staff' || user.role === 'superadmin') && (
                  <Link
                    to="/staff"
                    className="px-4 py-2.5 text-sm font-medium text-emerald-700 hover:bg-emerald-50 rounded-xl flex items-center gap-2"
                  >
                    <User className="w-4 h-4 text-emerald-600" />
                    Staff Portal
                  </Link>
                )}
                <button
                  type="button"
                  onClick={() => {
                    logout();
                    navigate('/');
                  }}
                  className="px-4 py-2.5 text-sm font-medium text-rose-600 hover:bg-rose-50 rounded-xl flex items-center gap-2 text-left"
                >
                  <LogOut className="w-4 h-4 text-rose-500" />
                  Sign Out
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
