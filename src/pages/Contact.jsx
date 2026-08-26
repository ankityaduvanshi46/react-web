import React, { useState } from 'react';
import { Phone, Mail, MapPin, Send, MessageCircle, Clock, Sparkles, CheckCircle2, Navigation, Plane, Train, Car } from 'lucide-react';
import { useModal } from '../context/ModalContext';

export const Contact = () => {
  const { showToast } = useModal();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [subject, setSubject] = useState('Room Booking Inquiry');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, phone, subject, message })
      });

      const text = await res.text();
      const data = text ? JSON.parse(text) : {};
      if (!res.ok) {
        throw new Error(data.error || 'Failed to submit inquiry');
      }

      setSubmitted(true);
      showToast('Inquiry sent successfully! Our front desk will contact you.', 'success');
    } catch (err) {
      showToast(err.message || 'Failed to submit form', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-resort-50 pt-28 pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-12">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-resort-100 border border-resort-200 text-xs font-bold uppercase tracking-widest text-resort-800 mb-3">
            <Sparkles className="w-3.5 h-3.5 text-resort-600" />
            Get In Touch
          </div>
          <h1 className="text-4xl sm:text-5xl font-serif font-bold text-stone-900 mb-4">
            Contact & Directions Desk
          </h1>
          <p className="text-stone-600 text-base sm:text-lg">
            Reach out directly for cottage reservations, lawn event quotes, or travel directions across Jabalpur.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10 mb-16">
          <div className="space-y-6">
            <div className="bg-white p-6 sm:p-8 rounded-3xl border border-stone-200 shadow-xl">
              <h3 className="font-serif font-bold text-stone-900 text-xl mb-6">
                Direct Communication
              </h3>

              <div className="space-y-4">
                <a
                  href="https://wa.me/917310166562"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-4 p-4 rounded-2xl bg-emerald-50/80 hover:bg-emerald-100 border border-emerald-200 text-emerald-950 transition-colors group"
                >
                  <div className="w-12 h-12 rounded-xl bg-[#25D366] text-white flex items-center justify-center shadow-md shrink-0">
                    <MessageCircle className="w-6 h-6" />
                  </div>
                  <div>
                    <span className="block text-xs font-bold uppercase tracking-wider text-emerald-700">
                      WhatsApp Quick Chat
                    </span>
                    <span className="text-sm font-semibold">+91 7310166562</span>
                  </div>
                </a>

                <a
                  href="tel:+917310166562"
                  className="flex items-center gap-4 p-4 rounded-2xl bg-sky-50/80 hover:bg-sky-100 border border-sky-200 text-sky-950 transition-colors group"
                >
                  <div className="w-12 h-12 rounded-xl bg-sky-600 text-white flex items-center justify-center shadow-md shrink-0">
                    <Phone className="w-6 h-6" />
                  </div>
                  <div>
                    <span className="block text-xs font-bold uppercase tracking-wider text-sky-700">
                      Call Front Desk 24/7
                    </span>
                    <span className="text-sm font-semibold">+91 7310166562</span>
                  </div>
                </a>

                <a
                  href="mailto:vashudharar@gmail.com"
                  className="flex items-center gap-4 p-4 rounded-2xl bg-rose-50/80 hover:bg-rose-100 border border-rose-200 text-rose-950 transition-colors group"
                >
                  <div className="w-12 h-12 rounded-xl bg-rose-600 text-white flex items-center justify-center shadow-md shrink-0">
                    <Mail className="w-6 h-6" />
                  </div>
                  <div>
                    <span className="block text-xs font-bold uppercase tracking-wider text-rose-700">
                      Email Inquiries
                    </span>
                    <span className="text-sm font-semibold break-all">vashudharar@gmail.com</span>
                  </div>
                </a>
              </div>
            </div>

            <div className="bg-white p-6 sm:p-8 rounded-3xl border border-stone-200 shadow-xl">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-xl bg-resort-100 text-resort-700 flex items-center justify-center shrink-0">
                  <MapPin className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="font-serif font-bold text-stone-900 text-base mb-1">
                    Resort Location
                  </h4>
                  <p className="text-stone-600 text-xs sm:text-sm leading-relaxed">
                    Vashudhara Resort & Cottages, ~1 km from Marble Rocks & Boating Jetty, Bhedaghat, Jabalpur, Madhya Pradesh 483053
                  </p>
                  <div className="mt-3 flex items-center gap-2 text-xs text-stone-500 font-medium">
                    <Clock className="w-4 h-4 text-resort-600" />
                    <span>Check-in: 12:00 PM · Check-out: 11:00 AM</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-2">
            <div className="bg-white p-6 sm:p-10 rounded-3xl border border-stone-200 shadow-xl">
              <h3 className="font-serif font-bold text-stone-900 text-2xl mb-2">
                Send Us a Message
              </h3>
              <p className="text-stone-600 text-sm mb-8">
                Fill out the inquiry form below for room reservations, wedding lawn quotes, or group bookings.
              </p>

              {submitted ? (
                <div className="text-center py-12">
                  <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-4">
                    <CheckCircle2 className="w-10 h-10" />
                  </div>
                  <h4 className="font-serif font-bold text-stone-900 text-2xl mb-2">
                    Inquiry Received!
                  </h4>
                  <p className="text-stone-600 max-w-md mx-auto text-sm leading-relaxed mb-6">
                    Thank you for reaching out to Vashudhara Resort. Our team has received your message and will respond via phone or email shortly.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSubmitted(false);
                      setMessage('');
                    }}
                    className="py-2.5 px-6 rounded-xl bg-resort-600 text-white text-xs font-semibold hover:bg-resort-700 transition-colors"
                  >
                    Send Another Message
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <label className="block text-xs font-bold text-stone-700 uppercase tracking-wider mb-1.5">
                        Your Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="e.g. Priyanshu Sharma"
                        className="w-full px-4 py-2.5 rounded-xl border border-stone-200 focus:ring-2 focus:ring-resort-500 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-stone-700 uppercase tracking-wider mb-1.5">
                        Phone Number *
                      </label>
                      <input
                        type="tel"
                        required
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="e.g. 9876543210"
                        className="w-full px-4 py-2.5 rounded-xl border border-stone-200 focus:ring-2 focus:ring-resort-500 text-sm"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <label className="block text-xs font-bold text-stone-700 uppercase tracking-wider mb-1.5">
                        Email Address
                      </label>
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="your.email@example.com"
                        className="w-full px-4 py-2.5 rounded-xl border border-stone-200 focus:ring-2 focus:ring-resort-500 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-stone-700 uppercase tracking-wider mb-1.5">
                        Inquiry Category
                      </label>
                      <select
                        value={subject}
                        onChange={(e) => setSubject(e.target.value)}
                        className="w-full px-4 py-2.5 rounded-xl border border-stone-200 focus:ring-2 focus:ring-resort-500 text-sm bg-white"
                      >
                        <option value="Room Booking Inquiry">Cottage / Room Booking</option>
                        <option value="Wedding / Reception Lawn">Wedding / Reception Lawns</option>
                        <option value="Birthday / Corporate Event">Birthday / Corporate Event</option>
                        <option value="Swimming Pool / Day Pass">Swimming Pool / Day Pass</option>
                        <option value="General Inquiry">General Question</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-stone-700 uppercase tracking-wider mb-1.5">
                      Your Message / Details *
                    </label>
                    <textarea
                      required
                      rows={5}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Please let us know your planned dates, expected number of guests, or any specific requirements..."
                      className="w-full px-4 py-2.5 rounded-xl border border-stone-200 focus:ring-2 focus:ring-resort-500 text-sm"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="py-3.5 px-8 rounded-xl bg-resort-600 hover:bg-resort-700 text-white font-semibold text-sm shadow-lg transition-all flex items-center justify-center gap-2 active:scale-95 disabled:opacity-50"
                  >
                    {loading ? (
                      'Sending Inquiry...'
                    ) : (
                      <>
                        <span>Submit Inquiry</span>
                        <Send className="w-4 h-4" />
                      </>
                    )}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>

        <div className="bg-white rounded-3xl p-8 sm:p-12 border border-stone-200 shadow-xl">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <h3 className="text-2xl sm:text-3xl font-serif font-bold text-stone-900 mb-2">
              How to Reach Vashudhara Resort
            </h3>
            <p className="text-stone-600 text-sm">
              Convenient connectivity from Jabalpur airport, railway hubs, and national highways.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="p-6 rounded-2xl bg-sky-50 border border-sky-100 text-center">
              <Plane className="w-10 h-10 text-sky-700 mx-auto mb-3" />
              <h4 className="font-bold text-stone-900 text-base mb-1">By Air</h4>
              <p className="text-xs text-stone-600 leading-relaxed">
                Jabalpur Airport (JLR / Dumna Airport) is 32 km away (~45 minutes via airport taxi or resort pickup).
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-amber-50 border border-amber-100 text-center">
              <Train className="w-10 h-10 text-amber-700 mx-auto mb-3" />
              <h4 className="font-bold text-stone-900 text-base mb-1">By Train</h4>
              <p className="text-xs text-stone-600 leading-relaxed">
                Jabalpur Junction (JBP) is 22 km (~35 min) and Madan Mahal Station is 18 km (~30 min). Direct cabs available 24/7.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-emerald-50 border border-emerald-100 text-center">
              <Car className="w-10 h-10 text-emerald-700 mx-auto mb-3" />
              <h4 className="font-bold text-stone-900 text-base mb-1">By Road</h4>
              <p className="text-xs text-stone-600 leading-relaxed">
                Smooth 4-lane expressway from Jabalpur city center (Tripuri bypass). On-site free parking for 150+ vehicles.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
