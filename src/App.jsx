import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ModalProvider } from './context/ModalContext';
import { Preloader } from './components/Preloader';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { FloatingContacts } from './components/FloatingContacts';
import { AuthModal } from './components/AuthModal';
import { StaffRegisterModal } from './components/StaffRegisterModal';

import { Home } from './pages/Home';
import { About } from './pages/About';
import { Rooms } from './pages/Rooms';
import { Dining } from './pages/Dining';
import { Pool } from './pages/Pool';
import { Gallery } from './pages/Gallery';
import { Contact } from './pages/Contact';
import { MyBookings } from './pages/MyBookings';
import { StaffPortal } from './pages/StaffPortal';
import { AdminConsole } from './pages/AdminConsole';

const ScrollToTop = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
};

export function App() {
  return (
    <AuthProvider>
      <ModalProvider>
        <Router>
          <ScrollToTop />
          <Preloader />
          <div className="flex flex-col min-h-screen bg-resort-50 text-stone-800">
            <Navbar />
            <main className="flex-grow">
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/about" element={<About />} />
                <Route path="/rooms" element={<Rooms />} />
                <Route path="/dining" element={<Dining />} />
                <Route path="/restaurant" element={<Dining />} />
                <Route path="/pool" element={<Pool />} />
                <Route path="/gallery" element={<Gallery />} />
                <Route path="/contact" element={<Contact />} />
                <Route path="/my-bookings" element={<MyBookings />} />
                <Route path="/staff" element={<StaffPortal />} />
                <Route path="/admin" element={<AdminConsole />} />
                <Route path="*" element={<Home />} />
              </Routes>
            </main>
            <Footer />
            <FloatingContacts />
            <AuthModal />
            <StaffRegisterModal />
          </div>
        </Router>
      </ModalProvider>
    </AuthProvider>
  );
}

export default App;
