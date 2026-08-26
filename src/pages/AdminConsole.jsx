import React, { useState, useEffect, useCallback } from 'react';
import { Sparkles, Bed, Image, Users, CalendarCheck, MessageSquare, Plus, Trash2, Edit3, Check, X, ShieldAlert, RefreshCw, CheckCircle2, ShieldCheck, Utensils, Waves, Clock, MapPin, Phone, Mail } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useModal } from '../context/ModalContext';

export const AdminConsole = () => {
  const { user, token, openLoginModal } = useAuth();
  const { showToast, showConfirm, showAlert } = useModal();

  const [activeTab, setActiveTab] = useState('rooms');
  const [rooms, setRooms] = useState([]);
  const [media, setMedia] = useState([]);
  const [staffRequests, setStaffRequests] = useState([]);
  const [staffUsers, setStaffUsers] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [tableBookings, setTableBookings] = useState([]);
  const [poolBookings, setPoolBookings] = useState([]);
  const [queries, setQueries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);

  const [isRoomModalOpen, setIsRoomModalOpen] = useState(false);
  const [editingRoomId, setEditingRoomId] = useState(null);
  const [roomName, setRoomName] = useState('');
  const [roomType, setRoomType] = useState('Cottage');
  const [roomPrice, setRoomPrice] = useState('4500');
  const [roomCapacity, setRoomCapacity] = useState('3');
  const [roomDesc, setRoomDesc] = useState('');
  const [roomAmenities, setRoomAmenities] = useState('King Size Bed, Private Lawn View, Air Conditioning, Free Wi-Fi');
  const [roomImageUrl, setRoomImageUrl] = useState('');
  const [roomImagePreview, setRoomImagePreview] = useState(null);

  const [mediaTitle, setMediaTitle] = useState('');
  const [mediaCategory, setMediaCategory] = useState('Resort');
  const [mediaType, setMediaType] = useState('photo');
  const [mediaUrl, setMediaUrl] = useState('');
  const [mediaIsHero, setMediaIsHero] = useState(false);
  const [mediaFilePreview, setMediaFilePreview] = useState(null);

  const fetchAdminData = useCallback(async (isSilent = false) => {
    if (!token) return;
    if (!isSilent) setSyncing(true);

    try {
      const [rRes, mRes, reqRes, uRes, bRes, tbRes, pbRes, qRes] = await Promise.all([
        fetch('/api/rooms'),
        fetch('/api/gallery'),
        fetch('/api/staff/requests', { headers: { Authorization: `Bearer ${token}` } }),
        fetch('/api/staff/users', { headers: { Authorization: `Bearer ${token}` } }),
        fetch('/api/bookings', { headers: { Authorization: `Bearer ${token}` } }),
        fetch('/api/restaurant/bookings', { headers: { Authorization: `Bearer ${token}` } }),
        fetch('/api/pool/bookings', { headers: { Authorization: `Bearer ${token}` } }),
        fetch('/api/contact', { headers: { Authorization: `Bearer ${token}` } })
      ]);

      if (rRes.ok) setRooms((await rRes.json()).rooms || []);
      if (mRes.ok) setMedia((await mRes.json()).media || []);
      if (reqRes.ok) setStaffRequests((await reqRes.json()).requests || []);
      if (uRes.ok) setStaffUsers((await uRes.json()).staff_users || []);
      if (bRes.ok) setBookings((await bRes.json()).bookings || []);
      if (tbRes.ok) setTableBookings((await tbRes.json()).table_bookings || []);
      if (pbRes.ok) setPoolBookings((await pbRes.json()).pool_bookings || []);
      if (qRes.ok) setQueries((await qRes.json()).queries || []);
    } catch (err) {
      if (!isSilent) showToast('Failed to sync admin data', 'error');
    } finally {
      setLoading(false);
      setSyncing(false);
    }
  }, [token, showToast]);

  useEffect(() => {
    fetchAdminData();
    const interval = setInterval(() => {
      fetchAdminData(true);
    }, 5000);
    return () => clearInterval(interval);
  }, [fetchAdminData]);

  if (!user || user.role !== 'superadmin') {
    return (
      <div className="min-h-screen bg-resort-50 pt-36 pb-20 px-4 flex items-center justify-center">
        <div className="bg-white p-8 rounded-3xl border border-stone-200 shadow-xl max-w-md w-full text-center">
          <div className="w-16 h-16 bg-rose-100 text-rose-600 rounded-full flex items-center justify-center mx-auto mb-4">
            <ShieldAlert className="w-8 h-8" />
          </div>
          <h2 className="text-2xl font-serif font-bold text-stone-900 mb-2">
            Super Admin Access Only
          </h2>
          <p className="text-stone-600 text-sm mb-6">
            This console is restricted to the Super Administrator (ankityadavlko46@gmail.com). Please sign in with admin credentials.
          </p>
          <button
            type="button"
            onClick={() => openLoginModal('staff_login')}
            className="w-full py-3 rounded-xl bg-stone-900 hover:bg-stone-800 text-white font-semibold text-sm shadow-md transition-all"
          >
            Admin Sign In
          </button>
        </div>
      </div>
    );
  }

  const handleOpenRoomModal = (room = null) => {
    if (room) {
      setEditingRoomId(room.id);
      setRoomName(room.name);
      setRoomType(room.type);
      setRoomPrice(room.price.toString());
      setRoomCapacity(room.capacity.toString());
      setRoomDesc(room.description || '');
      setRoomAmenities(room.amenities ? room.amenities.join(', ') : '');
      setRoomImageUrl(room.images?.[0] || '');
      setRoomImagePreview(null);
    } else {
      setEditingRoomId(null);
      setRoomName('');
      setRoomType('Cottage');
      setRoomPrice('4500');
      setRoomCapacity('3');
      setRoomDesc('');
      setRoomAmenities('King Size Bed, Private Lawn View, Air Conditioning, Free Wi-Fi');
      setRoomImageUrl('https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=1000&q=80');
      setRoomImagePreview(null);
    }
    setIsRoomModalOpen(true);
  };

  const handleSaveRoom = async (e) => {
    e.preventDefault();
    const amenitiesArr = roomAmenities.split(',').map((s) => s.trim()).filter(Boolean);
    const finalImage = roomImagePreview || roomImageUrl || 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=1000&q=80';
    const roomPayload = {
      name: roomName,
      type: roomType,
      price: parseFloat(roomPrice),
      capacity: parseInt(roomCapacity, 10),
      description: roomDesc,
      amenities: amenitiesArr,
      images: [finalImage]
    };

    try {
      const endpoint = editingRoomId ? `/api/rooms/${editingRoomId}` : '/api/rooms';
      const method = editingRoomId ? 'PUT' : 'POST';

      const res = await fetch(endpoint, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(roomPayload)
      });

      if (!res.ok) throw new Error('Failed to save room');
      showToast(editingRoomId ? 'Room updated successfully' : 'New room created successfully', 'success');
      setIsRoomModalOpen(false);
      setRoomImagePreview(null);
      fetchAdminData(true);
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleDeleteRoom = async (roomId, name) => {
    const confirmed = await showConfirm({
      title: 'Delete Room?',
      message: `Are you sure you want to permanently delete "${name}" from MongoDB Atlas?`,
      type: 'warning'
    });
    if (!confirmed) return;

    try {
      const res = await fetch(`/api/rooms/${roomId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        showToast('Room deleted from MongoDB Atlas', 'success');
        fetchAdminData(true);
      }
    } catch (err) {
      showToast('Error deleting room', 'error');
    }
  };

  const handleUploadMedia = async (e) => {
    e.preventDefault();
    if (!mediaUrl && !mediaFilePreview) {
      showToast('Please choose a file to upload or enter an image URL', 'error');
      return;
    }

    const finalUrl = mediaFilePreview || mediaUrl;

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
          url: finalUrl,
          is_hero: mediaIsHero
        })
      });
      if (res.ok) {
        showToast('Media saved successfully!', 'success');
        setMediaTitle('');
        setMediaUrl('');
        setMediaFilePreview(null);
        setMediaIsHero(false);
        fetchAdminData(true);
      }
    } catch (err) {
      showToast('Failed to upload media', 'error');
    }
  };

  const handleDeleteMedia = async (mediaId) => {
    const confirmed = await showConfirm({
      title: 'Remove Media?',
      message: 'Are you sure you want to remove this media item from the gallery?',
      type: 'warning'
    });
    if (!confirmed) return;

    try {
      const res = await fetch(`/api/gallery/${mediaId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        showToast('Media removed from MongoDB Atlas', 'success');
        fetchAdminData(true);
      }
    } catch (err) {
      showToast('Failed to remove media', 'error');
    }
  };

  const handleStaffDecision = async (reqId, decision, assignedRole) => {
    try {
      const res = await fetch(`/api/staff/requests/${reqId}/decision`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ decision, assigned_role: assignedRole })
      });
      if (res.ok) {
        showToast(`Staff request ${decision} successfully`, 'success');
        fetchAdminData(true);
      }
    } catch (err) {
      showToast('Failed to process staff decision', 'error');
    }
  };

  const handleToggleStaffActive = async (userId, currentActive) => {
    try {
      const res = await fetch(`/api/staff/users/${userId}/toggle-active`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ is_active: !currentActive })
      });
      if (res.ok) {
        showToast('Staff account status updated', 'success');
        fetchAdminData(true);
      }
    } catch (err) {
      showToast('Error updating staff active state', 'error');
    }
  };

  const handleTableStatus = async (bookingId, status) => {
    try {
      const res = await fetch(`/api/restaurant/bookings/${bookingId}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ status })
      });
      if (res.ok) {
        showToast(`Table reservation marked as ${status}`, 'success');
        fetchAdminData(true);
      }
    } catch (err) {
      showToast('Failed to update table status', 'error');
    }
  };

  const handlePoolStatus = async (bookingId, status) => {
    try {
      const res = await fetch(`/api/pool/bookings/${bookingId}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ status })
      });
      if (res.ok) {
        showToast(`Pool pass marked as ${status}`, 'success');
        fetchAdminData(true);
      }
    } catch (err) {
      showToast('Failed to update pool pass status', 'error');
    }
  };

  return (
    <div className="min-h-screen bg-resort-50 pt-28 pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-stone-200 shadow-xl mb-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 border-b border-stone-100 gap-4">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-amber-100 text-amber-900 flex items-center justify-center font-bold text-xl shrink-0">
                <Sparkles className="w-7 h-7 text-amber-700" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="text-2xl sm:text-3xl font-serif font-bold text-stone-900">
                    Super Admin Console
                  </h1>
                  <span className="px-3 py-0.5 rounded-full text-xs font-bold bg-amber-100 text-amber-800 uppercase tracking-wider">
                    Full Control
                  </span>
                </div>
                <p className="text-stone-500 text-xs sm:text-sm mt-0.5">
                  Connected to <strong>MongoDB Atlas</strong> · Real-time auto-refresh active
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => fetchAdminData(false)}
              disabled={syncing}
              className="p-2.5 rounded-xl border border-stone-200 hover:bg-stone-50 text-stone-700 transition-colors flex items-center gap-2 text-xs font-semibold self-start sm:self-auto"
            >
              <RefreshCw className={`w-4 h-4 ${syncing ? 'animate-spin' : ''}`} />
              <span>Sync All Data</span>
            </button>
          </div>

          <div className="flex flex-wrap gap-2 pt-6">
            <button
              type="button"
              onClick={() => setActiveTab('rooms')}
              className={`px-4 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider transition-all flex items-center gap-2 ${
                activeTab === 'rooms' ? 'bg-stone-900 text-white shadow-md' : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
              }`}
            >
              <Bed className="w-4 h-4" />
              <span>Rooms & Cottages ({rooms.length})</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('bookings')}
              className={`px-4 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider transition-all flex items-center gap-2 ${
                activeTab === 'bookings' ? 'bg-stone-900 text-white shadow-md' : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
              }`}
            >
              <CalendarCheck className="w-4 h-4" />
              <span>Room Bookings ({bookings.length})</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('tables')}
              className={`px-4 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider transition-all flex items-center gap-2 ${
                activeTab === 'tables' ? 'bg-stone-900 text-white shadow-md' : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
              }`}
            >
              <Utensils className="w-4 h-4 text-amber-500" />
              <span>Restaurant Tables ({tableBookings.length})</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('pool')}
              className={`px-4 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider transition-all flex items-center gap-2 ${
                activeTab === 'pool' ? 'bg-stone-900 text-white shadow-md' : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
              }`}
            >
              <Waves className="w-4 h-4 text-sky-500" />
              <span>Pool Passes ({poolBookings.length})</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('media')}
              className={`px-4 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider transition-all flex items-center gap-2 ${
                activeTab === 'media' ? 'bg-stone-900 text-white shadow-md' : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
              }`}
            >
              <Image className="w-4 h-4" />
              <span>Gallery Media ({media.length})</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('staff')}
              className={`px-4 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider transition-all flex items-center gap-2 ${
                activeTab === 'staff' ? 'bg-stone-900 text-white shadow-md' : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
              }`}
            >
              <Users className="w-4 h-4" />
              <span>Staff Approvals ({staffRequests.filter((r) => r.status === 'pending').length})</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('queries')}
              className={`px-4 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider transition-all flex items-center gap-2 ${
                activeTab === 'queries' ? 'bg-stone-900 text-white shadow-md' : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
              }`}
            >
              <MessageSquare className="w-4 h-4" />
              <span>Inquiries ({queries.length})</span>
            </button>
          </div>
        </div>

        {activeTab === 'rooms' && (
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-stone-200 shadow-xl">
            <div className="flex items-center justify-between pb-6 mb-6 border-b border-stone-100">
              <h3 className="text-xl font-serif font-bold text-stone-900">
                Manage Cottages & Rooms
              </h3>
              <button
                type="button"
                onClick={() => handleOpenRoomModal()}
                className="py-2.5 px-5 rounded-xl bg-resort-600 hover:bg-resort-700 text-white text-xs font-bold transition-all flex items-center gap-2 shadow-md"
              >
                <Plus className="w-4 h-4" />
                <span>Add New Room</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {rooms.map((room) => (
                <div key={room.id} className="p-5 rounded-2xl border border-stone-200 bg-stone-50 flex flex-col justify-between">
                  <div>
                    <div className="h-44 rounded-xl overflow-hidden mb-4 bg-stone-200">
                      <img src={room.images?.[0]} alt={room.name} className="w-full h-full object-cover" />
                    </div>
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-[10px] font-bold uppercase px-2 py-0.5 bg-stone-200 text-stone-800 rounded-full">
                        {room.type}
                      </span>
                      <span className="font-bold text-resort-700 text-sm">₹{room.price}/night</span>
                    </div>
                    <h4 className="font-bold text-stone-900 text-base mb-1">{room.name}</h4>
                    <p className="text-stone-500 text-xs line-clamp-2 mb-3">{room.description}</p>
                  </div>

                  <div className="flex items-center gap-2 pt-3 border-t border-stone-200">
                    <button
                      type="button"
                      onClick={() => handleOpenRoomModal(room)}
                      className="flex-1 py-2 rounded-xl bg-white border border-stone-200 hover:bg-stone-100 text-xs font-semibold flex items-center justify-center gap-1.5"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      <span>Edit</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteRoom(room.id, room.name)}
                      className="py-2 px-3 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-semibold flex items-center gap-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Delete</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'bookings' && (
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-stone-200 shadow-xl">
            <h3 className="text-xl font-serif font-bold text-stone-900 mb-6">
              Guest Room Reservations ({bookings.length})
            </h3>
            {bookings.length === 0 ? (
              <div className="text-center py-10 text-stone-400 text-sm">No room reservations found.</div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-stone-100 text-stone-700 uppercase font-bold">
                    <tr>
                      <th className="p-3">Booking ID</th>
                      <th className="p-3">Guest</th>
                      <th className="p-3">Cottage</th>
                      <th className="p-3">Dates</th>
                      <th className="p-3">Amount</th>
                      <th className="p-3">Payment</th>
                      <th className="p-3">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100">
                    {bookings.map((b) => (
                      <tr key={b.id} className="hover:bg-stone-50">
                        <td className="p-3 font-mono font-bold text-stone-900">{b.id}</td>
                        <td className="p-3">
                          <div className="font-semibold text-stone-900">{b.guest_name}</div>
                          <div className="text-stone-500 text-[11px]">{b.guest_phone || b.guest_email}</div>
                        </td>
                        <td className="p-3 font-medium text-stone-800">{b.room_name}</td>
                        <td className="p-3 text-stone-600">{b.check_in} to {b.check_out} ({b.nights}n)</td>
                        <td className="p-3 font-bold text-resort-700">₹{b.total_price}</td>
                        <td className="p-3">
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800">
                            {b.payment_mode}
                          </span>
                        </td>
                        <td className="p-3">
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">
                            {b.booking_status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {activeTab === 'tables' && (
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-stone-200 shadow-xl">
            <h3 className="text-xl font-serif font-bold text-stone-900 mb-6 flex items-center gap-2">
              <Utensils className="w-5 h-5 text-amber-600" />
              Restaurant Table Reservations ({tableBookings.length})
            </h3>
            {tableBookings.length === 0 ? (
              <div className="text-center py-10 text-stone-400 text-sm">No restaurant table reservations yet.</div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-stone-100 text-stone-700 uppercase font-bold">
                    <tr>
                      <th className="p-3">Table ID</th>
                      <th className="p-3">Guest Details</th>
                      <th className="p-3">Date & Slot</th>
                      <th className="p-3">Guests</th>
                      <th className="p-3">Seating</th>
                      <th className="p-3">Status</th>
                      <th className="p-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100">
                    {tableBookings.map((t) => (
                      <tr key={t.id} className="hover:bg-stone-50">
                        <td className="p-3 font-mono font-bold text-stone-900">{t.id}</td>
                        <td className="p-3">
                          <div className="font-semibold text-stone-900">{t.guest_name}</div>
                          <div className="text-stone-500 text-[11px]">{t.guest_phone || t.guest_email}</div>
                          {t.special_requests && (
                            <div className="text-amber-800 text-[10px] italic mt-0.5">"{t.special_requests}"</div>
                          )}
                        </td>
                        <td className="p-3">
                          <div className="font-bold text-stone-800">{t.date}</div>
                          <div className="text-stone-500 text-[11px]">{t.time_slot}</div>
                        </td>
                        <td className="p-3 font-medium text-stone-800">{t.guests} Pers. ({t.meal_type})</td>
                        <td className="p-3">
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-900">
                            {t.seating}
                          </span>
                        </td>
                        <td className="p-3">
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                              t.status === 'Confirmed' ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                            }`}
                          >
                            {t.status}
                          </span>
                        </td>
                        <td className="p-3 text-right space-x-1">
                          {t.status !== 'Completed' && (
                            <button
                              type="button"
                              onClick={() => handleTableStatus(t.id, 'Completed')}
                              className="px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 hover:bg-emerald-100 text-[11px] font-bold"
                            >
                              Complete
                            </button>
                          )}
                          {t.status !== 'Cancelled' && (
                            <button
                              type="button"
                              onClick={() => handleTableStatus(t.id, 'Cancelled')}
                              className="px-2.5 py-1 rounded-lg bg-rose-50 text-rose-700 hover:bg-rose-100 text-[11px] font-bold"
                            >
                              Cancel
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {activeTab === 'pool' && (
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-stone-200 shadow-xl">
            <h3 className="text-xl font-serif font-bold text-stone-900 mb-6 flex items-center gap-2">
              <Waves className="w-5 h-5 text-sky-600" />
              Swimming Pool Day Passes ({poolBookings.length})
            </h3>
            {poolBookings.length === 0 ? (
              <div className="text-center py-10 text-stone-400 text-sm">No pool day pass reservations yet.</div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-stone-100 text-stone-700 uppercase font-bold">
                    <tr>
                      <th className="p-3">Pass ID</th>
                      <th className="p-3">Visitor Name</th>
                      <th className="p-3">Date & Slot</th>
                      <th className="p-3">Count</th>
                      <th className="p-3">Payable Amount</th>
                      <th className="p-3">Status</th>
                      <th className="p-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100">
                    {poolBookings.map((p) => (
                      <tr key={p.id} className="hover:bg-stone-50">
                        <td className="p-3 font-mono font-bold text-stone-900">{p.id}</td>
                        <td className="p-3">
                          <div className="font-semibold text-stone-900">{p.guest_name}</div>
                          <div className="text-stone-500 text-[11px]">{p.guest_phone || p.guest_email}</div>
                        </td>
                        <td className="p-3">
                          <div className="font-bold text-stone-800">{p.date}</div>
                          <div className="text-sky-700 text-[11px] font-semibold">{p.slot}</div>
                        </td>
                        <td className="p-3 text-stone-700">
                          {p.adults} Adults {p.children > 0 && `+ ${p.children} Kids`}
                        </td>
                        <td className="p-3 font-bold text-sky-900">₹{p.total_price}</td>
                        <td className="p-3">
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                              p.status === 'Confirmed' ? 'bg-emerald-100 text-emerald-800' : 'bg-stone-100 text-stone-800'
                            }`}
                          >
                            {p.status}
                          </span>
                        </td>
                        <td className="p-3 text-right space-x-1">
                          {p.status !== 'Checked-In' && (
                            <button
                              type="button"
                              onClick={() => handlePoolStatus(p.id, 'Checked-In')}
                              className="px-2.5 py-1 rounded-lg bg-sky-50 text-sky-700 hover:bg-sky-100 text-[11px] font-bold"
                            >
                              Check-In
                            </button>
                          )}
                          {p.status !== 'Cancelled' && (
                            <button
                              type="button"
                              onClick={() => handlePoolStatus(p.id, 'Cancelled')}
                              className="px-2.5 py-1 rounded-lg bg-rose-50 text-rose-700 hover:bg-rose-100 text-[11px] font-bold"
                            >
                              Cancel
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {activeTab === 'media' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-stone-200 shadow-xl">
              <h3 className="text-xl font-serif font-bold text-stone-900 mb-4">
                Add Gallery / Hero Media
              </h3>
              <form onSubmit={handleUploadMedia} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-stone-700 uppercase tracking-wider mb-1">
                    Title
                  </label>
                  <input
                    type="text"
                    required
                    value={mediaTitle}
                    onChange={(e) => setMediaTitle(e.target.value)}
                    placeholder="e.g. Lawn Setup for Wedding"
                    className="w-full px-4 py-2 rounded-xl border border-stone-200 text-xs"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-stone-700 uppercase tracking-wider mb-1">
                    Category
                  </label>
                  <select
                    value={mediaCategory}
                    onChange={(e) => setMediaCategory(e.target.value)}
                    className="w-full px-4 py-2 rounded-xl border border-stone-200 text-xs bg-white"
                  >
                    <option value="Resort">Resort</option>
                    <option value="Pool">Pool</option>
                    <option value="Rooms">Rooms</option>
                    <option value="Lawns">Lawns</option>
                    <option value="Events">Events</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-stone-700 uppercase tracking-wider mb-1">
                    Upload Image / Video
                  </label>
                  <label className="flex flex-col items-center justify-center border-2 border-dashed border-stone-300 hover:border-resort-500 rounded-xl p-4 cursor-pointer bg-stone-50 hover:bg-resort-50 transition-colors mb-2">
                    <input
                      type="file"
                      accept="image/*,video/*"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        const reader = new FileReader();
                        reader.onload = (ev) => {
                          setMediaFilePreview(ev.target.result);
                          setMediaUrl('');
                        };
                        reader.readAsDataURL(file);
                      }}
                    />
                    {mediaFilePreview ? (
                      <img src={mediaFilePreview} alt="Preview" className="h-28 w-full object-cover rounded-lg mb-1" />
                    ) : (
                      <span className="text-xs text-stone-500 text-center">Click to upload from phone or laptop<br/>(JPG, PNG, WEBP, HEIC, MP4)</span>
                    )}
                  </label>
                  <div className="flex items-center gap-2 mb-2">
                    <div className="flex-1 h-px bg-stone-200"></div>
                    <span className="text-[10px] text-stone-400 font-medium">OR paste URL</span>
                    <div className="flex-1 h-px bg-stone-200"></div>
                  </div>
                  <input
                    type="url"
                    value={mediaUrl}
                    onChange={(e) => { setMediaUrl(e.target.value); setMediaFilePreview(null); }}
                    placeholder="https://..."
                    className="w-full px-4 py-2 rounded-xl border border-stone-200 text-xs"
                  />
                </div>

                <label className="flex items-center gap-2 cursor-pointer pt-1">
                  <input
                    type="checkbox"
                    checked={mediaIsHero}
                    onChange={(e) => setMediaIsHero(e.target.checked)}
                    className="rounded text-resort-600 focus:ring-resort-500"
                  />
                  <span className="text-xs font-bold text-stone-800">
                    Set as Homepage Hero Banner Image
                  </span>
                </label>

                <button
                  type="submit"
                  className="w-full py-2.5 px-4 bg-resort-600 hover:bg-resort-700 text-white rounded-xl text-xs font-bold shadow-md transition-all"
                >
                  Upload & Save to Atlas
                </button>
              </form>
            </div>

            <div className="lg:col-span-2 bg-white rounded-3xl p-6 sm:p-8 border border-stone-200 shadow-xl">
              <h3 className="text-xl font-serif font-bold text-stone-900 mb-4">
                Current Media Catalog ({media.length})
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                {media.map((m) => (
                  <div key={m.id} className="relative rounded-2xl overflow-hidden group border border-stone-200 h-36">
                    <img src={m.url} alt={m.title} className="w-full h-full object-cover" />
                    {m.is_hero && (
                      <span className="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-amber-500 text-white font-bold text-[9px] uppercase tracking-wider">
                        Hero Banner
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() => handleDeleteMedia(m.id)}
                      className="absolute top-2 right-2 p-1.5 rounded-full bg-rose-600 text-white opacity-0 group-hover:opacity-100 transition-opacity shadow-md"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                    <div className="absolute inset-x-0 bottom-0 p-2 bg-gradient-to-t from-black/80 to-transparent text-white text-[11px] truncate font-medium">
                      {m.title}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'staff' && (
          <div className="space-y-8">
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-stone-200 shadow-xl">
              <h3 className="text-xl font-serif font-bold text-stone-900 mb-6">
                Pending Staff Employment Requests
              </h3>

              {staffRequests.length === 0 ? (
                <div className="text-center py-8 text-stone-400 text-sm">
                  No staff requests submitted yet.
                </div>
              ) : (
                <div className="space-y-4">
                  {staffRequests.map((req) => (
                    <div key={req.id} className="p-5 rounded-2xl border border-stone-200 bg-stone-50 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <h4 className="font-bold text-stone-900">{req.name}</h4>
                          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase bg-stone-200 text-stone-800">
                            Requested: {req.requested_role}
                          </span>
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                              req.status === 'approved' ? 'bg-emerald-100 text-emerald-800' : req.status === 'rejected' ? 'bg-rose-100 text-rose-800' : 'bg-amber-100 text-amber-800'
                            }`}
                          >
                            {req.status}
                          </span>
                        </div>
                        <p className="text-xs text-stone-500">
                          {req.email} · {req.phone}
                        </p>
                      </div>

                      {req.status === 'pending' && (
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleStaffDecision(req.id, 'approved', req.requested_role)}
                            className="py-1.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-all flex items-center gap-1.5"
                          >
                            <Check className="w-3.5 h-3.5" />
                            <span>Approve Staff</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleStaffDecision(req.id, 'rejected', req.requested_role)}
                            className="py-1.5 px-4 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold transition-all"
                          >
                            Reject
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-stone-200 shadow-xl">
              <h3 className="text-xl font-serif font-bold text-stone-900 mb-6">
                Active Staff Directory ({staffUsers.length})
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {staffUsers.map((st) => (
                  <div key={st.id} className="p-4 rounded-2xl border border-stone-200 bg-stone-50 flex items-center justify-between">
                    <div>
                      <h4 className="font-bold text-stone-900 text-sm">{st.name}</h4>
                      <p className="text-xs text-stone-500">{st.email}</p>
                      <span className="inline-block mt-1 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase bg-resort-100 text-resort-800">
                        {st.staff_role || st.role}
                      </span>
                    </div>
                    {st.role !== 'superadmin' && (
                      <button
                        type="button"
                        onClick={() => handleToggleStaffActive(st.id, st.is_active)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                          st.is_active ? 'bg-rose-50 text-rose-700 hover:bg-rose-100' : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                        }`}
                      >
                        {st.is_active ? 'Deactivate' : 'Activate'}
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'queries' && (
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-stone-200 shadow-xl">
            <h3 className="text-xl font-serif font-bold text-stone-900 mb-6">
              Contact Queries & Inquiries ({queries.length})
            </h3>
            {queries.length === 0 ? (
              <div className="text-center py-8 text-stone-400 text-sm">No messages received yet.</div>
            ) : (
              <div className="space-y-4">
                {queries.map((q) => (
                  <div key={q.id} className="p-5 rounded-2xl border border-stone-200 bg-stone-50">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2">
                      <div>
                        <h4 className="font-bold text-stone-900 text-sm">{q.name} · <span className="text-stone-500 font-normal">{q.phone} | {q.email}</span></h4>
                        <span className="inline-block text-[11px] font-bold text-resort-700 uppercase">{q.subject}</span>
                      </div>
                      <span className="text-[11px] text-stone-400">{q.created_at?.split('T')[0]}</span>
                    </div>
                    <p className="text-stone-700 text-xs leading-relaxed bg-white p-3 rounded-xl border border-stone-200">
                      {q.message}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {isRoomModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-900/60 backdrop-blur-sm animate-fadeIn">
            <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl border border-stone-200 relative max-h-[90vh] overflow-y-auto custom-scrollbar">
              <button
                type="button"
                onClick={() => setIsRoomModalOpen(false)}
                className="absolute top-5 right-5 p-2 text-stone-400 hover:text-stone-700"
              >
                <X className="w-5 h-5" />
              </button>

              <h3 className="text-2xl font-serif font-bold text-stone-900 mb-6">
                {editingRoomId ? 'Edit Room' : 'Add New Cottage / Room'}
              </h3>

              <form onSubmit={handleSaveRoom} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-stone-700 uppercase mb-1">Room Name</label>
                  <input
                    type="text"
                    required
                    value={roomName}
                    onChange={(e) => setRoomName(e.target.value)}
                    placeholder="e.g. Royal River View Cottage"
                    className="w-full px-4 py-2 rounded-xl border border-stone-200 text-xs"
                  />
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-stone-700 uppercase mb-1">Type</label>
                    <select
                      value={roomType}
                      onChange={(e) => setRoomType(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-stone-200 text-xs bg-white"
                    >
                      <option value="Cottage">Cottage</option>
                      <option value="Deluxe Room">Deluxe Room</option>
                      <option value="Suite">Suite</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-stone-700 uppercase mb-1">Price (₹/night)</label>
                    <input
                      type="number"
                      required
                      value={roomPrice}
                      onChange={(e) => setRoomPrice(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-stone-200 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-stone-700 uppercase mb-1">Capacity</label>
                    <input
                      type="number"
                      required
                      value={roomCapacity}
                      onChange={(e) => setRoomCapacity(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-stone-200 text-xs"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-stone-700 uppercase mb-1">Description</label>
                  <textarea
                    rows={3}
                    value={roomDesc}
                    onChange={(e) => setRoomDesc(e.target.value)}
                    placeholder="Details about views, aesthetics..."
                    className="w-full px-4 py-2 rounded-xl border border-stone-200 text-xs"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-stone-700 uppercase mb-1">Amenities (comma-separated)</label>
                  <input
                    type="text"
                    value={roomAmenities}
                    onChange={(e) => setRoomAmenities(e.target.value)}
                    placeholder="King Bed, AC, Wi-Fi, Breakfast"
                    className="w-full px-4 py-2 rounded-xl border border-stone-200 text-xs"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-stone-700 uppercase mb-1">Room Image</label>
                  <div className="space-y-2">
                    <label className="flex flex-col items-center justify-center border-2 border-dashed border-stone-300 hover:border-resort-500 rounded-xl p-4 cursor-pointer bg-stone-50 hover:bg-resort-50 transition-colors">
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (!file) return;
                          const reader = new FileReader();
                          reader.onload = (ev) => {
                            setRoomImagePreview(ev.target.result);
                            setRoomImageUrl('');
                          };
                          reader.readAsDataURL(file);
                        }}
                      />
                      {roomImagePreview ? (
                        <img src={roomImagePreview} alt="Preview" className="h-28 w-full object-cover rounded-lg mb-1" />
                      ) : (
                        <span className="text-xs text-stone-500 text-center">Click to upload from device<br/>(JPG, PNG, WEBP, HEIC)</span>
                      )}
                    </label>
                    <div className="flex items-center gap-2">
                      <div className="flex-1 h-px bg-stone-200"></div>
                      <span className="text-[10px] text-stone-400 font-medium">OR paste URL</span>
                      <div className="flex-1 h-px bg-stone-200"></div>
                    </div>
                    <input
                      type="url"
                      value={roomImageUrl}
                      onChange={(e) => { setRoomImageUrl(e.target.value); setRoomImagePreview(null); }}
                      placeholder="https://..."
                      className="w-full px-4 py-2 rounded-xl border border-stone-200 text-xs"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full py-3 px-4 bg-resort-600 hover:bg-resort-700 text-white rounded-xl text-xs font-bold shadow-md transition-all mt-2"
                >
                  Save to MongoDB Atlas
                </button>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
