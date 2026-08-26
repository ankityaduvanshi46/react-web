import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldCheck, CalendarCheck, MessageSquare, Image, RefreshCw, CheckCircle, Clock, Search, Filter, AlertCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useModal } from '../context/ModalContext';

export const StaffPortal = () => {
  const { user, token, openLoginModal } = useAuth();
  const { showToast } = useModal();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState('bookings');
  const [bookings, setBookings] = useState([]);
  const [queries, setQueries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const [mediaTitle, setMediaTitle] = useState('');
  const [mediaCategory, setMediaCategory] = useState('Resort');
  const [mediaType, setMediaType] = useState('photo');
  const [mediaUrl, setMediaUrl] = useState('');
  const [mediaFileBase64, setMediaFileBase64] = useState('');
  const [uploadingMedia, setUploadingMedia] = useState(false);

  const fetchStaffData = useCallback(async (isSilent = false) => {
    if (!token) return;
    if (!isSilent) setRefreshing(true);

    try {
      const [bookRes, queryRes] = await Promise.all([
        fetch('/api/bookings', { headers: { Authorization: `Bearer ${token}` } }),
        fetch('/api/contact', { headers: { Authorization: `Bearer ${token}` } })
      ]);

      if (bookRes.ok) {
        const bData = await bookRes.json();
        setBookings(bData.bookings || []);
      }

      if (queryRes.ok) {
        const qData = await queryRes.json();
        setQueries(qData.queries || []);
      }
    } catch (err) {
      if (!isSilent) showToast('Failed to sync live staff data', 'error');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [token, showToast]);

  useEffect(() => {
    fetchStaffData();
    const interval = setInterval(() => {
      fetchStaffData(true);
    }, 5000);
    return () => clearInterval(interval);
  }, [fetchStaffData]);

  if (!user || (user.role !== 'staff' && user.role !== 'superadmin')) {
    return (
      <div className="min-h-screen bg-resort-50 pt-36 pb-20 px-4 flex items-center justify-center">
        <div className="bg-white p-8 rounded-3xl border border-stone-200 shadow-xl max-w-md w-full text-center">
          <div className="w-16 h-16 bg-rose-100 text-rose-600 rounded-full flex items-center justify-center mx-auto mb-4">
            <ShieldCheck className="w-8 h-8" />
          </div>
          <h2 className="text-2xl font-serif font-bold text-stone-900 mb-2">
            Staff Portal Access
          </h2>
          <p className="text-stone-600 text-sm mb-6">
            Authorized personnel only. Please sign in with your staff or super admin credentials to continue.
          </p>
          <button
            type="button"
            onClick={() => openLoginModal('staff_login')}
            className="w-full py-3 rounded-xl bg-resort-600 hover:bg-resort-700 text-white font-semibold text-sm shadow-md transition-all"
          >
            Staff / Admin Sign In
          </button>
        </div>
      </div>
    );
  }

  const handleBookingStatus = async (bookingId, status, paymentStatus) => {
    try {
      const res = await fetch(`/api/bookings/${bookingId}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ status, payment_status: paymentStatus })
      });
      if (res.ok) {
        showToast('Booking updated successfully', 'success');
        fetchStaffData(true);
      }
    } catch (err) {
      showToast('Error updating booking', 'error');
    }
  };

  const handleQueryStatus = async (queryId, status) => {
    try {
      const res = await fetch(`/api/contact/${queryId}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ status })
      });
      if (res.ok) {
        showToast('Inquiry status updated', 'success');
        fetchStaffData(true);
      }
    } catch (err) {
      showToast('Error updating status', 'error');
    }
  };

  const handleMediaFileUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      setMediaFileBase64(reader.result);
      setMediaUrl(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleUploadMedia = async (e) => {
    e.preventDefault();
    if (!mediaUrl) {
      showToast('Please provide an image URL or upload a file', 'error');
      return;
    }
    setUploadingMedia(true);

    try {
      const res = await fetch('/api/gallery', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          type: mediaType,
          title: mediaTitle,
          category: mediaCategory,
          url: mediaUrl
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Upload failed');

      showToast('Media uploaded to MongoDB Atlas successfully!', 'success');
      setMediaTitle('');
      setMediaUrl('');
      setMediaFileBase64('');
    } catch (err) {
      showToast(err.message || 'Failed to upload media', 'error');
    } finally {
      setUploadingMedia(false);
    }
  };

  const staffRole = user.staff_role || 'General';

  const filteredBookings = bookings.filter((b) =>
    b.guest_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    b.id?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    b.room_name?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-resort-50 pt-28 pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-stone-200 shadow-xl mb-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 border-b border-stone-100 gap-4">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold text-xl shrink-0">
                {user.name ? user.name.charAt(0).toUpperCase() : 'S'}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="text-2xl sm:text-3xl font-serif font-bold text-stone-900">
                    Staff Portal
                  </h1>
                  <span className="px-3 py-0.5 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 uppercase tracking-wider">
                    {staffRole}
                  </span>
                </div>
                <p className="text-stone-500 text-xs sm:text-sm mt-0.5">
                  Logged in as <strong>{user.name || user.email}</strong> · Real-time 5s live polling active
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => fetchStaffData(false)}
                disabled={refreshing}
                className="p-2.5 rounded-xl border border-stone-200 hover:bg-stone-50 text-stone-700 transition-colors flex items-center gap-2 text-xs font-semibold"
              >
                <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
                <span>Sync Now</span>
              </button>
            </div>
          </div>

          <div className="flex flex-wrap gap-2 pt-6">
            <button
              type="button"
              onClick={() => setActiveTab('bookings')}
              className={`px-5 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider transition-all flex items-center gap-2 ${
                activeTab === 'bookings'
                  ? 'bg-stone-900 text-white shadow-md'
                  : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
              }`}
            >
              <CalendarCheck className="w-4 h-4" />
              <span>Live Bookings ({bookings.length})</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('queries')}
              className={`px-5 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider transition-all flex items-center gap-2 ${
                activeTab === 'queries'
                  ? 'bg-stone-900 text-white shadow-md'
                  : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
              }`}
            >
              <MessageSquare className="w-4 h-4" />
              <span>Guest Inquiries ({queries.length})</span>
            </button>

            {(staffRole === 'Manager' || staffRole === 'Media/Content' || user.role === 'superadmin') && (
              <button
                type="button"
                onClick={() => setActiveTab('media')}
                className={`px-5 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider transition-all flex items-center gap-2 ${
                  activeTab === 'media'
                    ? 'bg-stone-900 text-white shadow-md'
                    : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
                }`}
              >
                <Image className="w-4 h-4" />
                <span>Upload Gallery Media</span>
              </button>
            )}
          </div>
        </div>

        {activeTab === 'bookings' && (
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-stone-200 shadow-xl">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 mb-6 border-b border-stone-100 gap-4">
              <h3 className="text-xl font-serif font-bold text-stone-900">
                All Guest Reservations
              </h3>
              <div className="relative max-w-xs w-full">
                <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-3" />
                <input
                  type="text"
                  placeholder="Search guest or booking ID..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 rounded-xl border border-stone-200 text-xs focus:ring-2 focus:ring-resort-500"
                />
              </div>
            </div>

            {filteredBookings.length === 0 ? (
              <div className="text-center py-12 text-stone-400 text-sm">
                No bookings found matching your search.
              </div>
            ) : (
              <div className="overflow-x-auto custom-scrollbar">
                <table className="w-full text-left text-xs text-stone-700">
                  <thead className="bg-stone-50 uppercase tracking-wider font-bold text-stone-600 border-b border-stone-200">
                    <tr>
                      <th className="py-3.5 px-4">Booking ID</th>
                      <th className="py-3.5 px-4">Guest Details</th>
                      <th className="py-3.5 px-4">Room / Cottage</th>
                      <th className="py-3.5 px-4">Stay Dates</th>
                      <th className="py-3.5 px-4">Amount</th>
                      <th className="py-3.5 px-4">Payment</th>
                      <th className="py-3.5 px-4">Status</th>
                      <th className="py-3.5 px-4">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100">
                    {filteredBookings.map((b) => (
                      <tr key={b.id} className="hover:bg-stone-50/70 transition-colors">
                        <td className="py-3.5 px-4 font-mono font-bold text-stone-900">{b.id}</td>
                        <td className="py-3.5 px-4">
                          <p className="font-bold text-stone-900">{b.guest_name}</p>
                          <p className="text-stone-500 text-[11px]">{b.guest_phone || b.guest_email}</p>
                        </td>
                        <td className="py-3.5 px-4 font-semibold text-stone-800">{b.room_name}</td>
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          {b.check_in} → {b.check_out}
                          <span className="block text-[10px] text-stone-500">{b.nights} night(s) · {b.guests} guest(s)</span>
                        </td>
                        <td className="py-3.5 px-4 font-bold text-resort-700">
                          ₹{b.total_price?.toLocaleString('en-IN')}
                        </td>
                        <td className="py-3.5 px-4">
                          <span
                            className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase ${
                              b.payment_status?.includes('Completed')
                                ? 'bg-emerald-100 text-emerald-800'
                                : 'bg-amber-100 text-amber-800'
                            }`}
                          >
                            {b.payment_status}
                          </span>
                        </td>
                        <td className="py-3.5 px-4">
                          <span
                            className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase ${
                              b.booking_status === 'Confirmed'
                                ? 'bg-emerald-100 text-emerald-800'
                                : b.booking_status === 'Checked-in'
                                ? 'bg-sky-100 text-sky-800'
                                : b.booking_status === 'Cancelled'
                                ? 'bg-rose-100 text-rose-800'
                                : 'bg-stone-100 text-stone-800'
                            }`}
                          >
                            {b.booking_status}
                          </span>
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="flex items-center gap-1.5">
                            {b.booking_status !== 'Checked-in' && (
                              <button
                                type="button"
                                onClick={() => handleBookingStatus(b.id, 'Checked-in', 'Completed')}
                                className="px-2 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-[10px] font-bold"
                              >
                                Check In
                              </button>
                            )}
                            {b.booking_status === 'Checked-in' && (
                              <button
                                type="button"
                                onClick={() => handleBookingStatus(b.id, 'Checked-out', 'Completed')}
                                className="px-2 py-1 bg-stone-800 hover:bg-stone-900 text-white rounded-lg text-[10px] font-bold"
                              >
                                Check Out
                              </button>
                            )}
                            {b.booking_status !== 'Cancelled' && (
                              <button
                                type="button"
                                onClick={() => handleBookingStatus(b.id, 'Cancelled', b.payment_status)}
                                className="px-2 py-1 bg-rose-100 hover:bg-rose-200 text-rose-700 rounded-lg text-[10px] font-bold"
                              >
                                Cancel
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {activeTab === 'queries' && (
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-stone-200 shadow-xl">
            <h3 className="text-xl font-serif font-bold text-stone-900 mb-6">
              Guest Contact Submissions & Event Inquiries
            </h3>

            {queries.length === 0 ? (
              <div className="text-center py-12 text-stone-400 text-sm">
                No inquiries submitted yet.
              </div>
            ) : (
              <div className="space-y-4">
                {queries.map((q) => (
                  <div
                    key={q.id}
                    className="p-5 rounded-2xl border border-stone-200 bg-stone-50/50 hover:bg-white transition-all space-y-3"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div>
                        <span className="text-xs uppercase tracking-wider font-bold text-resort-600">
                          {q.subject}
                        </span>
                        <h4 className="text-base font-bold text-stone-900">{q.name}</h4>
                      </div>
                      <div className="flex items-center gap-2">
                        <span
                          className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                            q.status === 'read' ? 'bg-stone-200 text-stone-700' : 'bg-emerald-100 text-emerald-800'
                          }`}
                        >
                          {q.status}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleQueryStatus(q.id, q.status === 'read' ? 'unread' : 'read')}
                          className="text-xs text-resort-700 font-semibold underline"
                        >
                          Mark as {q.status === 'read' ? 'Unread' : 'Read'}
                        </button>
                      </div>
                    </div>

                    <p className="text-xs text-stone-700 bg-white p-3 rounded-xl border border-stone-100 leading-relaxed">
                      "{q.message}"
                    </p>

                    <div className="flex flex-wrap items-center gap-4 text-xs text-stone-500 pt-1">
                      <span>Phone: <strong className="text-stone-800">{q.phone}</strong></span>
                      {q.email && <span>Email: <strong className="text-stone-800">{q.email}</strong></span>}
                      <span>Received: {new Date(q.created_at).toLocaleString('en-IN')}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'media' && (
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-stone-200 shadow-xl max-w-2xl">
            <h3 className="text-xl font-serif font-bold text-stone-900 mb-2">
              Upload New Photo / Video to MongoDB Atlas
            </h3>
            <p className="text-xs text-stone-500 mb-6">
              Media is stored permanently into MongoDB Atlas collections and will not revert upon deployment or serverless cold starts.
            </p>

            <form onSubmit={handleUploadMedia} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-stone-700 uppercase tracking-wider mb-1.5">
                  Media Title
                </label>
                <input
                  type="text"
                  required
                  value={mediaTitle}
                  onChange={(e) => setMediaTitle(e.target.value)}
                  placeholder="e.g. Sunset over Narmada from Lawn"
                  className="w-full px-4 py-2.5 rounded-xl border border-stone-200 focus:ring-2 focus:ring-resort-500 text-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-stone-700 uppercase tracking-wider mb-1.5">
                    Category
                  </label>
                  <select
                    value={mediaCategory}
                    onChange={(e) => setMediaCategory(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-stone-200 focus:ring-2 focus:ring-resort-500 text-sm bg-white"
                  >
                    <option value="Resort">Resort</option>
                    <option value="Pool">Pool</option>
                    <option value="Rooms">Rooms</option>
                    <option value="Lawns">Lawns</option>
                    <option value="Events">Events</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-stone-700 uppercase tracking-wider mb-1.5">
                    Media Type
                  </label>
                  <select
                    value={mediaType}
                    onChange={(e) => setMediaType(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-stone-200 focus:ring-2 focus:ring-resort-500 text-sm bg-white"
                  >
                    <option value="photo">Photo</option>
                    <option value="video">Video</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-700 uppercase tracking-wider mb-1.5">
                  Image / Video URL
                </label>
                <input
                  type="url"
                  value={mediaUrl}
                  onChange={(e) => setMediaUrl(e.target.value)}
                  placeholder="https://images.unsplash.com/... or paste image link"
                  className="w-full px-4 py-2.5 rounded-xl border border-stone-200 focus:ring-2 focus:ring-resort-500 text-sm"
                />
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={uploadingMedia}
                  className="py-3 px-8 rounded-xl bg-resort-600 hover:bg-resort-700 text-white font-semibold text-sm shadow-md transition-all active:scale-95 disabled:opacity-50"
                >
                  {uploadingMedia ? 'Uploading to Atlas...' : 'Upload Media Item'}
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
};
