import React, { useState } from 'react';
import { X, UserCheck, Mail, Phone, Lock, Briefcase, FileUp, CheckCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useModal } from '../context/ModalContext';

export const StaffRegisterModal = () => {
  const { isStaffRegisterOpen, setIsStaffRegisterOpen } = useAuth();
  const { showToast } = useModal();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [requestedRole, setRequestedRole] = useState('Front Desk');
  const [documentData, setDocumentData] = useState('');
  const [fileName, setFileName] = useState('');
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  if (!isStaffRegisterOpen) return null;

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      showToast('File size must be under 5MB', 'error');
      return;
    }

    setFileName(file.name);
    const reader = new FileReader();
    reader.onloadend = () => {
      setDocumentData(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const res = await fetch('/api/staff/apply', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          email,
          phone,
          password,
          requested_role: requestedRole,
          document_data: documentData
        })
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to submit staff application');
      }

      setSubmitted(true);
      showToast('Application submitted for Super Admin approval!', 'success');
    } catch (err) {
      showToast(err.message || 'Error occurred', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setIsStaffRegisterOpen(false);
    setSubmitted(false);
    setName('');
    setEmail('');
    setPhone('');
    setPassword('');
    setFileName('');
    setDocumentData('');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-900/60 backdrop-blur-sm animate-fadeIn">
      <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl border border-resort-100 relative max-h-[90vh] overflow-y-auto custom-scrollbar">
        <button
          type="button"
          onClick={handleClose}
          className="absolute top-5 right-5 p-2 rounded-full text-stone-400 hover:text-stone-700 hover:bg-stone-100 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {submitted ? (
          <div className="text-center py-8">
            <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle className="w-10 h-10" />
            </div>
            <h3 className="text-2xl font-serif font-bold text-stone-900 mb-2">
              Application Received!
            </h3>
            <p className="text-sm text-stone-600 leading-relaxed mb-6">
              Thank you for applying to join Vashudhara Resort & Cottages. Your application is now in the <strong>Super Admin queue</strong>. You will receive access once approved.
            </p>
            <button
              type="button"
              onClick={handleClose}
              className="py-3 px-8 rounded-xl bg-resort-600 text-white font-semibold hover:bg-resort-700 transition-colors shadow-md"
            >
              Close Window
            </button>
          </div>
        ) : (
          <>
            <div className="flex flex-col items-center text-center mb-6">
              <div className="w-14 h-14 rounded-full overflow-hidden border-2 border-resort-400 p-0.5 bg-white shadow-md mb-2">
                <img
                  src="/assets/logo.jpg"
                  alt="Vashudhara Logo"
                  className="w-full h-full object-cover rounded-full"
                />
              </div>
              <h3 className="text-2xl font-bold font-serif text-stone-900">
                Staff Employment Application
              </h3>
              <p className="text-xs text-stone-500 mt-1">
                Apply for front desk, operations, or media management at Vashudhara Resort
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-stone-700 uppercase tracking-wider mb-1.5">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter full legal name"
                  className="w-full px-4 py-2.5 rounded-xl border border-stone-200 focus:outline-none focus:ring-2 focus:ring-resort-500 text-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-stone-700 uppercase tracking-wider mb-1.5">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="staff.email@domain.com"
                    className="w-full px-4 py-2.5 rounded-xl border border-stone-200 focus:outline-none focus:ring-2 focus:ring-resort-500 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-stone-700 uppercase tracking-wider mb-1.5">
                    Phone Number *
                  </label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="10-digit number"
                    className="w-full px-4 py-2.5 rounded-xl border border-stone-200 focus:outline-none focus:ring-2 focus:ring-resort-500 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-700 uppercase tracking-wider mb-1.5">
                  Account Password *
                </label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Create your staff portal password"
                  className="w-full px-4 py-2.5 rounded-xl border border-stone-200 focus:outline-none focus:ring-2 focus:ring-resort-500 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-700 uppercase tracking-wider mb-1.5">
                  Department / Role Applied For *
                </label>
                <select
                  value={requestedRole}
                  onChange={(e) => setRequestedRole(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-stone-200 focus:outline-none focus:ring-2 focus:ring-resort-500 text-sm bg-white"
                >
                  <option value="Front Desk">Front Desk & Guest Reservations</option>
                  <option value="Manager">Resort Operations Manager</option>
                  <option value="Media/Content">Media & Content Specialist</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-700 uppercase tracking-wider mb-1.5">
                  Government ID / Resume (PDF / Image, Max 5MB)
                </label>
                <label className="flex flex-col items-center justify-center p-4 border-2 border-dashed border-stone-300 hover:border-resort-500 rounded-2xl cursor-pointer bg-stone-50 hover:bg-resort-50/50 transition-colors">
                  <FileUp className="w-6 h-6 text-stone-400 mb-1" />
                  <span className="text-xs font-medium text-stone-600">
                    {fileName ? fileName : 'Click to select ID proof or resume document'}
                  </span>
                  <span className="text-[10px] text-stone-400 mt-0.5">PNG, JPG, PDF up to 5MB</span>
                  <input
                    type="file"
                    accept="image/*,.pdf"
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                </label>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3.5 px-4 rounded-xl bg-resort-600 hover:bg-resort-700 text-white text-sm font-semibold shadow-md transition-all flex items-center justify-center gap-2 active:scale-95 disabled:opacity-50 mt-2"
              >
                {loading ? 'Submitting Application...' : 'Submit Application to Super Admin'}
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
};
